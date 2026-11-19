import assert from 'node:assert/strict';import {chromium} from 'playwright';import {spawn} from 'node:child_process';import {mkdir} from 'node:fs/promises';
const base='http://127.0.0.1:5243',server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','5243','--strictPort'],{stdio:'pipe'});let browser;
try{
 for(let i=0;i<100;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium'});
 const page=await browser.newPage({viewport:{width:393,height:740},deviceScaleFactor:2.75,isMobile:true,hasTouch:true}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.addInitScript(()=>{localStorage.setItem('political-storm.sound-muted','false');localStorage.setItem('political-storm.audio-preferences',JSON.stringify({musicVolume:1,effectsVolume:1,musicMuted:false}));window.audioContexts=[];window.audioNodes=0;const Native=window.AudioContext;window.AudioContext=new Proxy(Native,{construct(target,args){const ctx=Reflect.construct(target,args);window.audioContexts.push(ctx);const make=ctx.createOscillator.bind(ctx);ctx.createOscillator=()=>{window.audioNodes++;return make();};return ctx;}});window.surfaces=new Set();const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(...args){if(args[0]==='2d')window.surfaces.add(this);return original.apply(this,args);};});
 await page.goto(base+(process.argv.includes('--wen')?'/?stage=wen':'/?stage=chiang'));await page.waitForLoadState('networkidle');await page.waitForTimeout(600);
 const inspect=()=>page.locator('canvas[data-battle]').evaluate(c=>{const p=c.getContext('2d'),r=c.getBoundingClientRect();return {scale:p.getTransform().a,expected:c.width/390,box:[r.x,r.y,r.width,r.height]};});
 const before=await inspect();assert.ok(before.scale>1);
 // Reproduces backing-store reset without a CSS resize: Chrome loses the 2D transform.
 await page.locator('canvas[data-battle]').evaluate(c=>{c.width=c.width;});await page.waitForTimeout(120);
 const reset=await inspect();assert.ok(Math.abs(reset.scale-reset.expected)<.001,'backing-store reset must not shrink logical drawing');
 await page.locator('canvas[data-battle]').evaluate(c=>{c.dispatchEvent(new Event('contextlost',{cancelable:true}));for(const surface of window.surfaces)surface.width=surface.width;c.dispatchEvent(new Event('contextrestored'));});await page.waitForTimeout(700);
 const after=await inspect();assert.ok(Math.abs(after.scale-after.expected)<.001);assert.deepEqual(after.box,before.box);
 await page.mouse.click(after.box[0]+after.box[2]/2,after.box[1]+after.box[3]/2);await page.waitForTimeout(250);
 const texture=await page.locator('canvas[data-battle]').evaluate(c=>{const p=c.getContext('2d'),s=c.width/390,d=p.getImageData(12*s,332*s,110*s,36*s).data,colors=new Set();for(let i=0;i<d.length;i+=16)colors.add(`${d[i]>>4},${d[i+1]>>4},${d[i+2]>>4}`);return colors.size;});assert.ok(texture>50,'party portraits must rebuild after all cached surfaces reset');
 const box=await page.locator('canvas[data-battle]').boundingBox(),scale=box.width/390;for(let turn=0;turn<5;turn++){if(turn===2)await page.evaluate(async()=>{for(const ctx of window.audioContexts)if(ctx.state!=='closed')await ctx.close();});await page.mouse.move(box.x+39*scale,box.y+465*scale);await page.mouse.down();await page.mouse.move(box.x+102*scale,box.y+465*scale,{steps:8});await page.mouse.up();await page.waitForTimeout(3200);}
 const audio=await page.evaluate(()=>({nodes:window.audioNodes,states:window.audioContexts.map(c=>c.state)}));assert.ok(audio.nodes>0);assert.ok(audio.states.includes('running'),'actual full-volume game audio stays running');
 await page.setViewportSize({width:740,height:393});await page.setViewportSize({width:393,height:740});await page.waitForTimeout(300);assert.deepEqual(errors,[]);
 await mkdir('test-results/context-recovery',{recursive:true});await page.screenshot({path:'test-results/context-recovery/recovered.png'});console.log('PASS production: backing reset, cached surface loss, portrait rebuild, scale recovery, pause and orientation');
}finally{await browser?.close();server.kill();}
