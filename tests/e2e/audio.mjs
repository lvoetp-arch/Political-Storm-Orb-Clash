import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5180','--strictPort'],{stdio:'pipe'});
let output='';server.stdout.on('data',d=>output+=d);server.stderr.on('data',d=>output+=d);
let browser;
try {
  let ready=false;
  for(let i=0;i<100;i++) {
    if(server.exitCode!==null)throw Error(output);
    try {if((await fetch('http://127.0.0.1:5180')).ok){ready=true;break;}}catch{}
    await new Promise(r=>setTimeout(r,100));
  }
  assert.ok(ready);
  browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const open=async()=>{await page.goto('http://127.0.0.1:5180/?battle=1');await page.waitForFunction(()=>document.querySelector('canvas')?.__boardSnapshot().artReady);};
  const state=()=>page.locator('canvas').evaluate(c=>c.__boardSnapshot());
  await open();
  assert.ok(['running','suspended'].includes((await state()).audio.state),'entry attempts music subject to browser autoplay policy');assert.equal((await state()).audio.played,0);
  // Render real PCM. Reject silence, clipping, unbounded duration and identical skill timbres.
  const renders=await page.evaluate(async()=>{
    const {synthesizeCue}=await import('/src/audio/battleAudio.ts');
    const cues=['defense-windup','defense-impact','shock-windup','shock-impact','ultimate-windup','ultimate-impact','match','player-hit','heal','won','lost','normal-windup','normal-impact','heal-windup','heal-impact','convert-windup','convert-impact','charge-windup','charge-impact','alarm-windup','alarm-impact'];
    const results=[];
    for(const cue of cues) {
      const ctx=new OfflineAudioContext(1,48000,24000);const gain=ctx.createGain();gain.gain.value=.18;gain.connect(ctx.destination);
      synthesizeCue(ctx,gain,cue,0);const buffer=await ctx.startRendering();const samples=buffer.getChannelData(0);
      let peak=0,energy=0,tail=0,crossings=0;
      for(let i=0;i<samples.length;i++) {const n=samples[i];if(!Number.isFinite(n))throw Error('non-finite PCM');peak=Math.max(peak,Math.abs(n));energy+=n*n;if(i>36000)tail+=n*n;if(i&&samples[i-1]*n<0)crossings++;}
      results.push({cue,peak,energy,tail,crossings});
    }
    return results;
  });
  for(const r of renders){assert.ok(r.peak>.005&&r.peak<.25,`${r.cue}: audible, bounded peak`);assert.ok(r.energy>0);assert.equal(r.tail,0,'cue ends within 1.5s');}
  assert.notEqual(renders.find(r=>r.cue==='defense-windup').crossings,renders.find(r=>r.cue==='ultimate-windup').crossings);
  console.log('PASS all 21 cues render finite, non-silent, bounded PCM with quiet tails; distinct skill pitches');
  // Keyboard-accessible mute persists, stops active voices, and never queues missed cues.
  let button=page.getByRole('button',{name:'關閉音效'});
  await button.focus();await page.keyboard.press('Space');assert.equal((await state()).audio.muted,true);
  await open();assert.equal((await state()).audio.muted,true);assert.equal((await state()).audio.voices,0,'saved effects mute does not silence separate music channel');
  button=page.getByRole('button',{name:'開啟音效'});assert.equal(await button.getAttribute('aria-pressed'),'true');
  await button.click();await page.waitForFunction(()=>document.querySelector('canvas').__boardSnapshot().audio.state==='running');
  const missTurn=async()=>{await page.mouse.move(45,458);await page.mouse.down();await page.mouse.move(105,458);await page.mouse.move(45,458);await page.mouse.up();};
  await missTurn();await page.waitForFunction(()=>document.querySelector('canvas').__boardSnapshot().audio.lastCue==='normal-windup');
  await page.mouse.click(360,20);const paused=(await state()).audio;
  assert.equal(paused.voices,0);assert.equal(paused.paused,true);
  await page.waitForTimeout(700);assert.equal((await state()).audio.played,paused.played);
  await page.mouse.click(360,20);await page.waitForFunction(()=>!document.querySelector('canvas').__boardSnapshot().locked);
  assert.equal((await state()).audio.played,paused.played+1,'resume plays impact once, never replays windup');
  await missTurn();await page.waitForFunction(()=>document.querySelector('canvas').__boardSnapshot().combatPhase==='windup');
  await page.getByRole('button',{name:'關閉音效'}).click();const muted=(await state()).audio;
  assert.equal(muted.voices,0);await page.waitForFunction(()=>!document.querySelector('canvas').__boardSnapshot().locked);
  assert.equal((await state()).audio.played,muted.played);assert.equal((await state()).battle.playerHp,190560);
  await page.getByRole('button',{name:'開啟音效'}).click();assert.equal((await state()).audio.played,muted.played,'unmute does not replay missed cues');
  await page.setViewportSize({width:360,height:740});
  const bounds=await page.getByRole('button',{name:'關閉音效'}).boundingBox();assert.ok(bounds&&bounds.x>=0&&bounds.x+bounds.width<=360);
  // Missing audio and blocked storage must degrade to a playable silent game.
  const fallback=await browser.newPage({viewport:{width:390,height:844}});
  fallback.on('pageerror',e=>errors.push(String(e)));
  await fallback.addInitScript(()=>{
    Object.defineProperty(window,'AudioContext',{value:undefined,configurable:true});
    Storage.prototype.getItem=()=>{throw new Error('storage disabled');};
    Storage.prototype.setItem=()=>{throw new Error('storage disabled');};
  });
  await fallback.goto('http://127.0.0.1:5180/?battle=1');
  await fallback.waitForFunction(()=>document.querySelector('canvas')?.__boardSnapshot().artReady);
  await fallback.getByRole('button',{name:'關閉音效'}).click();
  await fallback.getByRole('button',{name:'開啟音效'}).click();
  await fallback.mouse.move(45,458);await fallback.mouse.down();await fallback.mouse.move(105,458);await fallback.mouse.move(45,458);await fallback.mouse.up();
  await fallback.waitForFunction(()=>{const s=document.querySelector('canvas').__boardSnapshot();return s.turn===1&&!s.locked;});
  const silent=await fallback.locator('canvas').evaluate(c=>c.__boardSnapshot());
  assert.equal(silent.audio.supported,false);assert.equal(silent.battle.playerHp,214560);
  await fallback.close();
  assert.deepEqual(errors,[]);
  console.log('PASS missing Web Audio/blocked localStorage keeps combat playable');
  console.log('PASS gesture unlock, keyboard mute, saved preference, pause/mute cancel voices, no replay, gameplay unaffected, responsive button');
} finally {await browser?.close();server.kill();}
