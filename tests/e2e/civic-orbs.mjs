import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { CIVIC_KINDS, CIVIC_DESIGNS, civicSvg } from '../../src/orbs/civicDesign.ts';
const evidence=process.env.CIVIC_EVIDENCE_DIR||'docs/acceptance/civic-v2';
const hash=b=>createHash('sha256').update(b).digest('hex');
const manifest=JSON.parse(await readFile('public/assets/orbs/civic-v2/manifest.json'));
assert.equal(manifest.assets.length,6);
assert.equal(new Set(CIVIC_KINDS.map(k=>CIVIC_DESIGNS[k].outline)).size,6);
for(const a of manifest.assets){assert.equal(await readFile(a.path,'utf8'),civicSvg(a.kind)+'\n');assert.equal(hash(await readFile(a.path)),a.sha256);assert.equal(hash(await readFile(a.png)),a.png_sha256);}
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5177','--strictPort'],{stdio:'ignore'});
let browser;
try{
 for(let i=0;i<100;i++){try{if((await fetch('http://127.0.0.1:5177')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
 await mkdir(evidence,{recursive:true});
 for(const fallback of [false,true]){
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});const errors=[];const requested=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>requested.push(r.url()));
  if(fallback)await page.route('**/assets/orbs/civic-v2/*.svg*',r=>r.abort());
  await page.goto('http://127.0.0.1:5177/?battle=1');await page.waitForFunction(()=>document.querySelector('canvas')?.__boardSnapshot?.().artReady);await page.waitForTimeout(500);
  await page.screenshot({path:`${evidence}/${fallback?'fallback':'runtime'}-390.png`});
  const state=()=>page.locator('canvas').evaluate(c=>c.__boardSnapshot());const initial=await state();
  await page.mouse.move(45,458);await page.mouse.down();await page.mouse.move(345,458);assert.equal((await state()).cells[0][5],initial.cells[0][0]);await page.mouse.move(45,458);assert.deepEqual((await state()).cells,initial.cells);await page.mouse.up();
  assert.equal(requested.some(u=>u.includes('/draft/scenes/hall.png')),false);assert.equal(new Set(requested.filter(u=>u.includes('/assets/orbs/civic-v2/'))).size,6);assert.deepEqual(errors,[]);
  await page.close();
 }
 const page=await browser.newPage();await page.goto('http://127.0.0.1:5177/showcase/index.html');await page.locator('img').evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));if(imgs.length!==5)throw Error('five showcases required');});
 for(const a of manifest.assets)for(const ext of ['svg','png']){
  const result=await page.evaluate(async url=>{const i=new Image();i.src=url;await i.decode();const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.drawImage(i,0,0);return [i.naturalWidth,i.naturalHeight,x.getImageData(0,0,1,1).data[3],x.getImageData(256,256,1,1).data[3]];},`/assets/orbs/civic-v2/${CIVIC_DESIGNS[a.kind].file}.${ext}`);assert.deepEqual(result,[512,512,0,255]);
 }
 const similarity=await page.evaluate(async()=>{
  const {drawCivicVector}=await import('/src/orbs/drawOrb.ts');
  const {CIVIC_DESIGNS}=await import('/src/orbs/civicDesign.ts');
  const scores=[];
  for(const kind of Object.keys(CIVIC_DESIGNS)){
   const a=document.createElement('canvas'),b=document.createElement('canvas');a.width=a.height=b.width=b.height=512;
   const i=new Image();i.src='/assets/orbs/civic-v2/'+CIVIC_DESIGNS[kind].file+'.svg';await i.decode();a.getContext('2d').drawImage(i,0,0);drawCivicVector(b.getContext('2d'),kind,256,256,256);
   const x=a.getContext('2d').getImageData(0,0,512,512).data,y=b.getContext('2d').getImageData(0,0,512,512).data;let union=0,intersection=0;
   for(let p=3;p<x.length;p+=4){if(x[p]>100||y[p]>100)union++;if(x[p]>100&&y[p]>100)intersection++;}scores.push(intersection/union);
  }return scores;
 });
 assert.ok(similarity.every(s=>s>.98),'fallback and SVG silhouette agreement >98%');
 await page.setViewportSize({width:1500,height:1000});await page.goto('http://127.0.0.1:5177/showcase/index.html');await page.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));await page.screenshot({path:`${evidence}/showcase-five.png`,fullPage:true});
 await page.setViewportSize({width:1000,height:1000});await page.goto('http://127.0.0.1:5177/assets/orbs/civic-v2/review.html');await page.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));await page.screenshot({path:`${evidence}/six-designs.png`,fullPage:true});
 console.log('PASS: six canonical assets + hashes, SVG/PNG transparency, independent requests, forced vector fallback, drag/reversal in both modes, five showcases');
}finally{await browser?.close();server.kill();}
