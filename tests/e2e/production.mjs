import {chooseOpponent, noInBattleSelector} from './navigation.mjs';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','5178','--strictPort'],{stdio:'pipe'});
let output='';server.stdout.on('data',d=>output+=d);server.stderr.on('data',d=>output+=d);
let browser;
try {
  let ready=false;
  for(let i=0;i<100;i++) {
    if(server.exitCode!==null) throw Error(output);
    try {if((await fetch('http://127.0.0.1:5178')).ok){ready=true;break;}} catch {}
    await new Promise(r=>setTimeout(r,100));
  }
  assert.ok(ready);
  browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
  await page.goto('http://127.0.0.1:5178/?battle=1&debug=1');
  await page.waitForFunction(()=>[...document.images].every(i=>i.complete));
  await page.waitForTimeout(1500);
  const canvas=page.locator('canvas');
  assert.equal(await canvas.evaluate(c=>typeof c.__boardSnapshot),'undefined');
  const before=await canvas.evaluate(c=>c.toDataURL());
  await page.mouse.click(280,20);await page.mouse.click(200,780);await page.waitForTimeout(650);
  assert.equal(await canvas.evaluate(c=>c.toDataURL()),before,'production ignores manual expression and preview clicks even with debug query');
  await page.getByRole('button',{name:'關閉音效'}).click();
  assert.equal(await page.getByRole('button',{name:'開啟音效'}).getAttribute('aria-pressed'),'true');
  await page.reload();await page.getByRole('button',{name:'開啟音效'}).waitFor();
  await page.getByRole('button',{name:'開啟音效'}).click();
  await page.waitForTimeout(400);
  await mkdir('test-results',{recursive:true});
  await page.screenshot({path:'test-results/battle-production.png'});
  // Regression: fractional DPR used to resize/erase the canvas continuously in portrait.
  for(const dpr of [2.625,2.75,3]) {
    const phone=await browser.newPage({viewport:{width:393,height:780},deviceScaleFactor:dpr,isMobile:true,hasTouch:true});
    phone.on('pageerror',e=>errors.push(String(e)));
    await phone.addInitScript(()=>{
      window.__canvasResets=0;
      const descriptor=Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,'width');
      Object.defineProperty(HTMLCanvasElement.prototype,'width',{...descriptor,set(value){
        if(this.parentElement?.id==='game')window.__canvasResets++;
        descriptor.set.call(this,value);
      }});
    });
    await phone.goto('http://127.0.0.1:5178/?battle=1');
    for(const size of [{width:393,height:780},{width:780,height:393},{width:393,height:780},{width:360,height:640},{width:384,height:752}]) {
      await phone.setViewportSize(size);await phone.waitForTimeout(400);
      const before=await phone.evaluate(()=>window.__canvasResets);
      await phone.waitForTimeout(400);
      const geometry=await phone.locator('canvas').evaluate(c=>{
        const r=c.getBoundingClientRect();
        const alpha=c.getContext('2d').getImageData(Math.floor(c.width/2),Math.floor(c.height/2),1,1).data[3];
        return {resets:window.__canvasResets,alpha,x:r.x,y:r.y,width:r.width,height:r.height};
      });
      assert.equal(geometry.resets,before,`stable backing size: DPR ${dpr} ${size.width}x${size.height}`);
      assert.equal(geometry.alpha,255,'game frame remains painted, never transparent after resize');
      assert.ok(geometry.x>=-1&&geometry.y>=-1&&geometry.x+geometry.width<=size.width+1&&geometry.y+geometry.height<=size.height+1);
      assert.ok(Math.abs(geometry.width/geometry.height-390/844)<.001,'fixed visual aspect ratio');
    }
    if(dpr===2.625)await phone.screenshot({path:'test-results/battle-portrait-regression.png'});
    await phone.close();
  }
  console.log('PASS fractional DPR portrait/landscape/portrait: stable dimensions, visible pixels and viewport fit');
  const recover=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
  recover.on('pageerror',e=>errors.push(String(e)));
  await recover.goto('http://127.0.0.1:5178/?battle=1');await recover.waitForLoadState('networkidle');
  await recover.waitForFunction(() => {
    const canvas=document.querySelector('canvas[data-battle]');
    if(!canvas?.width)return false;
    return canvas.getContext('2d').getImageData(Math.floor(canvas.width/2),Math.floor(canvas.height/2),1,1).data[3]===255;
  });
  await recover.evaluate(() => {
    const canvas = document.querySelector('canvas[data-battle]');
    canvas.width = canvas.width;
    Object.defineProperty(document, 'hidden', {configurable: true, get: () => false});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  assert.equal(await recover.locator('canvas[data-battle]').evaluate(c => c.getContext('2d').getImageData(Math.floor(c.width/2), Math.floor(c.height/2), 1, 1).data[3]), 255, 'returning to the tab restores a discarded production canvas');
  assert.equal(await recover.getByRole('button', {name: /音效|靜音/}).isVisible(), true);
  await recover.close();
  console.log('PASS production battle canvas recovers after a discarded buffer');
  await page.goto('http://127.0.0.1:5178/?stage=chiang');await page.waitForLoadState('networkidle');
  await noInBattleSelector(page);assert.match(await page.locator('canvas[data-battle]').getAttribute('aria-label'),/小灣灣/);
  assert.equal(await page.locator('canvas').evaluate(c=>c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]),255);
  await page.screenshot({path:'test-results/chiang-production-suit.png'});
  await chooseOpponent(page,'xu');
  await noInBattleSelector(page);assert.match(await page.locator('canvas[data-battle]').getAttribute('aria-label'),/小心心/);
  console.log('PASS built Chiang deep link, draft assets and stage selection');
  await page.goto('http://127.0.0.1:5178/?stage=shen');await page.waitForLoadState('networkidle');
  await noInBattleSelector(page);assert.match(await page.locator('canvas[data-battle]').getAttribute('aria-label'),/小洋洋/);
  assert.match(await page.locator('canvas').getAttribute('aria-label'),/小洋洋/);
  await page.screenshot({path:'test-results/shen-production.png'});
  for(const stage of ['xu','chiang','shen']){await chooseOpponent(page,stage);assert.match(await page.locator('canvas[data-battle]').getAttribute('aria-label'),new RegExp(({xu:'小心心',chiang:'小灣灣',shen:'小洋洋'})[stage]));}
  const shenPhone=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
  shenPhone.on('pageerror',e=>errors.push(String(e)));
  await shenPhone.addInitScript(()=>{window.__lines=new Set();const original=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(label,...args){window.__lines.add(label);return original.call(this,label,...args);};});
  await shenPhone.goto('http://127.0.0.1:5178/?stage=shen');await shenPhone.waitForLoadState('networkidle');
  await shenPhone.waitForFunction(()=>['這不是單一事件！','而是系統性的','認知作戰威脅！'].every(line=>window.__lines.has(line)));
  await shenPhone.screenshot({path:'docs/acceptance/shen/rally-390.png'});await shenPhone.close();
  console.log('PASS built Shen deep link, classic dialogue and three-character selector');
  assert.deepEqual(errors,[]);
  console.log('PASS built production hides dev snapshot, ignores expression preview controls and persists accessible mute');
} finally {await browser?.close();server.kill();}
