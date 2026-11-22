import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const production=process.argv.includes('--production'),port=production?5213:5212,base=`http://127.0.0.1:${port}`;
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js',...(production?['preview']:[]),'--host','127.0.0.1','--port',String(port),'--strictPort'],{stdio:'pipe'});let browser;
try{
 for(let i=0;i<100;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true}),errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
 const evidence=`test-results/battle-touch-${production?'built':'dev'}`;await mkdir(evidence,{recursive:true});await page.goto(`${base}/?stage=xu`);
 if(production)await page.waitForLoadState('networkidle');else await page.waitForFunction(()=>document.querySelector('canvas')?.__boardSnapshot().partyPortraitsReady);
 const state=()=>page.locator('canvas').evaluate(c=>c.__boardSnapshot());
 const slot=page.locator('[data-player-skill=voice]');await page.waitForFunction(()=>document.querySelector('[data-player-skill=voice]')?.dataset.ready==='true');
 const measure=async()=>{
  const r=await page.locator('canvas').boundingBox(),buttons=await page.locator('[data-player-skill]').evaluateAll(nodes=>nodes.map(node=>{const r=node.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom};}));const scale=r.width/390;
  assert.ok(Math.abs(buttons[0].x-(r.x+8*scale))<1);assert.ok(Math.abs(buttons[2].right-(r.x+382*scale))<1);
  assert.ok(buttons[0].right<buttons[1].x&&buttons[1].right<buttons[2].x);assert.ok(buttons[0].bottom<r.y+402*scale);
 };
 await measure();assert.equal(await slot.evaluate(el=>getComputedStyle(el).animationName),'skill-border-pulse');
 const before=production?null:await state(),b=await slot.boundingBox();await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.waitForTimeout(650);
 const tooltip=page.getByRole('tooltip');await tooltip.waitFor();assert.match(await tooltip.innerText(),/議場風暴/);assert.equal(await page.locator('dialog[open]').count(),0);if(before){const s=await state();assert.equal(s.paused,false);assert.equal(s.battle.turn,before.battle.turn);assert.deepEqual(s.events,before.events);}
 await page.screenshot({path:`${evidence}/long-press.png`});await page.mouse.up();await tooltip.waitFor({state:'hidden'});if(before)assert.deepEqual((await state()).events,before.events);
 // Android/Chrome touch path: a second finger and the synthesized click must not cast.
 const cdp=await page.context().newCDPSession(page),touch={x:b.x+b.width/2,y:b.y+b.height/2,id:7};
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[touch]});await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[touch,{x:touch.x+150,y:touch.y,id:8}]});await page.waitForTimeout(650);await tooltip.waitFor();await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await tooltip.waitFor({state:'hidden'});await page.waitForTimeout(150);assert.equal(await slot.getAttribute('data-ready'),'true');
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[touch]});await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await page.waitForTimeout(500);assert.equal(await slot.getAttribute('data-ready'),'true');
 // Cancel an ordinary press by moving away: no cast and no drag leaks into the board.
 await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width+30,b.y+20);await page.mouse.up();if(before)assert.deepEqual((await state()).events,before.events);
 await slot.click();await page.waitForFunction(()=>document.querySelector('[data-player-skill=voice]').dataset.ready==='false');if(before){assert.equal((await state()).events.filter(e=>e.category==='player-skill').length,1);assert.equal((await state()).battle.turn,0);}
 assert.notEqual(await slot.evaluate(el=>getComputedStyle(el).animationName),'skill-border-pulse');await slot.click();if(before)assert.equal((await state()).events.filter(e=>e.category==='player-skill').length,1);
 // Pausing shows continue and menu buttons. Touching a skill or the board neither resumes nor acts.
 const canvas=await page.locator('canvas').boundingBox();const x=logical=>canvas.x+logical*canvas.width/390,y=logical=>canvas.y+logical*canvas.height/844;
 const resume=page.getByRole('button',{name:'繼續遊戲',exact:true}),back=page.getByRole('button',{name:'回到選單',exact:true});
 await page.mouse.click(x(360),y(20));await resume.waitFor();await back.waitFor();const paused=production?null:await state();await page.screenshot({path:`${evidence}/paused.png`});
 const other=await page.locator('[data-player-skill=procedure]').boundingBox();await page.mouse.click(other.x+other.width/2,other.y+other.height/2);
 await page.mouse.move(x(45),y(458));await page.mouse.down();await page.mouse.move(x(105),y(458));await page.mouse.up();
 if(paused){const s=await state();assert.equal(s.paused,true);assert.deepEqual(s.events,paused.events);assert.deepEqual(s.party,paused.party);assert.equal(s.dragging,false);assert.equal(s.battle.turn,0);}
 await resume.click();await resume.waitFor({state:'hidden'});await back.waitFor({state:'hidden'});if(paused){const s=await state();assert.equal(s.paused,false);assert.deepEqual(s.events,paused.events);assert.equal(s.dragging,false);}
 // A normal keyboard activation still casts once; F1 inspects without a modal.
 const otherButton=page.locator('[data-player-skill=procedure]');await otherButton.focus();await page.keyboard.press('F1');await tooltip.waitFor();await page.keyboard.press('Escape');await tooltip.waitFor({state:'hidden'});await page.keyboard.press('Enter');if(before)assert.equal((await state()).events.filter(e=>e.category==='player-skill').length,2);
 for(const viewport of [{width:360,height:640},{width:844,height:390},{width:1440,height:900},{width:390,height:844}]){await page.setViewportSize(viewport);if(viewport.width>viewport.height&&Math.min(viewport.width,viewport.height)<=600){await page.locator('.portrait-orientation').waitFor({state:'visible'});continue;}await page.locator('.portrait-orientation').waitFor({state:'hidden'});if(await page.getByRole('button',{name:'繼續遊戲',exact:true}).isVisible())await page.getByRole('button',{name:'繼續遊戲',exact:true}).click();await measure();const r=await slot.boundingBox();await page.mouse.move(r.x+r.width/2,r.y+r.height/2);await page.mouse.down();await page.waitForTimeout(600);await tooltip.waitFor();const t=await tooltip.boundingBox();assert.ok(t.x>=0&&t.y>=0&&t.x+t.width<=viewport.width+1&&t.y+t.height<=viewport.height+1);await page.mouse.up();}
 await page.screenshot({path:`${evidence}/aligned-party.png`});
 await page.setViewportSize({width:390,height:844});const box=await page.locator('canvas').boundingBox();await page.mouse.click(box.x+360*box.width/390,box.y+20*box.height/844);await page.getByRole('button',{name:'回到選單',exact:true}).click();await page.locator('#game[data-screen=select]').waitFor();assert.equal(await page.locator('canvas[data-battle]').count(),0);
 const reduced=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});await reduced.goto(`${base}/?stage=xu`);await reduced.waitForFunction(()=>document.querySelector('[data-player-skill=voice]')?.dataset.ready==='true');assert.equal(await reduced.locator('[data-player-skill=voice]').evaluate(el=>getComputedStyle(el).animationName),'none');await reduced.close();
 assert.deepEqual(errors,[]);console.log(`PASS ${production?'built':'dev'} battle touch: full-width party, ready glow/reduced motion, short cast/long inspect/cancel, nonmodal tooltip, pause buttons resume or return without cast/drag, keyboard and responsive fit`);
}finally{await browser?.close();server.kill();}
