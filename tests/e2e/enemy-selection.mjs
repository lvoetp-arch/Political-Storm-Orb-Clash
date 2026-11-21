import assert from 'node:assert/strict';import {chromium} from 'playwright';import {spawn} from 'node:child_process';import {mkdir,writeFile} from 'node:fs/promises';
const base='http://127.0.0.1:5245',server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5245','--strictPort'],{stdio:'pipe'});let browser;
try{
 let ready=false;for(let i=0;i<100;i++){try{if((await fetch(base)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert.ok(ready);
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:process.platform==='linux'?{executablePath:'/usr/bin/chromium'}:{})});
 const page=await browser.newPage({viewport:{width:393,height:740},deviceScaleFactor:2.75,hasTouch:true}),errors=[],evidence=[];page.on('pageerror',e=>errors.push(String(e)));
 for(const stage of ['xu','chiang','shen','wen','cai']){
  await page.goto(`${base}/?stage=${stage}&difficulty=hard`);await page.waitForFunction(()=>document.querySelector('canvas')?.__boardSnapshot().artReady);
  const state=()=>page.locator('canvas[data-battle]').evaluate(c=>c.__boardSnapshot());
  for(let t=0;t<4;t++){
   const before=await state();assert.ok(before.battle.selection);const planned=before.forecast.action;
   for(let i=0;i<5;i++)assert.deepEqual((await state()).battle.selection,before.battle.selection);
   const b=await page.locator('canvas[data-battle]').boundingBox(),s=b.width/390;
   await page.mouse.move(b.x+39*s,b.y+465*s);await page.mouse.down();await page.mouse.move(b.x+102*s,b.y+465*s,{steps:8});await page.mouse.up();
   await page.waitForFunction(turn=>{const s=document.querySelector('canvas').__boardSnapshot();return s.battle.turn>turn&&s.combatPhase==='windup';},before.battle.turn);
   const windup=await state();assert.equal(windup.combatAction,planned);assert.equal(windup.forecast.action,planned);
   await page.waitForFunction(()=>!document.querySelector('canvas').__boardSnapshot().locked);
   const after=await state();assert.equal(after.battle.selection.lastUsed[planned],after.battle.phaseTurn);evidence.push({stage,seed:before.seed,turn:after.battle.turn,announced:planned,actual:windup.combatAction});
  }
 }
 assert.deepEqual(errors,[]);await mkdir('test-results/enemy-selection',{recursive:true});await writeFile('test-results/enemy-selection/observed.json',JSON.stringify(evidence,null,2));
 console.log('PASS actual browser turns: all 5 hard opponents commit forecast once, windup matches, cooldown history recorded, no page errors');
}finally{await browser?.close();server.kill();}
