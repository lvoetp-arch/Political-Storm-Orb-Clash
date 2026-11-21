import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
const base='http://127.0.0.1:5252',server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5252','--strictPort'],{stdio:'pipe'});let browser;
const evidence='docs/acceptance/wen-shijian';await mkdir(evidence,{recursive:true});
try{
 let ready=false;for(let i=0;i<100;i++){try{if((await fetch(base)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert.ok(ready);
 browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH??'/usr/bin/chromium'});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true}),errors=[],observed=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
 const state=()=>page.locator('canvas[data-battle]').evaluate(c=>c.__boardSnapshot());
 const idle=()=>page.waitForFunction(()=>{const s=document.querySelector('canvas[data-battle]').__boardSnapshot();return !s.locked;},{},{timeout:30000});
 const capture=async name=>{const png=await page.locator('canvas[data-battle]').evaluate(c=>c.toDataURL().split(',')[1]);await writeFile(`${evidence}/${name}.png`,Buffer.from(png,'base64'));};
 const readyBattle=()=>page.waitForFunction(()=>document.querySelector('canvas[data-battle]')?.__boardSnapshot().artReady);
 const gesture=async(path)=>{const box=await page.locator('canvas[data-battle]').boundingBox(),s=box.width/390;const xy=c=>({x:box.x+(45+c.col*60)*s,y:box.y+(458+c.row*60)*s});await page.mouse.move(xy(path[0]).x,xy(path[0]).y);await page.mouse.down();for(const c of path.slice(1))await page.mouse.move(xy(c).x,xy(c).y);await page.mouse.up();};
 await page.goto(base+'/?screen=select&stage=wen');await page.waitForFunction(()=>document.querySelector('.carousel-wen[data-ready=true]'));await page.screenshot({path:`${evidence}/selection-390.png`});
 assert.equal(await page.getByRole('button',{name:'挑戰問世間',exact:true}).count(),1);
 await page.getByRole('button',{name:/開始挑戰問世間/}).click();await page.waitForFunction(()=>document.querySelectorAll('.team-roster .team-portrait[data-ready=true]').length===11);
 for(const id of ['promise','voice','knowledge'])await page.locator(`[data-member=${id}]`).click();assert.equal(await page.locator('.team-start').isEnabled(),true);
 await page.locator('[data-member=promise]').scrollIntoViewIfNeeded();assert.ok(await page.locator('#game').evaluate(e=>e.scrollHeight<=e.clientHeight+1));await page.screenshot({path:`${evidence}/team-390.png`});await page.locator('.team-start').click();await readyBattle();
 assert.deepEqual((await state()).team,['promise','voice','knowledge']);await page.locator('[data-player-skill=promise]').click();assert.match((await state()).events.at(-1).source,/承諾直球/);
 // Every difficulty enters the actual fourth encounter with loaded layered art.
 for(const difficulty of ['easy','hard','normal']){await page.goto(`${base}/?stage=wen&difficulty=${difficulty}`);await readyBattle();const s=await state();assert.equal(s.battle.stage,'wen');assert.equal(s.battle.difficulty,difficulty);assert.equal(s.team.includes('promise'),true);}
 await page.screenshot({path:`${evidence}/battle-390.png`});
 // Out-and-back is a real legal gesture consuming a turn. Avoid inserting state or forcing actions.
 for(let i=0;i<8;i++){
  const before=await state(),planned=before.forecast.action;
  await gesture([{col:0,row:0},{col:1,row:0},{col:0,row:0}]);
  await page.waitForFunction(()=>document.querySelector('canvas[data-battle]').__boardSnapshot().combatPhase==='windup');
  const windup=await state();assert.equal(windup.combatAction,planned);await capture(`${i+1}-${planned}-windup`);
  await page.waitForFunction(()=>document.querySelector('canvas[data-battle]').__boardSnapshot().combatPhase==='impact');
  const impact=await state();if(planned==='gift')assert.ok(impact.obstacles>0);if(planned==='stand')assert.equal(impact.battle.charging,true);if(planned==='stand-hit')assert.equal(impact.battle.charging,false);
  await capture(`${i+1}-${planned}-impact`);await idle();observed.push({turn:i+1,action:planned,hp:(await state()).battle.playerHp,obstacles:(await state()).obstacles});
 }
 assert.deepEqual(observed.map(x=>x.action),['normal','vow','gift','normal','suitcase','stand','stand-hit','normal']);
 for(let i=0;i<15&&(await state()).battle.outcome==='playing';i++){await gesture([{col:0,row:0},{col:1,row:0},{col:0,row:0}]);await idle();}
 assert.equal((await state()).battle.outcome,'lost');await page.screenshot({path:`${evidence}/defeat-390.png`});const originalSeed=(await state()).seed;await page.getByRole('button',{name:'再戰同一局',exact:true}).click();assert.equal((await state()).seed,originalSeed);assert.equal((await state()).battle.turn,0);
 await page.goto(base+'/?stage=wen&difficulty=easy');await readyBattle();
 // Search valid mouse paths, scoring real core resolution and survival. No HP/board backdoor.
 for(let turn=0;turn<18&&(await state()).battle.outcome==='playing';turn++){
  const path=await page.evaluate(async()=>{
   const {swapOrbs,resolveBoard}=await import('/src/core/board/index.ts'),{createMulberry32}=await import('/src/core/rng/index.ts'),{playerRound,enemyAction}=await import('/src/core/battle/round.ts');
   const s=document.querySelector('canvas[data-battle]').__boardSnapshot(),rng=createMulberry32(`wen-win-${s.turn}`);let best=-Infinity,bestPath=[];
   for(let n=0;n<1000;n++){let board={cells:s.cells.map(r=>r.slice())},cell={col:rng.int(6),row:rng.int(5)};const path=[cell];for(let step=0;step<35;step++){const next={col:Math.max(0,Math.min(5,cell.col+rng.int(3)-1)),row:Math.max(0,Math.min(4,cell.row+rng.int(3)-1))};if(next.col===cell.col&&next.row===cell.row)continue;board=swapOrbs(board,cell,next);path.push(next);cell=next;}
    const round=playerRound(s.battle,resolveBoard(board,createMulberry32(`r-${s.seed}-${s.turn+1}`)).waves),enemy=enemyAction(round.battle,round.action),score=round.battle.outcome==='won'?1e9:enemy.battle.outcome==='lost'?-1e8:round.damage+round.healing*2;if(score>best){best=score;bestPath=path;}}
   return bestPath;
  });await gesture(path);await idle();
 }
 assert.equal((await state()).battle.outcome,'won');await page.screenshot({path:`${evidence}/victory-390.png`});
 await page.setViewportSize({width:1440,height:900});await page.getByRole('button',{name:'再戰同一局',exact:true}).click();await readyBattle();await page.screenshot({path:`${evidence}/battle-desktop.png`});
 assert.deepEqual(errors,[]);await writeFile(`${evidence}/observed.json`,JSON.stringify({observed,errors},null,2));console.log('PASS Wen: fourth selection, sixth ally + skill, all difficulties, all five skills + charged release through real gestures, actual win/loss/retry, phone + desktop, no browser errors');
}finally{await browser?.close();server.kill();}
