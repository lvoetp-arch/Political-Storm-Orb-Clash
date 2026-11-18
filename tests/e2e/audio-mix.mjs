import assert from 'node:assert/strict';
import {chromium} from 'playwright';import {spawn} from 'node:child_process';import {mkdir,writeFile} from 'node:fs/promises';
const base='http://127.0.0.1:5242',server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5242','--strictPort'],{stdio:'pipe'});let browser;
try{
 let ready=false;for(let i=0;i<100;i++){try{if((await fetch(base)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert.ok(ready);
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:process.platform==='linux'?{executablePath:'/usr/bin/chromium'}:{})});
 const page=await browser.newPage();await page.goto(base);
 const result=await page.evaluate(async()=>{
  const {AUDIO_MIX,duckMusic}=await import('/src/audio/mix.ts'),{synthesizeCue}=await import('/src/audio/battleAudio.ts');
  const render=async(cue,old=false)=>{const ctx=new OfflineAudioContext(1,48000,24000),g=ctx.createGain();g.gain.value=old ? .42 : AUDIO_MIX.effects;g.connect(ctx.destination);synthesizeCue(ctx,g,cue,0);return (await ctx.startRendering()).getChannelData(0);};
  const rms=(s,start,end)=>{let e=0;for(let i=start;i<end;i++)e+=s[i]*s[i];return Math.sqrt(e/(end-start));};
  const metrics=[];
  for(const cue of ['match','normal-impact','shock-impact','ocean-impact','heal','ultimate-windup']){const s=await render(cue),old=await render(cue,true);metrics.push({cue,peak:Math.max(...s.map(Math.abs)),rms:rms(s,0,24000),previousGainRms:rms(old,0,24000),edge:Math.max(...s.slice(1).map((n,i)=>Math.abs(n-s[i])))});}
  // Actual PCM proves ducking settles to the intended level and recovers, including overlapping cues.
  const ctx=new OfflineAudioContext(1,24000,24000),bus=ctx.createGain(),osc=ctx.createOscillator();bus.gain.value=AUDIO_MIX.music;osc.frequency.value=440;osc.connect(bus);bus.connect(ctx.destination);osc.start();duckMusic(ctx,bus,AUDIO_MIX.music,.45);duckMusic(ctx,bus,AUDIO_MIX.music,.65);osc.stop(.99);const s=(await ctx.startRendering()).getChannelData(0);
  return {mix:AUDIO_MIX,metrics,ducked:rms(s,2400,4800),recovered:rms(s,21600,22800)};
 });
 for(const m of result.metrics){assert.ok(m.peak>0&&m.peak<1,'full-scale cue remains below clipping');assert.ok(Math.abs(20*Math.log10(m.rms/m.previousGainRms)-10)<.001,'effects exactly +10 dB versus 0587721');assert.ok(m.edge/result.mix.effects<.1/.42,'gain-normalized transient continuity');}
 assert.ok(Math.abs(20*Math.log10(result.mix.music/.32)-15)<1e-10,'music exactly +15 dB versus 0587721');
 assert.ok(result.ducked<result.recovered*.4);assert.ok(result.ducked>result.recovered*.3);
 await mkdir('test-results/audio-mix',{recursive:true});await writeFile('test-results/audio-mix/metrics.json',JSON.stringify(result,null,2));
 console.log('PASS actual PCM: louder bounded effects, controlled transients, full-duration music duck and recovery with overlapping cues');
}finally{await browser?.close();server.kill();}
