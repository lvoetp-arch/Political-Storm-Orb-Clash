import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir,readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5187','--strictPort'],{stdio:'ignore'});let browser;
try{
 for(let i=0;i<100;i++){try{if((await fetch('http://127.0.0.1:5187')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});const errors=[],requests=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>requests.push(r.url()));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
 await page.addInitScript(()=>{window.__closeupDraws=[];const original=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(img,...args){if(img instanceof HTMLCanvasElement&&args.length===4)window.__closeupDraws.push(args);return original.call(this,img,...args);};});
 await page.goto('http://127.0.0.1:5187/?stage=shen');await page.waitForFunction(()=>document.querySelector('canvas')?.__boardSnapshot().artReady);
 const before=await page.locator('canvas').evaluate(c=>c.__boardSnapshot());assert.equal(before.battle.phase,1);assert.equal(before.battle.bossHp,600000);
 assert.ok(requests.some(r=>r.endsWith('legislature-professional-closeup-v2.png')));assert.equal(requests.some(r=>r.endsWith('legislature-speaker-v1.png')),false);
 assert.ok(await page.evaluate(()=>window.__closeupDraws.some(a=>a[0]===66&&a[1]===6&&a[2]===282)),'actual stage uses the balanced chest-up profile, with room for shoulders and tie');
 await mkdir('docs/acceptance/shen-professional-v2',{recursive:true});await page.screenshot({path:'docs/acceptance/shen-professional-v2/closeup-mobile.png'});
 await page.mouse.click(360,20);await page.waitForTimeout(600);await page.mouse.click(360,20);
 const after=await page.locator('canvas').evaluate(c=>c.__boardSnapshot());assert.deepEqual(after.cells,before.cells);assert.equal(after.battle.turn,0);
 // Direct renderer fixture for phase 2 confirms that its original composition is unchanged.
 const phase2=await page.evaluate(async()=>{
  const {paintShenPortrait}=await import('/src/ui/shenPresentation.ts');const image=new Image();image.src='/draft/shen-boyang/rally-speaker-v1.png';await image.decode();
  const canvas=document.createElement('canvas');canvas.width=390;canvas.height=322;const start=window.__closeupDraws.length;paintShenPortrait(canvas.getContext('2d'),image,.2,2);return window.__closeupDraws.slice(start);
 });assert.ok(phase2.some(a=>a[0]===83&&a[1]===34&&a[2]===278));assert.deepEqual(errors,[]);
 const compare=await browser.newPage({viewport:{width:830,height:930},deviceScaleFactor:1});
 const data=async p=>'data:image/png;base64,'+(await readFile(p)).toString('base64');
 await compare.setContent(`<html lang="zh-Hant"><body style="margin:16px;background:#151020;color:#fff1d5;font:17px sans-serif"><div style="display:flex;gap:16px"><section><p>上一版：鏡位過遠／笑容過度</p><img width="390" height="844" src="${await data('docs/acceptance/shen-two-phase-local/legislature.png')}"></section><section><p>v2 候選：近距離／專業問政</p><img width="390" height="844" src="${await data('docs/acceptance/shen-professional-v2/closeup-mobile.png')}"></section></div></body></html>`);await compare.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));await compare.screenshot({path:'docs/acceptance/shen-professional-v2/before-after.png',fullPage:true});
 console.log('PASS professional portrait v2: new versioned image, real close-up draw, stable board/pause and unchanged phase-2 framing; mobile before/after captured');
}finally{await browser?.close();server.kill();}
