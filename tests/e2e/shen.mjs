import {chooseOpponent, noInBattleSelector} from './navigation.mjs';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5184','--strictPort'],{stdio:'pipe'});let output='';server.stdout.on('data',d=>output+=d);server.stderr.on('data',d=>output+=d);let browser;
try{
 for(let i=0;i<100;i++){if(server.exitCode!==null)throw Error(output);try{if((await fetch('http://127.0.0.1:5184')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
 await mkdir('docs/acceptance/shen',{recursive:true});
 await page.goto('http://127.0.0.1:5184/?stage=shen');await page.waitForFunction(()=>document.querySelector('canvas')?.__boardSnapshot().artReady);
 const state=()=>page.locator('canvas').evaluate(c=>c.__boardSnapshot());
 assert.equal((await state()).battle.stage,'shen');assert.equal((await state()).battle.bossHp,600000);assert.match(await page.locator('canvas').getAttribute('aria-label'),/小洋洋/);
 await noInBattleSelector(page);const select={selectOption:stage=>chooseOpponent(page,stage)};
 await page.screenshot({path:'docs/acceptance/shen/rally-390.png'});
 const miss=async()=>{await page.mouse.move(45,458);await page.mouse.down();await page.mouse.move(105,458);await page.mouse.move(45,458);await page.mouse.up();};
 const idle=()=>page.waitForFunction(()=>!document.querySelector('canvas').__boardSnapshot().locked,{},{timeout:20000});
 const bestPath=()=>page.evaluate(async()=>{
  const {swapOrbs,resolveBoard}=await import('/src/core/board/index.ts');const {createMulberry32}=await import('/src/core/rng/index.ts');const {playerRound,enemyAction}=await import('/src/core/battle/round.ts');
  const s=document.querySelector('canvas').__boardSnapshot(),rng=createMulberry32('shen-search-'+s.turn);let best=-Infinity,bestPath=[];
  for(let attempt=0;attempt<800;attempt++){
   let board={cells:s.cells.map(r=>r.slice())},cell={col:rng.int(6),row:rng.int(5)};const path=[cell];
   for(let step=0;step<32;step++){const n={col:Math.max(0,Math.min(5,cell.col+rng.int(3)-1)),row:Math.max(0,Math.min(4,cell.row+rng.int(3)-1))};if(n.col===cell.col&&n.row===cell.row)continue;board=swapOrbs(board,cell,n);path.push(n);cell=n;}
   const r=playerRound(s.battle,resolveBoard(board,createMulberry32(`r-${s.seed}-${s.turn+1}`)).waves),e=enemyAction(r.battle,r.action);const score=r.battle.outcome==='won'?1e9:e.battle.outcome==='lost'?-1e8:r.damage+r.healing*2;
   if(score>best){best=score;bestPath=path;}
  }return bestPath;
 });
 const drag=async path=>{await page.mouse.move(45+path[0].col*60,458+path[0].row*60);await page.mouse.down();for(const c of path.slice(1))await page.mouse.move(45+c.col*60,458+c.row*60);await page.mouse.up();};
 // Activate A+ with no proactive damage; then trigger an actual reactive counter.
 await miss();await idle();const hp=(await state()).battle.playerHp;
 await miss();await idle();assert.equal((await state()).battle.playerHp,hp);assert.equal((await state()).battle.counterReady,true);
 await drag(await bestPath());await page.waitForFunction(()=>document.querySelector('canvas').__boardSnapshot().combatPhase==='counter',{},{timeout:20000});
 assert.equal((await state()).battle.counterReady,false);await page.screenshot({path:'docs/acceptance/shen/counter.png'});await idle();
 await miss();await idle();assert.equal((await state()).battle.englishTurns,1);assert.match(await page.locator('canvas').getAttribute('aria-label'),/英文遮蔽/);
 await page.screenshot({path:'docs/acceptance/shen/english.png'});
 // A tap cannot consume the one-turn mask.
 await page.mouse.click(45,458);assert.equal((await state()).battle.englishTurns,1);
 await miss();await idle();assert.equal((await state()).battle.englishTurns,0);
 // Win the legislature through real drag input; first KO cannot show a victory.
 let transitioned=false;
 for(let i=0;i<15&&(await state()).battle.phase===1;i++){
  await drag(await bestPath());await page.waitForFunction(()=>{const s=document.querySelector('canvas').__boardSnapshot();return s.transitioning||!s.locked;},{},{timeout:20000});
  if((await state()).transitioning){
   const suit=await state();await page.mouse.click(360,20);assert.equal((await state()).paused,true);assert.equal(suit.battle.outcome,'playing');assert.equal(suit.ending,false);assert.equal(suit.battle.bossHp,0);await noInBattleSelector(page);
   await page.screenshot({path:'docs/acceptance/shen/transition.png'});await page.waitForTimeout(2400);assert.equal((await state()).battle.phase,1);await page.mouse.click(360,20);
   await page.waitForFunction(()=>document.querySelector('canvas').__boardSnapshot().battle.phase===2);await idle();const rally=await state();assert.equal(rally.battle.playerHp,suit.battle.playerHp);assert.equal(rally.battle.turn,suit.battle.turn);assert.deepEqual(rally.cells,suit.cells);assert.equal(rally.battle.counterReady,false);assert.equal(rally.battle.englishTurns,0);assert.equal(rally.battle.bossHp,750000);assert.equal(rally.battle.phaseTurn,0);transitioned=true;
  }
 }
 assert.equal(transitioned,true);await page.screenshot({path:'docs/acceptance/shen/rally-phase2.png'});
 for(let i=0;i<5;i++){await miss();await idle();}
 const before=await state();assert.ok(before.battle.playerHp>42000);await miss();await page.waitForFunction(()=>{const s=document.querySelector('canvas').__boardSnapshot();return s.combatAction==='ocean'&&s.combatPhase==='windup';});
 assert.deepEqual((await state()).cells,before.cells);await page.mouse.click(360,20);await page.screenshot({path:'docs/acceptance/shen/crowd-wave.png'});const paused=await state();await page.waitForTimeout(1800);assert.deepEqual((await state()).cells,paused.cells);await page.mouse.click(360,20);
 await page.waitForFunction(()=>document.querySelector('canvas').__boardSnapshot().combatPhase==='impact');const after=await state();assert.notDeepEqual(after.cells,before.cells);assert.deepEqual(after.cells.flat().sort(),before.cells.flat().sort());assert.equal(before.battle.playerHp-after.battle.playerHp,42000);await page.screenshot({path:'docs/acceptance/shen/ocean.png'});await idle();
 for(let i=0;i<30&&(await state()).battle.outcome==='playing';i++){await miss();await idle();}assert.equal((await state()).battle.outcome,'lost');assert.equal((await state()).battle.phase,2);await page.screenshot({path:'docs/acceptance/shen/defeat-rally.png'});await page.getByRole('button',{name:'再戰同一局'}).click();assert.equal((await state()).battle.phase,1);assert.equal((await state()).battle.bossHp,600000);
 // Three-way switching clears all special state and keeps the URL deep-linkable.
 for(const stage of ['chiang','xu','shen']){await select.selectOption(stage);assert.equal((await state()).battle.stage,stage);assert.equal((await state()).battle.counterReady,false);assert.equal((await state()).battle.englishTurns,0);assert.equal((await state()).battle.turn,0);}
 await page.reload();await page.waitForFunction(()=>document.querySelector('canvas')?.__boardSnapshot().artReady);assert.equal((await state()).battle.stage,'shen');
 // Win using actual legal drag paths; never mutate runtime state.
 for(let turn=0;turn<36&&(await state()).battle.outcome==='playing';turn++){await drag(await bestPath());await idle();}
 assert.equal((await state()).battle.outcome,'won');await page.screenshot({path:'docs/acceptance/shen/victory.png'});
 await page.getByRole('button',{name:'再戰同一局'}).click();assert.equal((await state()).battle.turn,0);
 for(let turn=0;turn<36&&(await state()).battle.outcome==='playing';turn++){await miss();await idle();}
 assert.equal((await state()).battle.outcome,'lost');await page.screenshot({path:'docs/acceptance/shen/defeat.png'});
 await select.selectOption('xu');assert.equal((await state()).battle.stage,'xu');assert.equal((await state()).ending,false);
 assert.deepEqual(errors,[]);console.log('PASS Shen: three-character selector/deep link, rally, reactive A+, English mask/tap expiry, paused crowd→ocean/permutation at impact, real victory/defeat/retry and switching');
}finally{await browser?.close();server.kill();}
