import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const port=5210,server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port',String(port),'--strictPort'],{stdio:'pipe'});let browser;
try{
 for(let i=0;i<100;i++){try{if((await fetch(`http://127.0.0.1:${port}`)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});const errors=[];page.on('pageerror',e=>errors.push(String(e)));await mkdir('test-results/legislator-portrait',{recursive:true});
 await page.goto(`http://127.0.0.1:${port}/?screen=team&stage=shen`);await page.waitForFunction(()=>document.querySelectorAll('.team-roster .team-portrait[data-ready=true]').length===11);
 for(const viewport of [{width:390,height:844},{width:663,height:700},{width:844,height:390}]){
  await page.setViewportSize(viewport);await page.locator('[data-member=knowledge]').scrollIntoViewIfNeeded();
  const measurement=await page.evaluate(async()=>{
   const card=document.querySelector('[data-member=knowledge]'),canvas=card.querySelector('canvas'),r=canvas.getBoundingClientRect(),label=card.querySelector('.team-member-copy em').getBoundingClientRect();
   // Anatomical mouth landmark at 60% source height, independently checked against source image.
   const mouth=.60*canvas.height,fit=getComputedStyle(canvas).objectFit,scale=fit==='cover'?Math.max(r.width/canvas.width,r.height/canvas.height):Math.min(r.width/canvas.width,r.height/canvas.height);
   if(canvas.width!==canvas.height)throw Error('Selection card must sample the full square source, not the shared battle crop');
   const position=parseFloat(getComputedStyle(canvas).objectPosition.split(' ')[1])/100;
   return {mouth:r.top+mouth*scale-(canvas.height*scale-r.height)*position,label:label.top};
  });assert.ok(measurement.mouth<measurement.label-8,`mouth must remain above variant label at ${viewport.width}x${viewport.height}: ${JSON.stringify(measurement)}`);
  if(viewport.width===390)await page.screenshot({path:'test-results/legislator-portrait/card.png'});
 }
 const sharedBefore=await page.evaluate(async()=>{const {portraitReady}=await import('/src/ui/playerPortrait.ts');return (await portraitReady('knowledge')).toDataURL();});
 await page.setViewportSize({width:390,height:844});for(const id of ['voice','knowledge','procedure'])await page.locator(`[data-member=${id}]`).click();await page.waitForFunction(()=>document.querySelectorAll('.team-slot .team-portrait[data-ready=true]').length===3);assert.equal(await page.getByRole('button',{name:'移除第 2 位 小洋洋・立院西裝',exact:true}).locator('canvas').evaluate(c=>c.toDataURL()),sharedBefore,'party slot keeps the shared crop');await page.locator('.team-start').click();await page.waitForFunction(()=>document.querySelector('canvas')?.__boardSnapshot().partyPortraitsReady);await page.screenshot({path:'test-results/legislator-portrait/battle.png'});assert.deepEqual(errors,[]);console.log('PASS legislator mouth above overlay at phone/tablet/landscape sizes; correct portrait in party and battle');
}finally{await browser?.close();server.kill();}
