import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const production=process.argv.includes('--production'),port=production?5209:5208;
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js',...(production?['preview']:[]),'--host','127.0.0.1','--port',String(port),'--strictPort'],{stdio:'pipe'});let browser,output='';server.stdout.on('data',d=>output+=d);server.stderr.on('data',d=>output+=d);
const base=`http://127.0.0.1:${port}`,evidence=`test-results/opponent-allies-${production?'built':'dev'}`;
try{
 for(let i=0;i<100;i++){try{if((await fetch(base)).ok)break;}catch{}if(server.exitCode!==null)throw Error(output);await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});await mkdir(evidence,{recursive:true});
 await page.goto(`${base}/?screen=team&stage=xu`);await page.waitForFunction(()=>document.querySelectorAll('.team-roster .team-portrait[data-ready=true]').length===11);
 assert.equal(await page.locator('.team-member').count(),7);for(const name of ['小心心・議場風暴','小洋洋・立院西裝','小洋洋・群眾便服','小灣灣・市政西裝','小灣灣・王冠主場','問世間・承諾攻防','辣台妹・台灣隊長'])assert.equal(await page.getByRole('button',{name:`選擇${name}`,exact:true}).count(),1);
 assert.doesNotMatch(await page.locator('main').innerText(),/發聲隊員|查證隊員|參與隊員|問責隊員|監督隊員/);
 // Real horizontal touch changes the gallery, not the chosen party.
 const box=await page.locator('.team-roster').boundingBox(),cdp=await page.context().newCDPSession(page),y=Math.max(20,Math.min(800,box.y+box.height*.4));
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:320,y,id:1}]});for(let i=1;i<=8;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:320-i*30,y,id:1}]});await page.waitForTimeout(20);}await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await page.waitForFunction(()=>document.querySelector('.team-roster').scrollLeft>80);assert.equal(await page.locator('.team-member[aria-pressed=true]').count(),0);
 // Different costumes of the same opponent are independent party choices by this preview's stated default.
 for(const id of ['procedure','oversight','voice'])await page.locator(`[data-member=${id}]`).click();
 assert.equal(await page.locator('.team-member[aria-pressed=true]').count(),3);assert.equal(await page.getByRole('button',{name:'移除第 1 位 小灣灣・市政西裝',exact:true}).count(),1);assert.equal(await page.getByRole('button',{name:'移除第 2 位 小灣灣・王冠主場',exact:true}).count(),1);
 for(const viewport of [{width:360,height:640},{width:844,height:390},{width:1440,height:900},{width:390,height:844}]){
  await page.setViewportSize(viewport);if(viewport.width>viewport.height&&Math.min(viewport.width,viewport.height)<=600){await page.locator('.portrait-orientation').waitFor({state:'visible'});continue;}await page.locator('.portrait-orientation').waitFor({state:'hidden'});await page.locator('.team-start').scrollIntoViewIfNeeded();assert.equal(await page.locator('#game').evaluate(el=>el.scrollWidth>el.clientWidth+1),false);const b=await page.locator('.team-start').boundingBox();assert.ok(b.x>=0&&b.y>=0&&b.x+b.width<=viewport.width+1&&b.y+b.height<=viewport.height+1);
 }
 await page.locator('.team-roster').evaluate(el=>el.scrollLeft=0);await page.screenshot({path:`${evidence}/roster.png`});
 const buttonStyle=await page.locator('.team-start').evaluate(el=>getComputedStyle(el).backgroundImage);assert.match(buttonStyle,/95, 49, 160/,'purple enamel must override old teal primary button');
 await page.locator('.team-start').click();await page.waitForFunction(()=>document.querySelectorAll('[data-player-skill]').length===3);
 if(!production)await page.waitForFunction(()=>document.querySelector('canvas').__boardSnapshot().partyPortraitsReady);
 else await page.waitForLoadState('networkidle');
 assert.match(await page.locator('[data-player-skill=oversight]').getAttribute('aria-label'),/小灣灣・王冠主場/);assert.match(await page.locator('[data-player-skill=procedure]').getAttribute('aria-label'),/小灣灣・市政西裝/);assert.match(await page.locator('[data-player-skill=voice]').getAttribute('aria-label'),/小心心/);await page.screenshot({path:`${evidence}/battle.png`});
 await page.goto(`${base}/?screen=select&stage=chiang`);await page.waitForFunction(()=>document.querySelectorAll('.carousel-portrait[data-ready=true]').length===7);await page.screenshot({path:`${evidence}/challenge-controls.png`});
 assert.match(await page.locator('.challenge-button').evaluate(el=>getComputedStyle(el).backgroundImage),/99, 54, 160/);
 assert.deepEqual(errors,[]);console.log(`PASS ${production?'built':'dev'} opponent allies: real identities/art decode, native gallery swipe without accidental choice, costume compatibility, party HUD, premium buttons and phone/landscape/desktop fit`);
}finally{await browser?.close();server.kill();}
