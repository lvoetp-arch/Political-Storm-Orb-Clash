import {dismissHomeNotice,startTeam} from './team-flow-helper.mjs';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';

const production=process.argv.includes('--production');
const port=production?5191:5190;
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js',...(production?['preview']:[]),'--host','127.0.0.1','--port',String(port),'--strictPort'],{stdio:'pipe'});
let output='';server.stdout.on('data',d=>output+=d);server.stderr.on('data',d=>output+=d);
let browser;
const base=`http://127.0.0.1:${port}`;
const names={xu:'小心心',chiang:'小灣灣',shen:'小洋洋',wen:'問世間',cai:'辣台妹',miao:'喵雅雅',han:'韓小魚'};
try {
  let ready=false;for(let i=0;i<100;i++){
    if(server.exitCode!==null)throw Error(output);
    try{if((await fetch(base)).ok){ready=true;break;}}catch{}
    await new Promise(r=>setTimeout(r,100));
  }assert.ok(ready);
  browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
  const evidence=production?'test-results/game-flow-production':'docs/acceptance/game-flow';await mkdir(evidence,{recursive:true});
  await page.goto(base);await page.locator('.ensemble-art').evaluate(img=>img.decode());
  assert.equal(await page.locator('canvas[data-battle]').count(),0);
  assert.equal(await page.title(),'政治轉圈圈');
  const notice=page.locator('dialog.home-notice');
  assert.equal(await notice.evaluate(el=>el instanceof HTMLDialogElement&&el.open),false);
  assert.ok(!/徐巧芯|許小心|徐小心|講灣灣|沉波羊|請別再傳|王世堅|蔡英文/.test(await page.locator('main').innerText()));
  const hook=await page.locator('.home-hook').boundingBox();
  const caption=await page.locator('.home-caption').boundingBox();
  const start=await page.getByRole('button',{name:/開始遊戲/}).boundingBox();
  const footer=await page.locator('.home-bottom footer').boundingBox();
  const credit=await page.locator('.home-credit').boundingBox();
  assert.ok(hook&&caption&&start&&footer&&credit);
  assert.ok(hook.y<caption.y&&caption.y<start.y&&start.y+start.height<footer.y&&footer.y<credit.y);
  assert.match(await page.locator('.home-credit').innerText(),/一個人做的/);
  await page.screenshot({path:`${evidence}/home-390.png`});
  for(const size of [{width:393,height:780},{width:360,height:640},{width:844,height:390},{width:1440,height:900},{width:390,height:844}]){
    await page.setViewportSize(size);if(size.width>size.height&&Math.min(size.width,size.height)<=600){await page.locator('.portrait-orientation').waitFor({state:'visible'});continue;}await page.locator('.portrait-orientation').waitFor({state:'hidden'});
    const bounds=await page.getByRole('button',{name:/開始遊戲/}).boundingBox();
    assert.ok(bounds&&bounds.x>=0&&bounds.y>=0&&bounds.y+bounds.height<=size.height&&bounds.x+bounds.width<=size.width);
  }
  await page.getByRole('button',{name:/開始遊戲/}).click();
  await notice.waitFor();
  assert.match(await notice.innerText(),/akashicnavi@gmail.com/);
  assert.ok(!/徐巧芯|許小心|徐小心|講灣灣|沉波羊|請別再傳|王世堅|蔡英文/.test(await notice.innerText()));
  await page.screenshot({path:`${evidence}/home-notice.png`});
  await dismissHomeNotice(page);
  assert.equal(await page.getByRole('group',{name:'選擇對手'}).getByRole('button').count(),6);
  assert.equal(await page.getByRole('group',{name:'選擇難度'}).getByRole('button').count(),3);
  const state=()=>page.locator('canvas[data-battle]').evaluate(c=>c.__boardSnapshot());
  const battleReady=async()=>{
    await page.locator('canvas[data-battle]').waitFor();
    if(!production)await page.waitForFunction(()=>document.querySelector('canvas[data-battle]')?.__boardSnapshot?.().artReady);
    else {await page.waitForLoadState('networkidle');assert.equal(await page.locator('canvas[data-battle]').evaluate(c=>typeof c.__boardSnapshot),'undefined');}
  };
  const enter=async(stage,difficulty)=>{
    await page.getByRole('button',{name:`挑戰${names[stage]}`,exact:true}).click();
    await page.getByRole('button',{name:{easy:'簡單',normal:'一般',hard:'困難'}[difficulty],exact:true}).click();
    await page.getByRole('button',{name:new RegExp(`開始挑戰${names[stage]}・`)}).click();await startTeam(page);await battleReady();
  };
  const returnToSelect=async()=>{
    await page.getByRole('button',{name:'返回選擇對手',exact:true}).click();
    if(await page.getByRole('button',{name:'放棄本場並返回'}).isVisible())await page.getByRole('button',{name:'放棄本場並返回'}).click();
    await page.getByRole('heading',{name:'選擇你的對手',exact:false}).waitFor();
  };
  // Every opponent/difficulty is immediately usable; exiting clears the old runtime.
  for(const stage of ['xu','chiang','shen','wen','cai','miao','han'])for(const difficulty of ['easy','normal','hard']){
    await enter(stage,difficulty);
    assert.equal(await page.getByRole('combobox').count(),0);
    assert.match(await page.locator('canvas[data-battle]').getAttribute('aria-label'),new RegExp(names[stage]));
    if(!production){
      const initial=await state();assert.equal(initial.battle.difficulty,difficulty);assert.equal(initial.battle.stage,stage);
      assert.equal(initial.battle.bossHp,Math.floor((stage==='han'?650000:stage==='miao'?720000:stage==='xu'||stage==='wen'||stage==='cai'?1250000:600000)*({easy:.7,normal:1,hard:1.25})[difficulty]));
      await page.getByRole('button',{name:'返回選擇對手',exact:true}).click();assert.equal((await state()).paused,true);
      await page.getByRole('button',{name:'繼續戰鬥',exact:true}).click();assert.equal((await state()).paused,false);assert.equal((await state()).turn,0);
      await page.evaluate(()=>{window.__oldSnapshot=document.querySelector('canvas[data-battle]').__boardSnapshot;});
    }
    await returnToSelect();
    if(!production){
      const old=await page.evaluate(()=>window.__oldSnapshot());assert.equal(old.disposed,true);assert.equal(old.audio.supported,false);assert.equal(old.audio.voices,0);
      await page.waitForTimeout(80);assert.equal((await page.evaluate(()=>window.__oldSnapshot())).renderedFrames,old.renderedFrames);
    }
  }
  console.log(production?'PASS all 18 built opponent/difficulty choices, leave and repeated entry':'PASS all 18 opponent/difficulty choices, no in-battle selector, cancel/leave, disposed RAF/audio and repeated entry');
  await page.getByRole('button',{name:'挑戰小灣灣',exact:true}).click();await page.locator('.opponent-picker[data-selected=chiang][data-moving=false]').waitFor();
  assert.equal(await page.locator('.encounter-info,.feature-list,.opponent-tabs').count(),0);await page.screenshot({path:`${evidence}/selection-390.png`});
  // Scrolling keeps every control reachable in small and landscape layouts.
  for(const size of [{width:360,height:640},{width:844,height:390},{width:390,height:844}]){
    await page.setViewportSize(size);if(size.width>size.height&&Math.min(size.width,size.height)<=600){await page.locator('.portrait-orientation').waitFor({state:'visible'});continue;}await page.locator('.portrait-orientation').waitFor({state:'hidden'});await page.getByRole('button',{name:/開始挑戰/}).scrollIntoViewIfNeeded();
    const bounds=await page.getByRole('button',{name:/開始挑戰/}).boundingBox();assert.ok(bounds.y>=0&&bounds.y+bounds.height<=size.height+1);
  }
  await enter('xu','hard');
  if(!production){
    const before=await state();await page.goBack();await page.getByRole('button',{name:'繼續戰鬥',exact:true}).click();
    assert.deepEqual((await state()).battle,before.battle);assert.equal((await state()).seed,before.seed);
    await page.mouse.click(360,20);assert.equal((await state()).paused,true);
    await page.getByRole('button',{name:'返回選擇對手',exact:true}).press('Enter');await page.keyboard.press('Escape');assert.equal((await state()).paused,true);
    await page.mouse.click(360,20);assert.equal((await state()).paused,false);
    const miss=async()=>{await page.mouse.move(45,458);await page.mouse.down();await page.mouse.move(105,458);await page.mouse.move(45,458);await page.mouse.up();};
    const idle=()=>page.waitForFunction(()=>!document.querySelector('canvas[data-battle]').__boardSnapshot().locked,{},{timeout:20000});
    for(let i=0;i<18&&(await state()).battle.outcome==='playing';i++){await miss();await idle();}
    assert.equal((await state()).battle.outcome,'lost');await page.getByRole('button',{name:'再戰同一局',exact:true}).waitFor();
    await page.screenshot({path:`${evidence}/defeat-return.png`});
    await page.getByRole('button',{name:'再戰同一局',exact:true}).click();assert.equal((await state()).battle.difficulty,'hard');assert.equal((await state()).battle.turn,0);
    await returnToSelect();await enter('xu','easy');
    // Win using actual gesture input; search legal paths without a state-mutating backdoor.
    for(let i=0;i<16&&(await state()).battle.outcome==='playing';i++){
      const path=await page.evaluate(async()=>{
        const {swapOrbs,resolveBoard}=await import('/src/core/board/index.ts');const {createMulberry32}=await import('/src/core/rng/index.ts');
        const {playerRound,enemyAction}=await import('/src/core/battle/round.ts');
        const s=document.querySelector('canvas[data-battle]').__boardSnapshot(),rng=createMulberry32(`flow-${s.turn}`);let best=-Infinity,bestPath=[];
        for(let n=0;n<800;n++){
          let board={cells:s.cells.map(row=>row.slice())},cell={col:rng.int(6),row:rng.int(5)};const path=[cell];
          for(let step=0;step<32;step++){
            const next={col:Math.max(0,Math.min(5,cell.col+rng.int(3)-1)),row:Math.max(0,Math.min(4,cell.row+rng.int(3)-1))};
            if(next.col===cell.col&&next.row===cell.row)continue;board=swapOrbs(board,cell,next);path.push(next);cell=next;
          }
          const round=playerRound(s.battle,resolveBoard(board,createMulberry32(`r-${s.seed}-${s.turn+1}`)).waves),enemy=enemyAction(round.battle,round.action);
          const score=round.battle.outcome==='won'?1e9:enemy.battle.outcome==='lost'?-1e8:round.damage+round.healing*2;
          if(score>best){best=score;bestPath=path;}
        }return bestPath;
      });
      await page.mouse.move(45+path[0].col*60,458+path[0].row*60);await page.mouse.down();
      for(const cell of path.slice(1))await page.mouse.move(45+cell.col*60,458+cell.row*60);await page.mouse.up();await idle();
    }
    assert.equal((await state()).battle.outcome,'won');await page.getByRole('button',{name:'再戰同一局',exact:true}).waitFor();
    await page.screenshot({path:`${evidence}/victory-return.png`});await returnToSelect();
    assert.equal(await page.getByRole('dialog').isVisible(),false);
    console.log('PASS real-play victory/defeat, same difficulty retry, direct result return and browser-back cancellation preserves encounter');
  }else await returnToSelect();
  await page.getByRole('button',{name:'返回首頁',exact:true}).click();
  await page.locator('.ensemble-art').evaluate(img=>img.decode());assert.equal(await page.locator('canvas[data-battle]').count(),0);
  assert.deepEqual(errors,[]);console.log(`PASS ${production?'production':'development'} home → selection → battle → selection → home, responsive controls, current names, no browser/HTTP errors`);
}finally{await browser?.close();server.kill();}
