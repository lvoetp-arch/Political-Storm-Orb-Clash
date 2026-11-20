import assert from 'node:assert/strict';
import {chromium} from 'playwright';import {spawn} from 'node:child_process';import {mkdir} from 'node:fs/promises';
import {dismissHomeNotice} from './team-flow-helper.mjs';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5236','--strictPort'],{stdio:'pipe'});let browser;
try{
 let ready=false;for(let i=0;i<100;i++){try{if((await fetch('http://127.0.0.1:5236')).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert.ok(ready);
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:process.platform==='linux'?{executablePath:'/usr/bin/chromium'}:{})});
 const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:5236');await dismissHomeNotice(page);await page.getByText('聲音設定',{exact:true}).click();
 await page.getByRole('slider',{name:'背景音樂音量'}).fill('.2');await page.getByRole('slider',{name:'戰鬥音效音量'}).fill('.6');
 await page.getByLabel('背景音樂靜音').check();await page.reload();await page.getByText('聲音設定',{exact:true}).click();
 assert.equal(await page.getByRole('slider',{name:'背景音樂音量'}).inputValue(),'0.2');assert.equal(await page.getByLabel('背景音樂靜音').isChecked(),true);
 await page.getByLabel('背景音樂靜音').uncheck();
 await mkdir('test-results/audio-settings',{recursive:true});await page.screenshot({path:'test-results/audio-settings/settings.png',fullPage:true});
 await page.goto('http://127.0.0.1:5236/?stage=xu');await page.waitForLoadState('networkidle');
 const snapshot=()=>page.locator('canvas').evaluate(c=>c.__boardSnapshot().audio);assert.ok(['running','suspended'].includes((await snapshot()).state));
 await page.mouse.click(10,100);
 const proof=await page.evaluate(async()=>{
  const {synthesizeHeroStep,HERO_TRACK}=await import('/src/audio/heroMusic.ts');const {AUDIO_MIX}=await import('/src/audio/mix.ts');
  const offlineHero=new OfflineAudioContext(1,25*24000,24000),heroGain=offlineHero.createGain();heroGain.gain.value=AUDIO_MIX.music;heroGain.connect(offlineHero.destination);for(let i=0;i<HERO_TRACK.steps;i++)synthesizeHeroStep(offlineHero,heroGain,i,i*60/HERO_TRACK.bpm/2);const heroPCM=(await offlineHero.startRendering()).getChannelData(0);let heroPeak=0,heroEnergy=0;for(const n of heroPCM){if(!Number.isFinite(n))throw Error('Non-finite hero music');heroPeak=Math.max(heroPeak,Math.abs(n));heroEnergy+=n*n;}
  const {BattleAudio,synthesizeCue}=await import('/src/audio/battleAudio.ts');const {MUSIC_TRACKS,nextMusicTrack,MusicPlayer}=await import('/src/audio/music.ts');
  const ids=Array.from({length:6},()=>nextMusicTrack());if(ids.some((id,i)=>i&&id===ids[i-1]))throw Error('Repeated track');
  const ctx=new AudioContext(),g=ctx.createGain();g.connect(ctx.destination);const music=new MusicPlayer(ctx,g,0);await ctx.resume();music.start();music.stop();await ctx.close();
  const rendered=[];for(const cue of ['won','lost','match','normal-impact']){const offline=new OfflineAudioContext(1,48000,48000);synthesizeCue(offline,offline.destination,cue);const b=await offline.startRendering();const samples=b.getChannelData(0);rendered.push(Math.max(...samples.map(Math.abs)));}
  const Native=window.AudioContext;let attempts=0;window.AudioContext=new Proxy(Native,{construct(target,args){if(attempts++===0)throw Error('simulated device interruption');return Reflect.construct(target,args);}});const retry=new BattleAudio();retry.unlock();if(!retry.snapshot().supported)throw Error('Transient failure disabled audio permanently');retry.unlock();await new Promise(r=>setTimeout(r,80));if(retry.snapshot().state!=='running')throw Error('Audio failed to recover on next gesture');retry.dispose();window.AudioContext=Native;
  const a=new BattleAudio();a.unlock();await new Promise(r=>setTimeout(r,80));const first=a.snapshot();a.setPaused(true);a.setPaused(false);a.newEncounter();const second=a.snapshot();a.dispose();return {heroPeak,heroEnergy,ids,tracks:MUSIC_TRACKS.length,first,second,rendered};
 });
 assert.ok(proof.heroPeak>.05&&proof.heroPeak<1);assert.ok(proof.heroEnergy>1);assert.equal(proof.tracks,3);assert.notEqual(proof.first.musicTrack,proof.second.musicTrack);assert.ok(proof.rendered.every(p=>p>0&&p<1));assert.deepEqual(errors,[]);
 console.log('Independent stored volume/mute, autoplay-aware entry, full hero-loop PCM, 3 nonrepeating battle tracks and recovery passed');
}finally{await browser?.close();server.kill();}
