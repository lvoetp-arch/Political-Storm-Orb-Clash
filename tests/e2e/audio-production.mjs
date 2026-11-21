import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir,readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {dismissHomeNotice} from './team-flow-helper.mjs';
const port=5241,base=`http://127.0.0.1:${port}`;
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port',String(port),'--strictPort'],{stdio:'pipe'});let browser;
try{
 let ready=false;for(let i=0;i<100;i++){try{if((await fetch(base)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert.ok(ready);
 const info=await (await fetch(`${base}/build-info.json`)).json();assert.equal(info.revision,execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim());assert.equal(info.audioSettings,true);
 assert.match(await readFile('dist/_headers','utf8'),/Cache-Control: no-cache/);
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:process.platform==='linux'?{executablePath:'/usr/bin/chromium'}:{})});
 for(const [width,height] of [[390,844],[384,704],[844,390]]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(base);await dismissHomeNotice(page);const entry=page.locator('.home-top .audio-settings summary');await entry.waitFor({state:'visible'});
  const box=await entry.boundingBox();assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=width&&box.y+box.height<=height);
  await entry.tap();await page.getByText(`版本 ${info.revision.slice(0,7)}`,{exact:true}).waitFor();await page.getByRole('slider',{name:'背景音樂音量'}).fill('.25');await page.getByRole('slider',{name:'戰鬥音效音量'}).fill('.5');await page.getByLabel('背景音樂靜音').check();
  await page.reload();await entry.tap();assert.equal(await page.getByRole('slider',{name:'背景音樂音量'}).inputValue(),'0.25');assert.equal(await page.getByLabel('背景音樂靜音').isChecked(),true);
  await mkdir('test-results/audio-production',{recursive:true});await page.screenshot({path:`test-results/audio-production/${width}x${height}.png`});
  await entry.tap();await page.getByRole('button',{name:'開始遊戲'}).click();await dismissHomeNotice(page);await page.getByRole('button',{name:'返回首頁'}).click();assert.equal(await entry.count(),1);await entry.tap();await page.getByLabel('背景音樂靜音').waitFor({state:'visible'});assert.deepEqual(errors,[]);await context.close();
 }
 console.log('PASS built production: mobile touch entry, independent saved volume/mute, reload/home reentry, portrait and landscape');
}finally{await browser?.close();server.kill();}
