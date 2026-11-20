import {dismissHomeNotice,startTeam} from './team-flow-helper.mjs';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const production=process.argv.includes('--production'),port=production?5195:5194;
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js',...(production?['preview']:[]),'--host','127.0.0.1','--port',String(port),'--strictPort'],{stdio:'pipe'});
let output='';server.stdout.on('data',d=>output+=d);server.stderr.on('data',d=>output+=d);let browser;
try{
 let ready=false;for(let i=0;i<100;i++){if(server.exitCode!==null)throw Error(output);try{if((await fetch(`http://127.0.0.1:${port}`)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}assert.ok(ready);
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
 const page=await browser.newPage({viewport:{width:393,height:780},deviceScaleFactor:2.625,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
 await page.goto(`http://127.0.0.1:${port}/?screen=select&stage=xu`);
 const metrics=await page.evaluate(async production=>{
  const fallback=production?null:(await import('/src/orbs/drawOrb.ts')).drawCivicVector;
  const results=[];
  for(const size of [54,64])for(const mode of (production?['svg','png']:['svg','png','fallback'])){
   const row={size,mode,orbs:[]};
   for(const [kind,file] of [['FIRE','voice'],['HEART','solidarity']]){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=size;const ctx=canvas.getContext('2d');
    if(mode==='fallback')fallback(ctx,kind,size/2,size/2,size/2);
    else{const image=new Image();image.src=`/assets/orbs/civic-v2/${file}.${mode}`;await image.decode();ctx.drawImage(image,0,0,size,size);}
    const pixels=ctx.getImageData(0,0,size,size).data;let sine=0,cosine=0,luma=0,total=0;
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
     if(Math.hypot(x-size/2,y-size/2)>size*.32)continue;
     const i=(y*size+x)*4,r=pixels[i]/255,g=pixels[i+1]/255,b=pixels[i+2]/255;
     const max=Math.max(r,g,b),min=Math.min(r,g,b),chroma=max-min,saturation=max?chroma/max:0;
     if(pixels[i+3]<230||max<.25||saturation<.35)continue;
     let hue=max===r?((g-b)/chroma)%6:max===g?(b-r)/chroma+2:(r-g)/chroma+4;hue=(hue*60+360)%360;
     const weight=saturation*max;cosine+=Math.cos(hue*Math.PI/180)*weight;sine+=Math.sin(hue*Math.PI/180)*weight;
     luma+=(.2126*r+.7152*g+.0722*b)*weight;total+=weight;
    }
    row.orbs.push({kind,hue:(Math.atan2(sine,cosine)*180/Math.PI+360)%360,luma:luma/total,pixels:total});
   }
   const gap=Math.abs(row.orbs[0].hue-row.orbs[1].hue);row.hueGap=Math.min(gap,360-gap);results.push(row);
  }return results;
 },production);
 console.log('Rendered red/pink hue gaps:',metrics.map(m=>`${m.mode}/${m.size}px ${m.hueGap.toFixed(1)}°`).join(', '));
 for(const row of metrics){assert.ok(row.hueGap>=45,`red/pink hue separation at ${row.mode}/${row.size}px must be ≥45°, got ${row.hueGap.toFixed(1)}°`);assert.ok(row.orbs[1].luma>row.orbs[0].luma*1.15,'pink body is visibly lighter than red body');}
 await page.waitForFunction(()=>document.querySelectorAll('.carousel-portrait[data-ready=true]').length===5&&document.querySelector('.opponent-picker').dataset.moving==='false');
 const folder=production?'test-results/visual-polish-production':'docs/acceptance/visual-polish';await mkdir(folder,{recursive:true});
 await page.screenshot({path:`${folder}/selector-393.png`});
 for(const viewport of [{width:393,height:780},{width:360,height:640},{width:780,height:393},{width:393,height:780}]){
  await page.setViewportSize(viewport);await page.waitForTimeout(180);
  const shell=await page.locator('.select-screen').boundingBox(),art=await page.locator('.opponent-picker').boundingBox(),home=await page.getByRole('button',{name:'返回首頁',exact:true}).boundingBox();
  assert.ok(Math.abs(shell.y-art.y)<1,'character scene begins at the very top, with no reserved header strip');
  assert.ok(home.y>=art.y&&home.y+home.height<=art.y+art.height,'Home is a floating button over the character');
  assert.ok(home.height>=40,'floating Home remains easy to tap');
  for(const selector of ['.challenge-button','.difficulty-options']){
   const b=await page.locator(selector).boundingBox();assert.ok(b.y>=0&&b.y+b.height<=viewport.height+1&&b.x>=0&&b.x+b.width<=viewport.width+1,`${selector} is visible at ${viewport.width}x${viewport.height}`);
  }
 }
 await page.getByRole('button',{name:'困難',exact:true}).click();
 await page.getByRole('button',{name:'挑戰小灣灣',exact:true}).click();await page.waitForFunction(()=>document.querySelector('.opponent-picker').dataset.selected==='chiang'&&document.querySelector('.opponent-picker').dataset.moving==='false');
 await page.getByRole('button',{name:'開始挑戰小灣灣・困難',exact:true}).click();await startTeam(page);await page.locator('canvas[data-battle]').waitFor();
 if(!production)await page.waitForFunction(()=>document.querySelector('canvas[data-battle]').__boardSnapshot().artReady);
 else await page.waitForLoadState('networkidle');
 await page.screenshot({path:`${folder}/battle-orbs-393.png`});
 await page.getByRole('button',{name:'返回選擇對手',exact:true}).click();await page.getByRole('button',{name:'放棄本場並返回',exact:true}).click();
 await page.getByRole('button',{name:'返回首頁',exact:true}).click();await dismissHomeNotice(page);await page.getByRole('button',{name:/開始遊戲/}).waitFor();
 await writeFile(`${folder}/rendered-color-metrics.json`,JSON.stringify(metrics,null,2)+'\n');
 assert.deepEqual(errors,[]);console.log(`PASS ${production?'built':'dev'} warm red vs light pink at actual 54/64px, full-bleed character, floating Home, visible difficulty/Start and unchanged battle entry/exit`);
}finally{await browser?.close();server.kill();}
