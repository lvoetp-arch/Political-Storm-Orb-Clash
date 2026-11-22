import assert from 'node:assert/strict';import {chromium} from 'playwright';import {spawn} from 'node:child_process';import {mkdir} from 'node:fs/promises';
const base='http://127.0.0.1:5244',server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','5244','--strictPort'],{stdio:'pipe'});let browser;
try{
 let ready=false;for(let i=0;i<100;i++){try{if((await fetch(base)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert.ok(ready);
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:process.platform==='linux'?{executablePath:'/usr/bin/chromium'}:{})});
 for(const [width,height] of [[393,740],[390,650],[360,568],[320,480]]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:2.75,hasTouch:true,isMobile:true});const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(base+'/?screen=team');await page.waitForLoadState('networkidle');
  const fit=async()=>{const r=await page.locator('.team-start').boundingBox();assert.ok(r.y>=0&&r.y+r.height<=height,`start visible at ${width}x${height}`);const size=await page.locator('#game').evaluate(e=>({h:e.clientHeight,s:e.scrollHeight,top:e.scrollTop}));assert.ok(size.s<=size.h+1,'no vertical team scroll');assert.equal(size.top,0);};await fit();
  assert.equal(await page.locator('.team-member').count(),7);assert.equal(await page.locator('.team-start').isDisabled(),true);
  for(const id of ['voice','knowledge','participation'])await page.locator(`[data-member="${id}"]`).click();
  assert.equal(await page.locator('.team-start').isEnabled(),true);await fit();
  await page.locator('.team-roster').evaluate(e=>e.scrollLeft=e.scrollWidth);const left=await page.locator('.team-roster').evaluate(e=>e.scrollLeft);assert.ok(left>0);await page.getByRole('button',{name:/移除第 1 位/}).click();assert.ok(await page.locator('.team-roster').evaluate(e=>e.scrollLeft)>0,'selection update preserves horizontal position');
  await page.locator('[data-member="oversight"]').click();await fit();
  await mkdir('test-results/portrait-team',{recursive:true});await page.screenshot({path:`test-results/portrait-team/${width}x${height}.png`});
  await page.setViewportSize({width:height,height:width});await page.locator('.portrait-orientation').waitFor({state:'visible'});assert.equal(await page.locator('#game').evaluate(e=>e.inert),true);
  await page.setViewportSize({width,height});await page.locator('.portrait-orientation').waitFor({state:'hidden'});await fit();assert.equal(await page.locator('.team-start').isEnabled(),true);
  await page.locator('.team-start').click();await page.locator('canvas[data-battle]').waitFor();await page.waitForLoadState('networkidle');
  await page.setViewportSize({width:height,height:width});await page.locator('.portrait-orientation').waitFor({state:'visible'});await page.setViewportSize({width,height});await page.locator('.portrait-orientation').waitFor({state:'hidden'});
  await page.getByRole('button',{name:'繼續遊戲',exact:true}).waitFor({state:'visible'});await page.getByRole('button',{name:'繼續遊戲',exact:true}).tap();await page.getByRole('button',{name:'繼續遊戲',exact:true}).waitFor({state:'hidden'});
  assert.deepEqual(errors,[]);await context.close();
 }
 const desktop=await browser.newPage({viewport:{width:1440,height:900}});await desktop.goto(base+'/?screen=team');assert.equal(await desktop.locator('.portrait-orientation').isVisible(),false);const s=await desktop.locator('.team-start').boundingBox();assert.ok(s.y+s.height<=900);await desktop.close();
 console.log('PASS production: four phone sizes single-page team selection, seven forms, preserved scroll/selection, portrait guard and battle pause/resume, desktop unchanged');
}finally{await browser?.close();server.kill();}
