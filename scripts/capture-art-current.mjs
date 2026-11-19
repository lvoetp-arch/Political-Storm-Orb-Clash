import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5235','--strictPort'],{stdio:'pipe'});
let browser;const base='http://127.0.0.1:5235';
try{
 let ready=false;for(let i=0;i<100;i++){try{if((await fetch(base)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}if(!ready)throw Error('Preview did not start');
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:process.platform==='linux'?{executablePath:'/usr/bin/chromium'}:{})});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 const out='docs/acceptance/handoff-current';await mkdir(out,{recursive:true});
 for(const stage of ['xu','chiang','shen','wen']){
  await page.goto(`${base}/?stage=${stage}`);await page.waitForLoadState('networkidle');
  await page.waitForFunction(()=>{const c=document.querySelector('canvas');return c?.__boardSnapshot?.().partyPortraitsReady;});
  await page.screenshot({path:`${out}/${stage}-current.png`});
 }
 if(errors.length)throw Error(errors.join('\n'));
 await writeFile(`${out}/README.md`,'# 現行遊戲截圖\n\n390×844、DPR 2；由目前遊戲繪製，姓名為程式合成。四張為各關第一階段，第二階段來源見 composition.json；不冒稱每個狀態已截圖。重新產生：npm run assets:capture（需 Playwright/Chromium）。\n');
 console.log('Captured four current battle compositions, no page errors or missing requests');
}finally{await browser?.close();server.kill();}
