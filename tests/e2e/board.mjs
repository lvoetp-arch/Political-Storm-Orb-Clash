import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5174', '--strictPort'], { stdio: ['ignore','pipe','pipe'] });
let output = '';
server.stdout.on('data', d => { output += d; });
server.stderr.on('data', d => { output += d; });
let browser;
try {
  let ready = false;
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw new Error(output);
    try { const r = await fetch('http://127.0.0.1:5174'); if (r.ok) { ready = true; break; } } catch {}
    await new Promise(r => setTimeout(r, 100));
  }
  assert.ok(ready, 'Vite startup');
  browser = await chromium.launch({ ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ? {executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH} : {}), headless:true });
  const page = await browser.newPage({ viewport:{width:390,height:844}, deviceScaleFactor:2, hasTouch:true });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  const open = async () => { await page.goto('http://127.0.0.1:5174/?battle=1'); await page.waitForFunction(() => document.querySelector('canvas')?.__boardSnapshot); await page.waitForFunction(() => document.querySelector('canvas').__boardSnapshot().artReady); await page.locator('#boot[hidden]').waitFor({state:'attached'}); };
  const state = () => page.locator('canvas').evaluate(c => c.__boardSnapshot());
  // Pause through the real pointer handler in the same browser task that observes
  // the short phase. Separate automation round trips can outlast a 500ms windup.
  const pauseAt = (phase, action = null) => page.waitForFunction(({phase,action})=>{
    const canvas=document.querySelector('canvas'),s=canvas.__boardSnapshot();
    if(s.combatPhase!==phase||(action&&s.combatAction!==action))return false;
    const r=canvas.getBoundingClientRect();
    canvas.dispatchEvent(new PointerEvent('pointerdown',{isPrimary:true,pointerId:77,clientX:r.left+r.width*360/390,clientY:r.top+r.height*20/844,bubbles:true}));
    return canvas.__boardSnapshot().paused;
  },{phase,action});
  await open();
  // Holding still never starts the timer, even beyond the five-second move limit.
  const initial = await state();
  await page.mouse.move(45,458); await page.mouse.down(); await page.waitForTimeout(5200);
  assert.equal((await state()).deadline, 0);
  assert.equal((await state()).dragging, true);
  await page.mouse.up();
  assert.equal((await state()).turn,0);
  assert.deepEqual((await state()).cells,initial.cells);
  console.log('PASS hold >5s and tap do not start timer or consume a turn');

  // One sparse pointer sample must preserve the complete row, then reverse it.
  await page.mouse.move(45,458); await page.mouse.down(); await page.mouse.move(345,458);
  const moved = await state();
  assert.equal(moved.cells[0][5],initial.cells[0][0]);
  assert.deepEqual(moved.cells[0].slice(0,5),initial.cells[0].slice(1));
  assert.ok(moved.deadline > 0);
  await page.mouse.move(45,458); assert.deepEqual((await state()).cells,initial.cells);
  await page.mouse.up();
  console.log('PASS fast horizontal drag and full reversal');

  // Real touch events, secondary pointer ignored, cancellation unlocks.
  await open();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:45,y:458,id:1}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:285,y:698,id:1}]});
  assert.deepEqual((await state()).cell,{col:4,row:4});
  const beforeSecond = await state();
  await page.locator('canvas').dispatchEvent('pointermove',{pointerId:999,isPrimary:false,clientX:105,clientY:518});
  assert.deepEqual((await state()).cells,beforeSecond.cells);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
  assert.equal((await state()).dragging,false);
  console.log('PASS diagonal touch, secondary-pointer isolation and cancellation');

  // Build a genuine match using an adjacent swap found from the live board.
  await open();
  const live = await state();
  const matched = board => board.some(row=>row.some((v,c)=>c<4 && v===row[c+1] && v===row[c+2])) || board.some((row,r)=>r<3 && row.some((v,c)=>v===board[r+1][c] && v===board[r+2][c]));
  let move;
  for(let r=0;r<5 && !move;r++) for(let c=0;c<6 && !move;c++) for(const [dc,dr] of [[1,0],[0,1],[1,1],[-1,1]]) {
    const nc=c+dc,nr=r+dr;if(nc<0||nc>=6||nr>=5)continue;
    const cells=live.cells.map(row=>row.slice());[cells[r][c],cells[nr][nc]]=[cells[nr][nc],cells[r][c]];
    if(matched(cells)) { move={c,r,nc,nr};break; }
  }
  assert.ok(move,'matching move exists');
  await page.mouse.move(45+move.c*60,458+move.r*60);await page.mouse.down();
  await page.mouse.move(45+move.nc*60,458+move.nr*60);
  assert.equal((await state()).locked,false,'no resolution during drag');
  assert.equal((await state()).turn,0);
  await page.mouse.up();
  assert.equal((await state()).locked,true);
  await page.mouse.click(105,518);assert.equal((await state()).dragging,false,'resolution input lock');
  await page.waitForFunction(()=>!document.querySelector('canvas').__boardSnapshot().locked,{},{timeout:15000});
  const settled=await state();assert.ok(settled.combo>=1);assert.ok(!matched(settled.cells));assert.ok(settled.cells.flat().every(Boolean));
  assert.ok(settled.battle.bossHp < 1250000 || settled.battle.playerHp < 238560);
  assert.equal(settled.expression,'idle');assert.equal(settled.battle.turn,1);
  console.log('PASS release → combo → gravity/refill → player/enemy combat → stable playable board');

  await open();
  await page.mouse.move(45,458);await page.mouse.down();await page.mouse.move(105,458);
  await page.waitForTimeout(5200);
  assert.equal((await state()).dragging,false);assert.equal((await state()).turn,1);
  await page.mouse.up();assert.equal((await state()).turn,1);
  console.log('PASS timeout resolves exactly once');

  await open();await page.goto('http://127.0.0.1:5174/?battle=1&debug=1');await page.waitForFunction(()=>document.querySelector('canvas')?.__boardSnapshot().artReady);await page.locator('#boot[hidden]').waitFor({state:'attached'});await page.mouse.click(360,20);assert.equal((await state()).paused,true);
  await page.mouse.click(45,458);assert.equal((await state()).dragging,false);
  if((await state()).paused) await page.mouse.click(360,20);
  assert.equal((await state()).paused,false);
  await mkdir('test-results',{recursive:true});
  await page.screenshot({path:'test-results/battle-mobile.png'});
  await page.mouse.click(280,20);await page.waitForTimeout(200);await page.screenshot({path:'test-results/battle-attack.png'});
  assert.equal((await state()).expression,'attack');
  await page.mouse.click(280,20);assert.equal((await state()).expression,'forceful');
  await page.screenshot({path:'test-results/battle-forceful.png'});
  await page.mouse.click(280,20);assert.equal((await state()).expression,'idle');
  const previewBoard=(await state()).cells;
  await page.mouse.click(200,780);assert.equal((await state()).previewing,true);
  // Observe the short animation phase before issuing several browser round trips.
  // Pause at that phase so software-rendered Chromium cannot skip the timing assertion.
  await page.waitForFunction(()=>document.querySelector('canvas').__boardSnapshot().expression==='attack');
  await page.mouse.click(360,20);const pausedExpression=(await state()).expression;
  assert.equal((await state()).paused,true);
  await page.locator('canvas').evaluate(c=>{
    const r=c.getBoundingClientRect();
    const fire=(type,x,y)=>c.dispatchEvent(new PointerEvent(type,{isPrimary:true,pointerId:88,bubbles:true,clientX:r.left+x,clientY:r.top+y}));
    fire('pointerdown',45,458);fire('pointermove',105,458);fire('pointerup',105,458);
  });
  assert.equal((await state()).paused,true);
  assert.deepEqual((await state()).cells,previewBoard,'paused skill preview cannot mutate board');
  await page.waitForTimeout(900);assert.equal((await state()).expression,pausedExpression,'paused preview freezes expression time');
  await page.mouse.click(360,20);
  await page.waitForFunction(()=>document.querySelector('canvas').__boardSnapshot().expression==='forceful');
  await page.waitForFunction(()=>!document.querySelector('canvas').__boardSnapshot().previewing);
  assert.equal((await state()).expression,'idle');assert.deepEqual((await state()).cells,previewBoard);
  console.log('PASS reviewed portraits, three-state cycle, skill preview timing/pause, board unchanged');
  await open();
  assert.equal((await state()).debug,false);
  await page.mouse.click(280,20);await page.mouse.click(200,780);
  assert.equal((await state()).previewing,false);assert.equal((await state()).expression,'idle');
  const beforeCombat=(await state()).cells;
  const missTurn=async()=>{
    await page.mouse.move(45,458);await page.mouse.down();await page.mouse.move(105,458);await page.mouse.move(45,458);await page.mouse.up();
  };
  await missTurn();
  await pauseAt('windup','normal');
  assert.equal((await state()).expression,'attack');
  const hpBeforePause=(await state()).battle.playerHp;
  await page.waitForTimeout(800);
  assert.equal((await state()).battle.playerHp,hpBeforePause);assert.equal((await state()).expression,'attack');
  await page.mouse.click(360,20);
  await page.waitForFunction(()=>!document.querySelector('canvas').__boardSnapshot().locked);
  assert.equal((await state()).battle.playerHp,214560);
  await missTurn();await page.waitForFunction(()=>!document.querySelector('canvas').__boardSnapshot().locked);
  await missTurn();
  await page.waitForFunction(()=>document.querySelector('canvas').__boardSnapshot().expression==='forceful');
  await page.screenshot({path:'test-results/battle-defense-windup.png'});
  await page.mouse.click(45,458);assert.equal((await state()).dragging,false);
  await page.waitForFunction(()=>!document.querySelector('canvas').__boardSnapshot().locked);
  assert.equal((await state()).battle.shield,true);assert.equal((await state()).battle.playerHp,190560);
  await page.screenshot({path:'test-results/battle-combat.png'});
  await missTurn();await page.waitForFunction(()=>!document.querySelector('canvas').__boardSnapshot().locked);
  assert.equal((await state()).battle.playerHp,154560);assert.equal((await state()).battle.shield,false);
  assert.deepEqual((await state()).cells,beforeCombat);
  // Skills resolve only at impact; their readable pre-warning is shown during player input.
  await page.screenshot({path:'test-results/battle-shock-warning.png'});
  await missTurn();
  await pauseAt('windup','shock');
  assert.equal((await state()).obstacles,0);assert.equal((await state()).expression,'forceful');
  assert.equal((await state()).audio.lastCue,'shock-windup');
  await page.screenshot({path:'test-results/battle-shock-windup.png'});
  await page.waitForTimeout(800);assert.equal((await state()).obstacles,0);
  await page.mouse.click(360,20);
  await page.waitForFunction(()=>document.querySelector('canvas').__boardSnapshot().combatPhase==='impact');
  assert.equal((await state()).obstacles,3);assert.equal((await state()).audio.lastCue,'shock-impact');
  await page.screenshot({path:'test-results/battle-shock-impact.png'});
  await page.waitForFunction(()=>!document.querySelector('canvas').__boardSnapshot().locked);
  assert.equal((await state()).obstacles,3);assert.equal((await state()).battle.playerHp,126560);
  await missTurn();await page.waitForFunction(()=>!document.querySelector('canvas').__boardSnapshot().locked);
  await missTurn();
  await pauseAt('windup','ultimate');
  assert.equal((await state()).audio.lastCue,'ultimate-windup');
  assert.equal((await state()).moveDuration,5000,'debuff begins at impact, not anticipation');
  await page.screenshot({path:'test-results/battle-recorder-windup.png'});
  await page.mouse.click(360,20);
  await page.waitForFunction(()=>!document.querySelector('canvas').__boardSnapshot().locked);
  assert.equal((await state()).moveDuration,3000);assert.equal((await state()).battle.shortMoveTurns,1);
  await page.screenshot({path:'test-results/battle-shortened.png'});
  const shortenedTurn=(await state()).turn;
  await page.mouse.move(45,458);await page.mouse.down();await page.waitForTimeout(3200);
  assert.equal((await state()).deadline,0);await page.mouse.up();
  assert.equal((await state()).turn,shortenedTurn);assert.equal((await state()).battle.shortMoveTurns,1);
  await page.mouse.move(45,458);await page.mouse.down();await page.mouse.move(105,458);
  const remaining=await page.evaluate(()=>document.querySelector('canvas').__boardSnapshot().deadline-performance.now());
  assert.ok(remaining>2500&&remaining<=3000);
  await page.mouse.move(45,458);await page.waitForTimeout(3200);
  assert.equal((await state()).dragging,false);assert.equal((await state()).turn,shortenedTurn+1);
  await page.mouse.up();await page.waitForFunction(()=>!document.querySelector('canvas').__boardSnapshot().locked);
  assert.equal((await state()).moveDuration,5000);assert.equal((await state()).battle.shortMoveTurns,0);
  console.log('PASS shock anticipation/pause/seeded obstacles, recorder VFX/debuff, held tap preserves debuff, three-second timeout and recovery');
  // Play through a loss; retry resets both combat state and board.
  for(let i=0;i<14 && (await state()).battle.outcome==='playing';i++) {
    await missTurn();await page.waitForFunction(()=>!document.querySelector('canvas').__boardSnapshot().locked);
  }
  assert.equal((await state()).battle.outcome,'lost');
  await page.mouse.click(45,458);assert.equal((await state()).dragging,false);
  await page.getByRole('button',{name:'再戰同一局'}).click();assert.equal((await state()).battle.playerHp,238560);
  assert.equal((await state()).battle.turn,0);assert.equal((await state()).battle.outcome,'playing');
  assert.equal((await state()).obstacles,0);assert.equal((await state()).moveDuration,5000);
  console.log('PASS automatic attack/skill expressions, pause, input lock, shield/boost, defeat/retry; manual previews opt-in');
  await page.setViewportSize({width:1440,height:900});await page.screenshot({path:'test-results/battle-desktop.png'});
  for (const viewport of [{width:360,height:740},{width:393,height:780}]) {
    await page.setViewportSize(viewport);
    const bounds = await page.locator('canvas').boundingBox();
    assert.ok(bounds && bounds.x >= -1 && bounds.y >= -1 && bounds.x + bounds.width <= viewport.width + 1 && bounds.y + bounds.height <= viewport.height + 1, 'complete canvas fits the available mobile viewport');
  }
  await page.screenshot({path:'test-results/battle-narrow.png'});
  // A 3x phone must not upscale a 2x backing store, and resizing must refresh cached art too.
  const dense = await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:3});
  dense.on('pageerror', e => errors.push(String(e)));
  await dense.goto('http://127.0.0.1:5174/?battle=1');
  await dense.waitForFunction(() => document.querySelector('canvas')?.__boardSnapshot().artReady);
  await dense.waitForFunction(() => document.querySelector('canvas').width === 1170);
  await dense.setViewportSize({width:360,height:740});
  await dense.waitForFunction(() => {
    const c = document.querySelector('canvas');
    const target = Math.round(Math.min(3,c.getBoundingClientRect().width / 390 * devicePixelRatio)*390);
    return Math.abs(c.width-target) <= 1;
  });
  await dense.screenshot({path:'test-results/battle-high-density.png'});
  await dense.close();
  console.log('PASS high-density backing resolution and resize');
  const comparison = await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
  comparison.on('pageerror', e => errors.push(String(e)));
  for (const [letter,look] of [['A','baseline'],['B','balanced'],['C','crisp']]) {
    await comparison.goto(`http://127.0.0.1:5174/?battle=1&look=${look}`);
    await comparison.waitForFunction(() => document.querySelector('canvas')?.__boardSnapshot().artReady);
    await comparison.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await comparison.screenshot({path:`test-results/look-${letter}.png`});
  }
  await comparison.close();
  console.log('PASS A/B/C comparison screenshots');
  assert.deepEqual(errors,[]);
  console.log('PASS pause/resume, mobile/desktop screenshots, no browser or HTTP errors');
} finally { await browser?.close(); server.kill(); }
