import {dismissHomeNotice,startTeam} from './team-flow-helper.mjs';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const production=process.argv.includes('--production'),port=production?5193:5192;
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js',...(production?['preview']:[]),'--host','127.0.0.1','--port',String(port),'--strictPort'],{stdio:'pipe'});
let output='';server.stdout.on('data',d=>output+=d);server.stderr.on('data',d=>output+=d);
let browser;
const base=`http://127.0.0.1:${port}`,names={xu:'小心心',chiang:'小灣灣',shen:'小洋洋',wen:'問世間',miao:'喵雅雅',cai:'辣台妹',han:'韓小魚'};
const errors=[];
const monitor=page=>{page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});};
const settled=async(page,stage)=>{
 try{await page.waitForFunction(id=>{
  const picker=document.querySelector('.opponent-picker'),track=document.querySelector('.opponent-carousel');
  return picker?.dataset.selected===id&&picker.dataset.moving==='false'&&Math.abs(track.scrollLeft/track.clientWidth-({xu:0,chiang:1,shen:2,wen:3,miao:4,cai:5,han:6})[id])<.005;
 },stage);}catch(error){
  console.error('Unsettled carousel',stage,await page.evaluate(()=>({url:location.href,picker:{...document.querySelector('.opponent-picker')?.dataset},left:document.querySelector('.opponent-carousel')?.scrollLeft,width:document.querySelector('.opponent-carousel')?.clientWidth})));
  throw error;
 }
};
const open=async(page,stage='xu')=>{
 await page.goto(`${base}/?screen=select&stage=${stage}&difficulty=hard`);
 await page.waitForFunction(()=>document.querySelectorAll('.carousel-portrait[data-ready=true]').length===7);
 await settled(page,stage);
};
try{
 let ready=false;for(let i=0;i<100;i++){
  if(server.exitCode!==null)throw Error(output);
  try{if((await fetch(base)).ok){ready=true;break;}}catch{}
  await new Promise(r=>setTimeout(r,100));
 }assert.ok(ready);
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
 const page=await browser.newPage({viewport:{width:393,height:780},deviceScaleFactor:2.625,isMobile:true,hasTouch:true});monitor(page);
 await open(page);
 const evidence=production?'test-results/carousel-production':'docs/acceptance/opponent-carousel';await mkdir(evidence,{recursive:true});
 assert.equal(await page.locator('.encounter-info,.feature-list,.opponent-tabs,.phase-track').count(),0);
 await page.evaluate(()=>window.__originalTrack=document.querySelector('.opponent-carousel'));
 const bounds=await page.locator('.opponent-picker').boundingBox();assert.ok(bounds.height>=780*.65,'art takes at least 65% of available portrait height');
 const cdp=await page.context().newCDPSession(page);
 const swipe=async(direction,expected)=>{
  const b=await page.locator('.opponent-carousel').boundingBox(),x=b.x+b.width*(direction==='left'?.85:.15),end=b.x+b.width*(direction==='left'?.15:.85),y=b.y+b.height*.43;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
  const offsets=[];
  for(let i=1;i<=8;i++){
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+(end-x)*i/8,y,id:1}]});
   const position=await page.locator('.opponent-carousel').evaluate(el=>({left:el.scrollLeft,width:el.clientWidth}));
   offsets.push(position.left);
   const fraction=position.left/position.width%1;
   if(fraction>.05&&fraction<.95)assert.equal(await page.getByRole('button',{name:/開始挑戰/}).isDisabled(),true,'Start blocked between characters');
   await page.waitForTimeout(18);
  }
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await settled(page,expected);
  return offsets;
 };
 await page.screenshot({path:`${evidence}/xu-393.png`});
 const offsets=await swipe('left','chiang');
 assert.ok(offsets.some(x=>x>5&&x<bounds.width-5),'real finger movement shows intermediate scroll positions');
 assert.equal(await page.evaluate(()=>window.__originalTrack===document.querySelector('.opponent-carousel')),true,'no rerender during selection');
 await page.screenshot({path:`${evidence}/chiang-393.png`});
 await swipe('left','shen');await page.screenshot({path:`${evidence}/shen-393.png`});
 await swipe('left','wen');await page.screenshot({path:`${evidence}/wen-393.png`});
 await swipe('left','miao');await page.screenshot({path:`${evidence}/miao-393.png`});
 await swipe('left','cai');await page.screenshot({path:`${evidence}/cai-393.png`});
 await swipe('left','han');await page.screenshot({path:`${evidence}/han-393.png`});
 await swipe('left','han'); // Native resistance at the seventh character.
 await swipe('right','cai');
 await swipe('right','miao');
 await swipe('right','shen');
 await swipe('right','chiang');await swipe('right','xu');await swipe('right','xu');
 assert.equal(await page.getByRole('button',{name:'挑戰小心心',exact:true}).getAttribute('aria-pressed'),'true');
 // Portrait taps, rapid arrow requests and the dot alternative never recreate the track.
 await page.mouse.click(180,240);await settled(page,'xu');
 await page.getByRole('button',{name:'下一位對手',exact:true}).click();await page.getByRole('button',{name:'下一位對手',exact:true}).click();await settled(page,'shen');
 await page.getByRole('button',{name:'挑戰小心心',exact:true}).click();await settled(page,'xu');
 for(const stage of ['chiang','shen','wen','miao','cai','han']){
  await page.getByRole('button',{name:`挑戰${names[stage]}`,exact:true}).click();await settled(page,stage);
  await page.getByRole('button',{name:`開始挑戰${names[stage]}・困難`,exact:true}).click();await startTeam(page);
  await page.locator('canvas[data-battle]').waitFor();
  await page.waitForFunction(name=>document.querySelector('canvas[data-battle]').getAttribute('aria-label').includes(name),names[stage]);
  if(!production){const s=await page.locator('canvas[data-battle]').evaluate(c=>c.__boardSnapshot());assert.equal(s.battle.stage,stage);assert.equal(s.battle.difficulty,'hard');}
  await page.getByRole('button',{name:'返回選擇對手',exact:true}).click();await page.getByRole('button',{name:'放棄本場並返回',exact:true}).click();await settled(page,stage);
 }
 // Rotation keeps the selected character and every control within the visible viewport.
 for(const viewport of [{width:360,height:640},{width:780,height:393},{width:393,height:780},{width:393,height:900}]){
  await page.setViewportSize(viewport);await settled(page,'cai');
  for(const selector of ['.opponent-picker','.difficulty-options','.challenge-button']){
   const box=await page.locator(selector).boundingBox();assert.ok(box.x>=-1&&box.y>=-1&&box.x+box.width<=viewport.width+1&&box.y+box.height<=viewport.height+1,`${selector} fits ${viewport.width}x${viewport.height}`);
  }
  assert.equal(await page.locator('main').evaluate(el=>el.scrollHeight>el.clientHeight+1),false,'no vertical page scroll needed');
 }
 await page.screenshot({path:`${evidence}/tall-393.png`});
 const desktop=await browser.newPage({viewport:{width:1440,height:900}});monitor(desktop);await open(desktop);
 const drag=async(distance)=>{
  const r=await desktop.locator('.opponent-carousel').boundingBox(),x=r.x+r.width*.75,y=r.y+r.height*.4;
  await desktop.mouse.move(x,y);await desktop.mouse.down();await desktop.mouse.move(x-distance,y,{steps:9});await desktop.mouse.up();
 };
 await drag(260);await settled(desktop,'chiang');await drag(-260);await settled(desktop,'xu');
 await drag(5);await settled(desktop,'xu');
 await desktop.locator('.opponent-carousel').focus();await desktop.keyboard.press('End');await settled(desktop,'cai');await desktop.keyboard.press('ArrowLeft');await settled(desktop,'wen');await desktop.keyboard.press('Home');await settled(desktop,'xu');
 const reduced=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});monitor(reduced);await open(reduced,'chiang');
 await reduced.getByRole('button',{name:'下一位對手',exact:true}).click();await settled(reduced,'shen');
 await reduced.screenshot({path:`${evidence}/reduced-motion-390.png`});
 // Clean disposal on leaving selection even when a snap animation is in flight.
 await reduced.getByRole('button',{name:'挑戰小心心',exact:true}).click();await reduced.getByRole('button',{name:'返回首頁',exact:true}).click();
 await dismissHomeNotice(reduced);await reduced.getByRole('button',{name:/開始遊戲/}).waitFor();await reduced.waitForTimeout(250);
 assert.equal(await reduced.locator('.opponent-carousel').count(),0);assert.deepEqual(errors,[]);
 console.log(`PASS ${production?'built':'dev'} carousel: real touch intermediate movement/snap, boundaries, taps, rapid navigation, no rerender, correct battle/difficulty, rotation fit, mouse drag, keyboard, reduced motion, exit cleanup; no browser/HTTP errors`);
}finally{await browser?.close();server.kill();}
