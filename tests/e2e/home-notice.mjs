import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {dismissHomeNotice} from './team-flow-helper.mjs';

const port=5198;
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port',String(port),'--strictPort'],{stdio:'pipe'});
let output='';server.stdout.on('data',d=>output+=d);server.stderr.on('data',d=>output+=d);
const base=`http://127.0.0.1:${port}`;
let browser;
try {
  let ready=false;for(let i=0;i<100;i++){
    if(server.exitCode!==null)throw Error(output);
    try{if((await fetch(base)).ok){ready=true;break;}}catch{}
    await new Promise(r=>setTimeout(r,100));
  }
  assert.ok(ready);
  browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true});
  await mkdir('docs/acceptance/layout-pass',{recursive:true});
  await page.goto(base);
  const notice=page.locator('dialog.home-notice');
  await page.getByRole('button',{name:/開始遊戲/}).waitFor();
  assert.equal(await notice.evaluate(el=>el instanceof HTMLDialogElement&&el.open),false);
  await page.getByRole('button',{name:/開始遊戲/}).click();
  await page.getByRole('dialog',{name:'遊戲聲明與版權公告'}).waitFor();
  assert.match(await notice.innerText(),/一個人透過 AI/);
  assert.match(await notice.innerText(),/akashicnavi@gmail.com/);
  assert.equal(await notice.getByRole('link',{name:'akashicnavi@gmail.com'}).getAttribute('href'),'mailto:akashicnavi@gmail.com');
  await page.screenshot({path:'docs/acceptance/layout-pass/home-notice.png'});
  await dismissHomeNotice(page);
  await notice.waitFor({state:'hidden'});
  await page.getByRole('heading',{name:'選擇你的對手'}).waitFor();
  await page.getByRole('button',{name:'返回首頁'}).click();
  await page.getByRole('button',{name:/開始遊戲/}).click();
  await notice.waitFor({state:'hidden'});
  await page.getByRole('heading',{name:'選擇你的對手'}).waitFor();
  await page.getByRole('button',{name:'返回首頁'}).click();
  await page.getByRole('button',{name:'一個人做的・非正式發行'}).click();
  await notice.waitFor();
  await page.screenshot({path:'docs/acceptance/layout-pass/home-notice-reopen.png'});
  await dismissHomeNotice(page);
  await page.getByRole('button',{name:/開始遊戲/}).waitFor();
  console.log('PASS home notice opens from Start Game once, then continues, and reopens from the maker credit');
} finally {
  await browser?.close();server.kill();
}
