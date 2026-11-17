import { ENCOUNTERS, encounter, parseStage } from '../content/encounters';
import { DIFFICULTIES, parseDifficulty, type Difficulty } from '../core/battle/difficulty';
import type { StageId } from '../core/battle/round';
import { mountBoardView } from './boardView';
import { portraitLayer } from './foyerArtwork';
import './gameApp.css';
import ensembleCover from '../../art/concepts/home/ensemble-cover-light-v2.png';

type Screen = 'home' | 'select' | 'battle';
export function mountGameApp(host: HTMLElement): () => void {
  let disposeBattle: (() => void) | undefined;
  let stage: StageId = 'xu';
  let difficulty: Difficulty = 'normal';
  let activeUrl = location.href;
  const navigate = (screen: Screen, replace = false) => {
    const url = new URL(location.href);
    url.searchParams.delete('battle');
    if(screen === 'home') {
      url.searchParams.delete('screen');url.searchParams.delete('stage');url.searchParams.delete('difficulty');
    } else {
      url.searchParams.set('screen', screen);url.searchParams.set('stage', stage);url.searchParams.set('difficulty',difficulty);
    }
    if(replace) history.replaceState(null,'',url);else history.pushState(null,'',url);
    activeUrl=url.href;render(screen);
  };
  const render = (screen: Screen) => {
    disposeBattle?.();disposeBattle=undefined;host.replaceChildren();host.dataset.screen=screen;
    if(screen === 'battle') {
      disposeBattle=mountBoardView(host,{stage,difficulty,onReturn:()=>navigate('select',true)});
      return;
    }
    const shell=document.createElement('main');shell.className=`foyer ${screen}-screen`;
    host.append(shell);
    if(screen==='home') {
      shell.innerHTML=`
        <header class="home-top"><span class="brand-seal">政</span><span>POLITICAL STORM</span><span class="edition">ORB CLASH</span></header>
        <div class="home-scene" aria-hidden="true"></div><div class="orbit orbit-one" aria-hidden="true"></div><div class="orbit orbit-two" aria-hidden="true"></div>
        <div class="home-heading"><p class="eyebrow">一場風暴，三種主場。</p><h1><span>政壇</span><span>風暴</span></h1><p class="subtitle"><i></i>轉 珠 攻 防 戰<i></i></p></div>
        <div class="ensemble" aria-label="三位對手集合主視覺"><div class="hero-radiance"></div><div class="hero-strike"></div></div>
        <div class="home-bottom"><div class="roster-signature"><span>小洋洋</span><b>小心心</b><span>小灣灣</span></div><p class="home-hook">你的下一步，掀起下一場風暴。</p><button class="primary start-button" type="button">開始遊戲 <span aria-hidden="true">↗</span></button><p class="home-caption">自由挑戰三位對手 · 三種難度任你選</p><footer>政治戲仿・虛構角色與招式</footer></div>`;
      const hero=shell.querySelector('.ensemble')!;
      const artwork=new Image();artwork.className='ensemble-art';artwork.alt='小心心、小灣灣與小洋洋交鋒的集合主視覺';
      artwork.addEventListener('error',()=>{
        artwork.remove();
        hero.append(portraitLayer(encounter('shen').portrait,'hero-shen','小洋洋・立院西裝'),portraitLayer(encounter('chiang').portrait,'hero-chiang','小灣灣・西裝'),portraitLayer(encounter('xu').portrait,'hero-xu','小心心'));
      },{once:true});
      artwork.src=ensembleCover;hero.append(artwork);
      shell.querySelector('.start-button')!.addEventListener('click',()=>navigate('select'));
    } else {
      const selected=encounter(stage);
      shell.style.setProperty('--accent',selected.accent);
      shell.innerHTML=`
        <header class="select-top"><button class="text-button back-home" type="button" aria-label="返回首頁">← 首頁</button><span>CHOOSE YOUR CHALLENGE</span><span class="brand-seal">政</span></header>
        <div class="select-heading"><p class="eyebrow">THE ENCOUNTER</p><h1>選擇你的對手<span>01 — 03</span></h1></div>
        <div class="opponent-preview"><div class="opponent-scene"></div><div class="preview-rings" aria-hidden="true"></div><div class="opponent-number" aria-hidden="true">0${ENCOUNTERS.indexOf(selected)+1}</div><div class="opponent-name"><p>${selected.tag}</p><h2>${selected.name}</h2><span>${selected.title}</span></div></div>
        <div class="opponent-tabs" role="group" aria-label="選擇對手"></div>
        <section class="encounter-info" aria-label="對手介紹"><div class="phase-track">${selected.phases.map((phase,i)=>`<span>${i+1} ${phase}</span>`).join('<b aria-hidden="true">→</b>')}</div><p>${selected.intro}</p><div class="feature-list">${selected.features.map(feature=>`<span>${feature}</span>`).join('')}</div></section>
        <section class="difficulty-section" aria-labelledby="difficulty-heading"><div class="section-label"><h2 id="difficulty-heading">挑戰難度</h2><span>全部開放</span></div><div class="difficulty-options" role="group" aria-label="選擇難度"></div><p class="difficulty-description" aria-live="polite"></p></section>
        <div class="select-bottom"><button class="primary challenge-button" type="button">開始挑戰 <span aria-hidden="true">↗</span></button><p>按住符石沿途交換 · 首次交換開始計時 · 放手結算</p></div>`;
      (shell.querySelector('.opponent-scene') as HTMLElement).style.backgroundImage=`url("${selected.background}")`;
      shell.querySelector('.opponent-preview')!.append(portraitLayer(selected.portrait,`preview-portrait preview-${stage}`,selected.name));
      for(const opponent of ENCOUNTERS) {
        const button=document.createElement('button');button.type='button';button.className='opponent-tab';
        button.setAttribute('aria-pressed',String(opponent.id===stage));button.setAttribute('aria-label',`挑戰${opponent.name}`);
        button.innerHTML=`<span class="tab-index">0${ENCOUNTERS.indexOf(opponent)+1}</span><span>${opponent.name}<small>${opponent.tag}</small></span><span class="tab-dot" aria-hidden="true"></span>`;
        button.addEventListener('click',()=>{stage=opponent.id;navigate('select',true);(host.querySelector(`[aria-label="挑戰${opponent.name}"]`) as HTMLElement).focus({preventScroll:true});});
        shell.querySelector('.opponent-tabs')!.append(button);
      }
      const updateDifficulty=()=>{
        shell.querySelectorAll<HTMLButtonElement>('[data-difficulty]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.difficulty===difficulty)));
        shell.querySelector('.difficulty-description')!.textContent=DIFFICULTIES[difficulty].description;
        shell.querySelector('.challenge-button')!.setAttribute('aria-label',`開始挑戰${selected.name}・${DIFFICULTIES[difficulty].name}`);
      };
      for(const [id,setting] of Object.entries(DIFFICULTIES)) {
        const button=document.createElement('button');button.type='button';button.dataset.difficulty=id;
        button.innerHTML=`<span class="difficulty-pips" aria-hidden="true">${'◆'.repeat(id==='easy'?1:id==='normal'?2:3)}</span>${setting.name}`;
        button.addEventListener('click',()=>{
          difficulty=parseDifficulty(id);updateDifficulty();
          const url=new URL(location.href);url.searchParams.set('difficulty',difficulty);history.replaceState(null,'',url);
        });shell.querySelector('.difficulty-options')!.append(button);
      }
      updateDifficulty();
      shell.querySelector('.back-home')!.addEventListener('click',()=>navigate('home'));
      shell.querySelector('.challenge-button')!.addEventListener('click',()=>navigate('battle'));
    }
    // Screen title announces navigation without moving focus when changing difficulty.
    shell.querySelector<HTMLElement>('h1')?.setAttribute('tabindex','-1');
    shell.querySelector<HTMLElement>('h1')?.focus({preventScroll:true});
  };
  const readLocation=()=>{
    activeUrl=location.href;
    const params=new URLSearchParams(location.search);
    stage=parseStage(params.get('stage'));difficulty=parseDifficulty(params.get('difficulty'));
    const screen=params.get('screen');
    // Keep previously shared ?stage links functional; ordinary visits always see the home.
    render(screen==='select'?'select':screen==='battle'||params.has('stage')||params.get('battle')==='1'?'battle':'home');
  };
  const onPopState=()=>{
    if(host.dataset.screen==='battle') {
      // Keep the live encounter intact while the same paused leave dialog is open.
      history.pushState(null,'',activeUrl);
      const dialog=host.querySelector('dialog');
      if(!dialog?.open)(host.querySelector('[aria-label="返回選擇對手"]') as HTMLButtonElement)?.click();
      return;
    }
    readLocation();
  };
  window.addEventListener('popstate',onPopState);readLocation();
  return ()=>{window.removeEventListener('popstate',onPopState);disposeBattle?.();host.replaceChildren();};
}
