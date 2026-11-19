import assert from 'node:assert/strict';import {chromium} from 'playwright';import {spawn} from 'node:child_process';import {mkdir,writeFile} from 'node:fs/promises';
const base='http://127.0.0.1:5247',server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5247','--strictPort'],{stdio:'pipe'});let browser;
try{
 for(let i=0;i<100;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium',args:['--autoplay-policy=no-user-gesture-required']});const page=await browser.newPage({viewport:{width:393,height:740},hasTouch:true}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.addInitScript(()=>{
  localStorage.setItem('political-storm.audio-preferences',JSON.stringify({musicVolume:1,effectsVolume:1,musicMuted:false}));localStorage.setItem('political-storm.sound-muted','false');window.loops=[];
  const Native=window.AudioContext;window.AudioContext=new Proxy(Native,{construct(t,a){const ctx=Reflect.construct(t,a),make=ctx.createBufferSource.bind(ctx);ctx.createBufferSource=()=>{const source=make(),entry={source,ctx,started:0,stopped:0,bus:null},start=source.start.bind(source),stop=source.stop.bind(source),connect=source.connect.bind(source);source.start=(...args)=>{entry.started++;return start(...args);};source.stop=(...args)=>{entry.stopped++;return stop(...args);};source.connect=node=>{entry.bus=node;return connect(node);};window.loops.push(entry);return source;};return ctx;}});
 });
 await page.goto(base+(process.argv.includes('--wen')?'/?stage=wen':'/?stage=xu'));await page.waitForLoadState('networkidle');await page.waitForFunction(()=>window.loops.some(e=>e.started&&e.source.loop));
 const original=await page.evaluate(()=>{window.music=window.loops.find(e=>e.started&&e.source.loop);return {gain:window.music.bus.gain.value,duration:window.music.source.buffer.duration};});
 for(let turn=0;turn<3;turn++){
  const move=await page.evaluate(async()=>{const {findOneMatchingMove}=await import('/src/core/board/index.ts');return findOneMatchingMove({cells:document.querySelector('canvas[data-battle]').__boardSnapshot().cells});});assert.ok(move);
  const b=await page.locator('canvas[data-battle]').boundingBox(),s=b.width/390;await page.mouse.move(b.x+(15+move.a.col*60+30)*s,b.y+(428+move.a.row*60+30)*s);await page.mouse.down();await page.mouse.move(b.x+(15+move.b.col*60+30)*s,b.y+(428+move.b.row*60+30)*s,{steps:8});await page.mouse.up();
  await page.waitForFunction(t=>{const s=document.querySelector('canvas[data-battle]').__boardSnapshot();return s.battle.turn>t&&!s.locked;},turn);
  const check=await page.evaluate(()=>({same:window.loops.filter(e=>e.started&&!e.stopped).length,starts:window.music.started,stops:window.music.stopped,gain:window.music.bus.gain.value,played:document.querySelector('canvas[data-battle]').__boardSnapshot().audio.played}));assert.equal(check.same,1);assert.equal(check.starts,1);assert.equal(check.stops,0);assert.equal(check.gain,original.gain);assert.ok(check.played>0);
 }
 const busy=await page.evaluate(()=>{const ctx=window.music.ctx,start=ctx.currentTime,until=performance.now()+850;while(performance.now()<until){}return {advance:ctx.currentTime-start,stops:window.music.stopped,loop:window.music.source.loop};});assert.ok(busy.advance>.6);assert.equal(busy.stops,0);assert.equal(busy.loop,true);assert.deepEqual(errors,[]);
 await mkdir('test-results/music-continuity',{recursive:true});await writeFile('test-results/music-continuity/observed.json',JSON.stringify({original,busy,errors},null,2));console.log('PASS 3 actual matching turns: music source never restarted/stopped/ducked, audio clock advances during 850ms busy main thread');
}finally{await browser?.close();server.kill();}
