import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','5178','--strictPort'],{stdio:'pipe'});
let output='';server.stdout.on('data',d=>output+=d);server.stderr.on('data',d=>output+=d);
let browser;
try {
  let ready=false;
  for(let i=0;i<100;i++) {
    if(server.exitCode!==null) throw Error(output);
    try {if((await fetch('http://127.0.0.1:5178')).ok){ready=true;break;}} catch {}
    await new Promise(r=>setTimeout(r,100));
  }
  assert.ok(ready);
  browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:5178/?debug=1');
  await page.waitForFunction(()=>[...document.images].every(i=>i.complete));
  await page.waitForTimeout(1500);
  const canvas=page.locator('canvas');
  assert.equal(await canvas.evaluate(c=>typeof c.__boardSnapshot),'undefined');
  const before=await canvas.evaluate(c=>c.toDataURL());
  await page.mouse.click(280,20);await page.mouse.click(200,780);await page.waitForTimeout(650);
  assert.equal(await canvas.evaluate(c=>c.toDataURL()),before,'production ignores manual expression and preview clicks even with debug query');
  await page.getByRole('button',{name:'關閉音效'}).click();
  assert.equal(await page.getByRole('button',{name:'開啟音效'}).getAttribute('aria-pressed'),'true');
  await page.reload();await page.getByRole('button',{name:'開啟音效'}).waitFor();
  await page.getByRole('button',{name:'開啟音效'}).click();
  await page.waitForTimeout(400);
  await mkdir('test-results',{recursive:true});
  await page.screenshot({path:'test-results/battle-production.png'});
  assert.deepEqual(errors,[]);
  console.log('PASS built production hides dev snapshot, ignores expression preview controls and persists accessible mute');
} finally {await browser?.close();server.kill();}
