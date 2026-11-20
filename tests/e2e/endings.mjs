import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5181','--strictPort'],{stdio:'pipe'});
let output='';server.stdout.on('data',d=>output+=d);server.stderr.on('data',d=>output+=d);
let browser;
try {
  let ready=false;for(let i=0;i<100;i++){if(server.exitCode!==null)throw Error(output);try{if((await fetch('http://127.0.0.1:5181')).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert.ok(ready);
  browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:5181/?battle=1');await page.waitForFunction(()=>document.querySelector('canvas')?.__boardSnapshot().artReady);
  const state=()=>page.locator('canvas').evaluate(c=>c.__boardSnapshot());
  const initial=await state();let bestCombo=0;
  // Win through real pointer input, using a seeded search over legal paths. No game-state setters.
  for(let turn=0;turn<15&&(await state()).battle.outcome==='playing';turn++) {
    const path=await page.evaluate(async()=>{
      const {swapOrbs,resolveBoard}=await import('/src/core/board/index.ts');
      const {createMulberry32}=await import('/src/core/rng/index.ts');
      const {playerRound,enemyAction}=await import('/src/core/battle/round.ts');
      const s=document.querySelector('canvas').__boardSnapshot();const rng=createMulberry32(`ending-search-${s.turn}`);
      let best=-Infinity,bestPath=[];
      for(let attempt=0;attempt<800;attempt++) {
        let board={cells:s.cells.map(row=>row.slice())};let cell={col:rng.int(6),row:rng.int(5)};const path=[cell];
        for(let step=0;step<32;step++) {
          const next={col:Math.max(0,Math.min(5,cell.col+rng.int(3)-1)),row:Math.max(0,Math.min(4,cell.row+rng.int(3)-1))};
          if(next.col===cell.col&&next.row===cell.row)continue;
          board=swapOrbs(board,cell,next);path.push(next);cell=next;
        }
        const resolved=resolveBoard(board,createMulberry32(`r-${s.seed}-${s.turn+1}`));
        const round=playerRound(s.battle,resolved.waves);const enemy=enemyAction(round.battle,round.action);
        const score=round.battle.outcome==='won'?1e9:enemy.battle.outcome==='lost'?-1e8:round.damage+round.healing*2;
        if(score>best){best=score;bestPath=path;}
      }
      return bestPath;
    });
    assert.ok(path.length>1);
    await page.mouse.move(45+path[0].col*60,458+path[0].row*60);await page.mouse.down();
    for(const cell of path.slice(1))await page.mouse.move(45+cell.col*60,458+cell.row*60);
    await page.mouse.up();
    await page.waitForFunction(()=>!document.querySelector('canvas').__boardSnapshot().locked,{},{timeout:20000});
    const s=await state();bestCombo=Math.max(bestCombo,s.combo);
  }
  const victory=await state();assert.equal(victory.battle.outcome,'won');assert.equal(victory.ending,true);
  assert.equal(victory.battle.bossHp,0);assert.equal(victory.endingStats.bestCombo,bestCombo);
  assert.ok(victory.battle.turn>0&&bestCombo>0);
  const turns=victory.turn;await page.mouse.click(45,458);assert.equal((await state()).turn,turns);assert.equal((await state()).dragging,false);
  await mkdir('test-results',{recursive:true});await page.screenshot({path:'test-results/ending-victory.png'});
  await page.getByRole('button',{name:'再戰同一局'}).focus();await page.keyboard.press('Enter');
  const reset=await state();assert.equal(reset.seed,initial.seed);assert.deepEqual(reset.cells,initial.cells);
  assert.equal(reset.ending,false);assert.deepEqual(reset.endingStats,{bestCombo:0,healing:0});assert.equal(reset.battle.playerHp,238560);
  // Lose through real zero-match turns, allowing each enemy action to finish.
  for(let i=0;i<14&&(await state()).battle.outcome==='playing';i++) {
    await page.mouse.move(45,458);await page.mouse.down();await page.mouse.move(105,458);await page.mouse.move(45,458);await page.mouse.up();
    await page.waitForFunction(()=>!document.querySelector('canvas').__boardSnapshot().locked,{},{timeout:15000});
  }
  const defeat=await state();assert.equal(defeat.battle.outcome,'lost');assert.equal(defeat.ending,true);
  assert.equal(defeat.endingStats.bestCombo,0);assert.equal(defeat.battle.playerHp,0);
  await page.screenshot({path:'test-results/ending-defeat.png'});
  for(const viewport of [{width:780,height:393},{width:360,height:740}]) {
    await page.setViewportSize(viewport);await page.waitForTimeout(100);
    for(const name of ['再戰同一局','換個盤面再戰','返回首頁']) {
      const r=await page.getByRole('button',{name}).boundingBox();assert.ok(r&&r.x>=0&&r.y>=0&&r.x+r.width<=viewport.width+1&&r.y+r.height<=viewport.height+1);
    }
  }
  await page.getByRole('button',{name:'換個盤面再戰'}).click();
  const fresh=await state();assert.equal(fresh.seed,initial.seed+1);assert.notDeepEqual(fresh.cells,initial.cells);
  assert.equal(fresh.ending,false);assert.equal(fresh.battle.turn,0);assert.equal(fresh.obstacles,0);assert.equal(fresh.moveDuration,5000);
  assert.equal(await page.getByRole('button',{name:'再戰同一局'}).isVisible(),false);
  assert.deepEqual(errors,[]);
  console.log('PASS real-play victory/defeat endings, actual stats, terminal input lock, keyboard same-seed retry, new-board reset, orientation fit');
}finally{await browser?.close();server.kill();}
