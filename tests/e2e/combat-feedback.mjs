import {startTeam} from './team-flow-helper.mjs';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const production=process.argv.includes('--production'),port=production?5197:5196;
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js',...(production?['preview']:[]),'--host','127.0.0.1','--port',String(port),'--strictPort'],{stdio:'pipe'});
let output='';server.stdout.on('data',d=>output+=d);server.stderr.on('data',d=>output+=d);let browser;
const base=`http://127.0.0.1:${port}`;
try{
 let ready=false;for(let i=0;i<100;i++){if(server.exitCode!==null)throw Error(output);try{if((await fetch(base)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert.ok(ready);
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
 const evidence=production?'test-results/combat-feedback-production':'test-results/combat-feedback';await mkdir(evidence,{recursive:true});
 const state=()=>page.locator('canvas[data-battle]').evaluate(c=>c.__boardSnapshot());
 const idle=()=>page.waitForFunction(()=>!document.querySelector('canvas[data-battle]').__boardSnapshot().locked,{},{timeout:20000});
 const open=async stage=>{await page.goto(`${base}/?stage=${stage}`);if(production){await page.waitForLoadState('networkidle');assert.equal(await page.locator('canvas').evaluate(c=>typeof c.__boardSnapshot),'undefined');}else await page.waitForFunction(()=>document.querySelector('canvas')?.__boardSnapshot().artReady);};
 const miss=async()=>{await page.mouse.move(45,458);await page.mouse.down();await page.mouse.move(105,458);await page.mouse.move(45,458);await page.mouse.up();};
 const report=()=>page.getByRole('button',{name:'查看本場戰況紀錄',exact:true}).press('Enter');
 const closeReport=()=>page.getByRole('button',{name:'返回戰鬥',exact:true}).click();
 // Observe and pause a short phase inside the same browser task, using the real pause handler.
 const pauseAt=(phase,action)=>page.waitForFunction(({phase,action})=>{
  const c=document.querySelector('canvas[data-battle]'),s=c.__boardSnapshot();if(s.combatPhase!==phase||(action&&s.combatAction!==action))return false;
  const r=c.getBoundingClientRect();c.dispatchEvent(new PointerEvent('pointerdown',{isPrimary:true,pointerId:77,clientX:r.left+r.width*360/390,clientY:r.top+r.height*20/844,bubbles:true}));return c.__boardSnapshot().paused;
 },{phase,action});
 const resume=()=>page.mouse.click(360,20);
 if(production){
  await open('xu');await miss();await page.waitForTimeout(2100);await report();
  const dialog=page.getByRole('dialog',{name:'本場戰況紀錄'});await dialog.waitFor();
  assert.match(await dialog.innerText(),/我方・普攻/);assert.match(await dialog.innerText(),/24,000/);assert.match(await dialog.innerText(),/言語攻擊/);
  const before=await page.locator('canvas').evaluate(c=>c.toDataURL());await page.waitForTimeout(400);assert.equal(await page.locator('canvas').evaluate(c=>c.toDataURL()),before,'open report freezes battle rendering');
  await page.screenshot({path:`${evidence}/report-built.png`});
  await closeReport();await page.getByRole('button',{name:'返回選擇對手',exact:true}).click();await page.getByRole('button',{name:'放棄本場並返回'}).click();
  await page.getByRole('button',{name:'挑戰小洋洋',exact:true}).click();await page.getByRole('button',{name:/開始挑戰小洋洋/}).click();await startTeam(page);await page.waitForLoadState('networkidle');
  await report();assert.match(await dialog.innerText(),/尚未結算/);await closeReport();
 }else{
  await open('xu');await page.screenshot({path:`${evidence}/opening-forecast.png`});
  assert.equal((await state()).forecast.action,'normal');assert.equal((await state()).forecast.damage,24000);
  await miss();await idle();assert.equal((await state()).events[0].category,'normal');assert.equal((await state()).events[0].amount,24000);
  await report();const paused=await state();await page.waitForTimeout(450);assert.deepEqual((await state()).events,paused.events);assert.equal((await state()).paused,true);
  await page.screenshot({path:`${evidence}/ordinary-damage-report.png`});await closeReport();assert.equal((await state()).paused,false);
  await resume();await report();await page.keyboard.press('Escape');assert.equal((await state()).paused,true);await resume();
  await miss();await idle();assert.equal((await state()).forecast.action,'defense');
  await miss();await pauseAt('windup','defense');assert.equal((await state()).forecast.action,'defense');assert.match((await state()).forecast.timing,/準備/);assert.equal((await state()).events.length,2,'windup has no prematurely applied status');await resume();await idle();
  assert.equal((await state()).forecast.damage,36000);await miss();await idle();
  assert.equal((await state()).forecast.action,'shock');await page.screenshot({path:`${evidence}/shock-warning.png`});
  await miss();await pauseAt('windup','shock');const pending=await state();assert.equal(pending.events.filter(e=>e.source==='中指衝擊波').length,0);
  await page.screenshot({path:`${evidence}/skill-callout.png`});await report();await page.waitForTimeout(500);assert.equal((await state()).events.length,pending.events.length);await closeReport();await resume();await idle();
  const shock=await state();assert.equal(shock.events.filter(e=>e.source==='中指衝擊波').length,1);assert.equal(shock.events.at(-1).category,'skill');assert.equal(shock.events.at(-1).amount,28000);
  while((await state()).battle.outcome==='playing'){await miss();await idle();}
  const lost=await state();assert.equal(lost.events.filter(e=>e.target==='player'&&e.effect==='damage').reduce((sum,e)=>sum+e.amount,0),238560);
  assert.match(await page.locator('canvas[data-battle]').getAttribute('aria-label'),/實際受傷 238,560/);await page.screenshot({path:`${evidence}/ending-summary.png`});
  await report();await page.screenshot({path:`${evidence}/terminal-sources.png`});await closeReport();assert.equal((await state()).battle.outcome,'lost');
  await page.getByRole('button',{name:'再戰同一局',exact:true}).click();assert.deepEqual((await state()).events,[]);await report();assert.match(await page.getByRole('dialog',{name:'本場戰況紀錄'}).innerText(),/尚未結算/);await closeReport();
  await open('chiang');await miss();await idle();await miss();await idle();
  const healing=(await state()).events.at(-1);assert.equal(healing.target,'enemy');assert.equal(healing.effect,'heal');assert.equal(healing.amount,0);
  await miss();await idle();assert.equal((await state()).events.at(-1).category,'skill');assert.match((await state()).events.at(-1).source,/問 A 答 B/);
  assert.equal((await state()).forecast.action,'charge');await miss();await idle();
  assert.equal((await state()).forecast.action,'alarm');assert.equal((await state()).forecast.damage,54000);await page.screenshot({path:`${evidence}/charged-alarm-warning.png`});
  await miss();await pauseAt('impact','alarm');assert.equal((await state()).forecast.action,'alarm');assert.match((await state()).forecast.details[0],/實際扣血 54,000/);await resume();await idle();
  await report();await page.screenshot({path:`${evidence}/enemy-heal-and-skill.png`});await closeReport();
  await open('shen');await miss();await idle();await miss();await idle();assert.equal((await state()).events.at(-1).effect,'status');assert.equal((await state()).events.filter(e=>e.category==='counter').length,0);
  assert.match((await state()).forecast.warnings.join(' '),/18,000/);
  // Legal path search requests both a heart match and a surviving enemy hit. No runtime setters.
  const path=await page.evaluate(async()=>{
   const {swapOrbs,resolveBoard}=await import('/src/core/board/index.ts'),{createMulberry32}=await import('/src/core/rng/index.ts'),{playerRound}=await import('/src/core/battle/round.ts');
   const s=document.querySelector('canvas').__boardSnapshot(),rng=createMulberry32('feedback-path');let best=-Infinity,bestPath=[];
   for(let attempt=0;attempt<800;attempt++){
    let board={cells:s.cells.map(r=>r.slice())},cell={col:rng.int(6),row:rng.int(5)};const path=[cell];
    for(let i=0;i<26;i++){const next={col:Math.max(0,Math.min(5,cell.col+rng.int(3)-1)),row:Math.max(0,Math.min(4,cell.row+rng.int(3)-1))};if(next.col===cell.col&&next.row===cell.row)continue;board=swapOrbs(board,cell,next);path.push(next);cell=next;}
    const round=playerRound(s.battle,resolveBoard(board,createMulberry32(`r-${s.seed}-${s.turn+1}`)).waves);
    const score=round.battle.transitionPending||round.battle.outcome!=='playing'?-Infinity:(round.counterDamage>0?1e8:0)+(round.healing>0?1e6:0)+round.damage;
    if(score>best){best=score;bestPath=path;}
   }return bestPath;
  });
  await page.mouse.move(45+path[0].col*60,458+path[0].row*60);await page.mouse.down();for(const c of path.slice(1))await page.mouse.move(45+c.col*60,458+c.row*60);await page.mouse.up();
  await pauseAt('counter');const counter=await state();assert.equal(counter.events.filter(e=>e.category==='counter').length,1);assert.ok(counter.events.some(e=>e.category==='heart'&&e.amount>0));assert.equal(counter.forecast.action,'counter');
  await report();await page.screenshot({path:`${evidence}/heart-heal-and-counter.png`});assert.match(await page.getByRole('dialog',{name:'本場戰況紀錄'}).innerText(),/心珠回血/);await closeReport();await resume();await idle();
  const resolved=await state(),own=resolved.events.filter(e=>e.target==='player');
  assert.equal(238560+own.filter(e=>e.effect==='heal').reduce((s,e)=>s+e.amount,0)-own.filter(e=>e.effect==='damage').reduce((s,e)=>s+e.amount,0),resolved.battle.playerHp);
  assert.equal(resolved.events.filter(e=>e.category==='counter').length,1);
  assert.equal(resolved.forecast.action,'english');await miss();await idle();assert.equal((await state()).events.at(-1).effect,'status');assert.equal((await state()).battle.englishTurns,1);
  await writeFile(`${evidence}/observed-events.json`,JSON.stringify({xu:lost.events,shen:(await state()).events},null,2)+'\n');
  // Browser Back closes the report, keeping the current battle and records.
  await page.getByRole('button',{name:'返回選擇對手',exact:true}).click();await page.getByRole('button',{name:'放棄本場並返回'}).click();await page.getByRole('button',{name:/開始挑戰小洋洋/}).click();await startTeam(page);await page.waitForFunction(()=>document.querySelector('canvas')?.__boardSnapshot().artReady);
  const beforeBack=await state();await report();await page.goBack();await page.getByRole('dialog',{name:'本場戰況紀錄'}).waitFor({state:'hidden'});assert.equal((await state()).battle.turn,beforeBack.battle.turn);assert.deepEqual((await state()).events,beforeBack.events);
 }
 // No overlapping/out-of-viewport controls after orientation or a report opened on a short phone.
 for(const viewport of [{width:360,height:640},{width:844,height:390},{width:390,height:844}]){
  await page.setViewportSize(viewport);await report();
  const dialog=page.getByRole('dialog',{name:'本場戰況紀錄'}),box=await dialog.boundingBox();assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=viewport.width+1&&box.y+box.height<=viewport.height+1);
  assert.equal(await dialog.getByRole('button',{name:'返回戰鬥',exact:true}).isVisible(),true);await closeReport();
 }
 assert.deepEqual(errors,[]);console.log(`PASS ${production?'built':'dev'} feedback: actual source amounts, forecast timing, report pause/close, retry/entry cleanup, terminal access and phone/landscape fit`);
}finally{await browser?.close();server.kill();}
