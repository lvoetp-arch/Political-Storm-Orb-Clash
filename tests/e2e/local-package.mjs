import {chooseOpponent, noInBattleSelector} from './navigation.mjs';
import {chromium} from 'playwright';
import {spawn,spawnSync} from 'node:child_process';
import {mkdtemp,rm,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const temp=await mkdtemp(path.join(tmpdir(),'storm-local-'));
const zip=path.resolve('../downloads/PoliticalStorm-shen-two-phase-20261117.zip');
const extracted=spawnSync('python3',['-c','import zipfile,sys;zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])',zip,temp],{encoding:'utf8'});assert.equal(extracted.status,0,extracted.stderr);
const folder=path.join(temp,'PoliticalStorm-shen-two-phase-20261117');const server=spawn(process.execPath,[path.join(folder,'local-preview.cjs')],{cwd:temp,env:{...process.env,PORT:'4188'},stdio:'pipe'});let logs='';server.stdout.on('data',d=>logs+=d);server.stderr.on('data',d=>logs+=d);let browser;
try{
 for(let i=0;i<100;i++){if(server.exitCode!==null)throw Error(logs);try{if((await fetch('http://127.0.0.1:4188')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2.625});const errors=[],external=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:4188/'))external.push(r.url());});
 await page.route('**/*',r=>/^https?:/.test(r.request().url())&&!r.request().url().startsWith('http://127.0.0.1:4188/')?r.abort():r.continue());
 await page.addInitScript(()=>{window.__labels=new Set();const original=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(label,...args){window.__labels.add(label);return original.call(this,label,...args);};});
 await page.goto('http://127.0.0.1:4188/?stage=shen');await page.waitForLoadState('networkidle');await page.waitForFunction(()=>window.__labels.has('小洋洋')&&window.__labels.has('立 院 學 霸'));
 assert.equal(await page.locator('canvas').evaluate(c=>typeof c.__boardSnapshot),'undefined');await noInBattleSelector(page);assert.match(await page.locator('canvas[data-battle]').getAttribute('aria-label'),/小洋洋/);
 const svg=await fetch('http://127.0.0.1:4188/assets/orbs/civic-v2/voice.svg');assert.equal(svg.headers.get('content-type'),'image/svg+xml');assert.equal(svg.status,200);
 await mkdir('docs/acceptance/shen-two-phase-local',{recursive:true});await page.screenshot({path:'docs/acceptance/shen-two-phase-local/extracted-package.png'});
 await page.mouse.move(45,458);await page.mouse.down();await page.mouse.move(105,458);await page.mouse.move(45,458);await page.mouse.up();await page.waitForFunction(()=>window.__labels.has('第 2 回合'));await page.waitForTimeout(1500);
 for(const stage of ['xu','chiang','shen','wen','cai']){await chooseOpponent(page,stage);assert.match(await page.locator('canvas[data-battle]').getAttribute('aria-label'),new RegExp(({xu:'小心心',chiang:'小灣灣',shen:'小洋洋',wen:'問世間',cai:'辣台妹'})[stage]));}
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert.match(logs,/LOCAL TEST ONLY/);console.log('PASS extracted ZIP: standalone Node server, compiled game, no npm dependencies or external requests, SVG MIME, actual drag and three-character selection');
}finally{await browser?.close();server.kill();await rm(temp,{recursive:true,force:true});}
