import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const production=process.argv.includes('--production'),port=production?5205:5204;
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js',...(production?['preview']:[]),'--host','127.0.0.1','--port',String(port),'--strictPort'],{stdio:'pipe'});
let output='';server.stdout.on('data',d=>output+=d);server.stderr.on('data',d=>output+=d);let browser;
const base=`http://127.0.0.1:${port}`;
try{
 for(let i=0;i<100;i++){try{if((await fetch(base)).ok)break;}catch{}if(server.exitCode!==null)throw Error(output);await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
 const evidence=`test-results/player-skills-${production?'built':'dev'}`;await mkdir(evidence,{recursive:true});
 const state=()=>page.locator('canvas').evaluate(c=>c.__boardSnapshot());
 const ready=async()=>{if(production)await page.waitForLoadState('networkidle');else await page.waitForFunction(()=>document.querySelector('canvas')?.__boardSnapshot().artReady);};
 const idle=async()=>{if(production)await page.waitForTimeout(2400);else await page.waitForFunction(()=>!document.querySelector('canvas').__boardSnapshot().locked);};
 const open=async(ids,stage='xu')=>{
  await page.goto(`${base}/?screen=team&stage=${stage}`);await page.evaluate(()=>localStorage.removeItem('political-storm:last-team:v1'));await page.reload();
  for(const id of ids)await page.locator(`[data-member=${id}]`).click();await page.locator('.team-start').click();await ready();
 };
 const info=id=>page.locator(`[data-player-skill=${id}]`).click();
 const cast=async id=>{await info(id);await page.getByRole('button',{name:'施放技能',exact:true}).click();};
 const cancel=()=>page.locator('.player-skill-dialog [data-cancel]').click();
 const miss=async()=>{await page.mouse.move(45,458);await page.mouse.down();await page.mouse.move(105,458);await page.mouse.move(45,458);await page.mouse.up();await idle();};
 await open(['procedure','oversight','participation']);assert.equal(await page.locator('[data-player-skill]').count(),3);
 await info('participation');assert.equal(await page.getByRole('button',{name:'施放技能',exact:true}).isDisabled(),true);assert.match(await page.locator('.skill-state').innerText(),/滿血/);await cancel();
 await cast('procedure');if(!production){assert.equal((await state()).battle.turn,0);assert.equal((await state()).party.ward,true);assert.equal((await state()).forecast.damage,16800);}
 await info('procedure');assert.match(await page.locator('.skill-state').innerText(),/冷卻/);await cancel();
 await miss();if(!production){const s=await state();assert.equal(s.battle.playerHp,221760);assert.equal(s.party.ward,false);assert.equal(s.events.filter(e=>e.category==='player-skill').length,1);}
 await info('participation');await page.screenshot({path:`${evidence}/skill-confirmation.png`});
 // Dispatch two ordinary clicks in one browser task: the second must never apply healing again.
 await page.locator('[data-cast]').evaluate(button=>{button.click();button.click();});
 if(!production){assert.equal((await state()).battle.playerHp,238560);assert.equal((await state()).events.filter(e=>e.effect==='heal'&&e.category==='player-skill').length,1);assert.equal((await state()).party.readyAt.participation,6);}
 await page.getByRole('button',{name:'查看本場戰況紀錄',exact:true}).click();const dialog=page.getByRole('dialog',{name:'本場戰況紀錄'});assert.match(await dialog.innerText(),/我方技能/);assert.match(await dialog.innerText(),/16,800/);await page.screenshot({path:`${evidence}/actual-heal-record.png`});await dialog.getByRole('button',{name:'返回戰鬥'}).click();
 await page.mouse.click(360,20);assert.equal(await page.locator('[data-player-skill=procedure]').isDisabled(),true);await page.waitForTimeout(300);await page.mouse.click(360,20);
 await page.screenshot({path:`${evidence}/battle-buttons.png`});
 for(const viewport of [{width:360,height:640},{width:844,height:390},{width:390,height:844}]){
  await page.setViewportSize(viewport);await info('procedure');const box=await page.locator('.player-skill-dialog').boundingBox();assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=viewport.width+1&&box.y+box.height<=viewport.height+1);await page.keyboard.press('Escape');
 }
 if(!production){
  for(let turn=2;turn<=7;turn++)await miss();
  const before=await state();assert.equal(before.battle.shortMoveTurns,1);assert.ok(before.obstacles>0);assert.equal(before.party.readyAt.procedure,5);
  await cast('oversight');const clean=await state();assert.equal(clean.battle.turn,7);assert.equal(clean.moveDuration,5000);assert.equal(clean.obstacles,0);assert.match(clean.events.at(-1).detail,/縮時/);assert.match(clean.events.at(-1).detail,/3 顆障礙/);
  await page.screenshot({path:`${evidence}/cleansed.png`});await page.mouse.click(108,20);const reset=await state();assert.deepEqual(reset.party.readyAt,{});assert.equal(reset.party.ward,false);assert.equal(reset.events.length,0);
 }
 await open(['voice','knowledge','participation']);if(!production){
  const before=await state();await cast('voice');const after=await state();assert.equal(after.cells.flat().filter((kind,i)=>kind!==before.cells.flat()[i]).length,4);assert.equal(after.turn,before.turn);assert.equal(after.battle.playerHp,before.battle.playerHp);assert.equal(after.battle.bossHp,before.battle.bossHp);
  await cast('knowledge');const next=await state();assert.equal(next.cells.flat().filter((kind,i)=>kind!==after.cells.flat()[i]).length,4);assert.equal(next.turn,0);
  assert.deepEqual(next.cells.flat().filter(k=>k==='HEART'),before.cells.flat().filter(k=>k==='HEART'));await writeFile(`${evidence}/observed-events.json`,JSON.stringify(next.events,null,2));
 }else{await cast('voice');await info('voice');assert.match(await page.locator('.skill-state').innerText(),/冷卻 4/);await cancel();await cast('knowledge');}
 await page.screenshot({path:`${evidence}/conversion.png`});
 // Input lock must also disable skills while a real drag is active.
 await page.mouse.move(45,458);await page.mouse.down();assert.equal(await page.locator('[data-player-skill=voice]').isDisabled(),true);await page.mouse.up();
 assert.deepEqual(errors,[]);console.log(`PASS ${production?'built':'dev'} player skills: ward/forecast, actual healing and repeated-click guard, cooldown, pause/drag lock, conversions, record, cleanup and responsive dialogs${production?'':', real shock/shorten cleanse and retry reset'}`);
}finally{await browser?.close();server.kill();}
