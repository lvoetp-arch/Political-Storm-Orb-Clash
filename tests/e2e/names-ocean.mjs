import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5186','--strictPort'],{stdio:'ignore'});let browser;
try{
 for(let i=0;i<100;i++){try{if((await fetch('http://127.0.0.1:5186')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.addInitScript(()=>{window.__labels=new Set();const original=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(label,...args){window.__labels.add(label);return original.call(this,label,...args);};});
 await mkdir('docs/acceptance/names-ocean-v2',{recursive:true});
 for(const [stage,name] of [['xu','小心心'],['chiang','小灣灣'],['shen','小洋洋']]){
  await page.goto('http://127.0.0.1:5186/?stage='+stage);await page.waitForFunction(()=>document.querySelector('canvas')?.__boardSnapshot().artReady);
  assert.match(await page.locator('canvas').getAttribute('aria-label'),new RegExp(name));
  await page.waitForFunction(name=>window.__labels.has(name),name);
  const labels=await page.evaluate(()=>[...window.__labels]);assert.equal(labels.some(s=>/許小心|講灣灣|沉波羊/.test(s)),false);
  assert.deepEqual(await page.getByRole('combobox',{name:'選擇關卡'}).locator('option').allTextContents(),['小心心','小灣灣','小洋洋']);
  await page.screenshot({path:`docs/acceptance/names-ocean-v2/${stage}-name.png`});
 }
 // Render fixed effect checkpoints on a frozen real game frame; no gameplay state mutation.
 const report=await page.evaluate(async()=>{
  const {paintShenSkill}=await import('/src/ui/shenPresentation.ts');
  const image=new Image();image.src='/draft/shen-boyang/civic-ocean-v2.png';await image.decode();
  const source=document.querySelector('canvas');const frozen=document.createElement('canvas');frozen.width=390;frozen.height=844;frozen.getContext('2d').drawImage(source,0,0,390,844);
  const before=JSON.stringify(source.__boardSnapshot());const base=frozen.getContext('2d').getImageData(0,305,390,539).data;
  const rows=[['人浪匯聚','windup',.28,false,true],['城市巨浪成形','windup',.88,false,true],['浪頭衝擊','impact',.36,false,true],['浪花退去','impact',.85,false,true],['減少動態效果','impact',.6,true,true],['素材失敗備援','impact',.35,false,false]];
  const root=document.createElement('main');root.style='display:grid;grid-template-columns:repeat(3,260px);gap:14px;padding:14px;background:#140d21;color:#fff0ce;font:16px sans-serif;position:absolute;z-index:99;left:0;top:0;';document.body.append(root);
  const fingerprints=[];
  for(const [label,phase,p,reduced,withArt] of rows){
   const card=document.createElement('section'),title=document.createElement('p');title.textContent=label;card.append(title);
   const c=document.createElement('canvas');c.width=390;c.height=844;c.style='width:260px;height:auto';const ctx=c.getContext('2d');ctx.drawImage(frozen,0,0);paintShenSkill(ctx,'ocean',p,reduced,phase,withArt?image:undefined);
   const lower=ctx.getImageData(0,305,390,539).data;for(let i=0;i<base.length;i++)if(base[i]!==lower[i])throw Error('Effect covered HP/board region');
   const bytes=ctx.getImageData(0,65,390,239).data;let n=0;for(let i=0;i<bytes.length;i+=17)n=(n+bytes[i]*i)%2147483647;fingerprints.push(n);
   card.append(c);root.append(card);
  }
  if(before!==JSON.stringify(source.__boardSnapshot()))throw Error('VFX mutated gameplay');
  source.style.visibility='hidden';return {fingerprints,width:image.naturalWidth,height:image.naturalHeight};
 });
 assert.equal(new Set(report.fingerprints).size,6);assert.ok(report.width>1000&&report.height>500);
 await page.setViewportSize({width:850,height:1280});await page.locator('main').screenshot({path:'docs/acceptance/names-ocean-v2/ocean-sequence.png'});
 assert.deepEqual(errors,[]);console.log('PASS: three centralized names in live canvas/selector/a11y; six VFX checkpoints, reduced motion/fallback; HP/board pixels and gameplay state unchanged');
}finally{await browser?.close();server.kill();}
