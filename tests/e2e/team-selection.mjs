import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const production=process.argv.includes('--production'),port=production?5203:5202;
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js',...(production?['preview']:[]),'--host','127.0.0.1','--port',String(port),'--strictPort'],{stdio:'pipe'});
let output='';server.stdout.on('data',d=>output+=d);server.stderr.on('data',d=>output+=d);let browser;
const base=`http://127.0.0.1:${port}`,key='political-storm:last-team:v1';
try{
 for(let i=0;i<100;i++){try{if((await fetch(base)).ok)break;}catch{}if(server.exitCode!==null)throw Error(output);await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
 const evidence=`test-results/team-${production?'built':'dev'}`;await mkdir(evidence,{recursive:true});
 const open=()=>page.goto(`${base}/?screen=team&stage=chiang&difficulty=hard`);
 const selected=()=>page.locator('.team-member[aria-pressed=true]').count();
 const ready=async()=>{await page.locator('canvas[data-battle]').waitFor();if(!production)await page.waitForFunction(()=>document.querySelector('canvas')?.__boardSnapshot().artReady);else await page.waitForLoadState('networkidle');};
 await open();assert.equal(await selected(),0);assert.equal(await page.locator('.team-member').count(),7);assert.equal(await page.locator('.team-start').isDisabled(),true);
 await page.locator('[data-member=oversight]').focus();await page.keyboard.press('Enter');await page.locator('[data-member=procedure]').click();await page.locator('[data-member=voice]').click();
 assert.equal(await selected(),3);assert.equal(await page.locator('[data-member=knowledge]').isDisabled(),true);assert.equal(await page.locator('.team-slots button').count(),3);
 await page.getByRole('button',{name:'移除第 2 位 小灣灣・市政西裝'}).click();assert.equal(await selected(),2);assert.equal(await page.locator('.team-start').isDisabled(),true);await page.locator('[data-member=participation]').click();
 await page.getByRole('button',{name:'← 選擇對手'}).click();await page.locator('.challenge-button').click();assert.equal(await selected(),3);assert.match(await page.locator('.team-encounter').innerText(),/小灣灣.*困難/);
 for(const viewport of [{width:360,height:640},{width:844,height:390},{width:1440,height:900},{width:390,height:844}]){
  await page.setViewportSize(viewport);if(viewport.width>viewport.height&&Math.min(viewport.width,viewport.height)<=600){await page.locator('.portrait-orientation').waitFor({state:'visible'});continue;}await page.locator('.portrait-orientation').waitFor({state:'hidden'});await page.locator('.team-start').scrollIntoViewIfNeeded();const box=await page.locator('.team-start').boundingBox();assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=viewport.width+1&&box.y+box.height<=viewport.height+1);assert.equal(await page.locator('#game').evaluate(el=>el.scrollWidth>el.clientWidth+1),false);
 }
 await page.screenshot({path:`${evidence}/selection.png`});await page.locator('.team-start').click();await ready();
 assert.deepEqual(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).members,key),['oversight','voice','participation']);
 assert.match(await page.locator('canvas').getAttribute('aria-label'),/三人隊伍/);await page.screenshot({path:`${evidence}/battle.png`});
 if(!production){const s=await page.locator('canvas').evaluate(c=>c.__boardSnapshot());assert.deepEqual(s.team,['oversight','voice','participation']);assert.equal(s.battle.stage,'chiang');assert.equal(s.battle.difficulty,'hard');assert.equal(s.battle.playerHp,238560);
  await page.mouse.click(180,20);assert.deepEqual(await page.locator('canvas').evaluate(c=>c.__boardSnapshot().team),s.team);
 }
 await page.getByRole('button',{name:'返回選擇對手',exact:true}).click();await page.getByRole('button',{name:'放棄本場並返回'}).click();await page.locator('.challenge-button').click();assert.equal(await selected(),3);
 await page.reload();assert.equal(await selected(),3);
 // Corruption and unavailable old IDs never hide any roster members or gate a new team.
 for(const raw of ['bad json',JSON.stringify({version:1,members:['removed','voice','oversight']})]){
  await page.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key,raw});await page.reload();assert.equal(await selected(),0);assert.equal(await page.locator('.team-member:not(:disabled)').count(),7);
 }
 // Storage denied: play still starts and provides a non-blocking notice.
 const blocked=await browser.newPage({viewport:{width:390,height:844}});await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Blocked','SecurityError');}}));
 await blocked.goto(`${base}/?screen=team`);for(const id of ['voice','knowledge','participation'])await blocked.locator(`[data-member=${id}]`).click();await blocked.locator('.team-start').click();await blocked.locator('canvas').waitFor();assert.match(await blocked.getByRole('status').innerText(),/無法保存/);await blocked.close();
 // Existing shared battle URLs continue to enter with a valid default three-member team.
 await page.goto(`${base}/?stage=shen`);await ready();if(!production)assert.equal((await page.locator('canvas').evaluate(c=>c.__boardSnapshot())).team.length,3);
 assert.deepEqual(errors,[]);console.log(`PASS ${production?'built':'dev'} team: five choose three, keyboard, removal/capacity, stage/difficulty, back/reload, persistence, invalid/denied storage, real battle trio and viewport fit`);
}finally{await browser?.close();server.kill();}
