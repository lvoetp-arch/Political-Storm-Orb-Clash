import {AppAudio} from '../audio/appAudio';
import {mountAudioSettings} from './audioSettings';
import { PLAYER_IDS, normalizeTeam } from '../content/playerRoster';
import { loadTeam, saveTeam, type TeamStorage } from '../core/team/selection';
import { mountTeamSelection } from './teamSelection';
import { encounter, parseStage } from '../content/encounters';
import { DIFFICULTIES, parseDifficulty, type Difficulty } from '../core/battle/difficulty';
import type { StageId } from '../core/battle/round';
import { mountBoardView } from './boardView';
import { portraitLayer } from './foyerArtwork';
import { mountOpponentCarousel } from './opponentCarousel';
import { mountHomeNotice } from './homeNotice';
import './gameApp.css';
import { GAME_IMAGES } from '../content/gameImages';
import { hideBoot, setBootProgress } from './boot';

type Screen = 'home' | 'select' | 'team' | 'battle';
export function mountGameApp(host: HTMLElement): () => void {
  const audioSession=new AppAudio();
  let disposeBattle: (() => void) | undefined;
  let disposeSelection: (() => void) | undefined;
  let stage: StageId = 'xu';
  let difficulty: Difficulty = 'normal';
  let storage:TeamStorage|undefined;try{storage=window.localStorage;}catch{}
  let selectedTeam:string[]=loadTeam(storage,PLAYER_IDS)??[];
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
    disposeBattle?.();disposeBattle=undefined;disposeSelection?.();disposeSelection=undefined;host.replaceChildren();host.dataset.screen=screen;audioSession.setScreen(screen);
    if(screen === 'battle') {
      disposeBattle=mountBoardView(host,{stage,difficulty,audioContext:audioSession.context,team:normalizeTeam(selectedTeam),onReturn:()=>navigate('select',true)});
      return;
    }
    if(screen==='team'){
      hideBoot();
      disposeSelection=mountTeamSelection(host,{selected:selectedTeam,opponent:encounter(stage).name,difficulty:DIFFICULTIES[difficulty].name,
        onChange:members=>{selectedTeam=members;},onBack:()=>navigate('select'),
        onStart:members=>{selectedTeam=members;const stored=saveTeam(storage,members,PLAYER_IDS);navigate('battle');if(!stored){const note=document.createElement('p');note.className='team-storage-toast';note.setAttribute('role','status');note.textContent='本場隊伍已套用；瀏覽器無法保存，下次可重新選隊。';host.append(note);}}
      });return;
    }
    const shell=document.createElement('main');shell.className=`foyer ${screen}-screen`;
    host.append(shell);
    if(screen==='home') {
      shell.innerHTML=`
        <header class="home-top"><span class="brand-seal">政</span><span>政治轉圈圈</span><span class="edition">ORB CLASH</span></header>
        <div class="home-scene" aria-hidden="true"></div><div class="orbit orbit-one" aria-hidden="true"></div><div class="orbit orbit-two" aria-hidden="true"></div>
        <div class="home-heading"><h1><span>政治</span><span>轉圈圈</span></h1><p class="subtitle"><i></i>風向隨你轉，民調我來扛!<i></i></p></div>
        <div class="ensemble" aria-label="五位對手集合主視覺"><div class="hero-radiance"></div><div class="hero-strike"></div></div>
        <div class="home-bottom"><p class="home-hook">你的下一步，掀起下一場風暴。</p><p class="home-caption">自由挑選對手 跟你喜歡的人物一起組隊吧</p><button class="primary start-button" type="button">開始遊戲 <span aria-hidden="true">↗</span></button><footer>政治戲仿・虛構角色與招式</footer><button class="home-credit" type="button">一個人做的・非正式發行</button></div>`;
      const header=shell.querySelector<HTMLElement>('.home-top')!;
      header.querySelector('.edition')?.remove();
      mountAudioSettings(header);
      const hero=shell.querySelector('.ensemble')!;
      const artwork=new Image();artwork.className='ensemble-art';artwork.alt='小心心、小灣灣、小洋洋、問世間與辣台妹的集合主視覺';
      artwork.addEventListener('error',()=>{
        artwork.remove();
        hero.append(portraitLayer(encounter('shen').portrait,'hero-shen','小洋洋・立院西裝'),portraitLayer(encounter('chiang').portrait,'hero-chiang','小灣灣・西裝'),portraitLayer(encounter('xu').portrait,'hero-xu','小心心'));
        hideBoot();
      },{once:true});
      artwork.addEventListener('load',()=>{setBootProgress(100,'完成');hideBoot();},{once:true});
      artwork.src=GAME_IMAGES.homeCover;hero.append(artwork);
      if(artwork.complete&&artwork.naturalWidth){setBootProgress(100,'完成');hideBoot();}
      const homeNotice=mountHomeNotice(shell,storage);
      shell.querySelector('.start-button')!.addEventListener('click',()=>homeNotice.requestStart(()=>navigate('select')));
    } else {
      hideBoot();
      shell.innerHTML=`
        <header class="select-top"><button class="back-home" type="button" aria-label="返回首頁"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10"/></svg><span>首頁</span></button><h1 class="sr-only">選擇你的對手</h1></header>
        <div class="opponent-picker"></div>
        <div class="challenge-controls"><section class="difficulty-section" aria-labelledby="difficulty-heading"><h2 id="difficulty-heading" class="sr-only">挑戰難度</h2><div class="difficulty-options" role="group" aria-label="選擇難度"></div></section>
        <div class="select-bottom"><button class="primary challenge-button" type="button">開始挑戰 <span aria-hidden="true">↗</span></button></div></div>`;
      const updateDifficulty=()=>{
        shell.querySelectorAll<HTMLButtonElement>('[data-difficulty]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.difficulty===difficulty)));
        shell.querySelector('.challenge-button')!.setAttribute('aria-label',`開始挑戰${encounter(stage).name}・${DIFFICULTIES[difficulty].name}`);
      };
      for(const [id,setting] of Object.entries(DIFFICULTIES)) {
        const button=document.createElement('button');button.type='button';button.dataset.difficulty=id;
        button.innerHTML=`<span class="difficulty-pips" aria-hidden="true">${'◆'.repeat(id==='easy'?1:id==='normal'?2:3)}</span><span class="difficulty-word">${setting.name}</span>`;
        button.addEventListener('click',()=>{
          difficulty=parseDifficulty(id);updateDifficulty();
          const url=new URL(location.href);url.searchParams.set('difficulty',difficulty);history.replaceState(null,'',url);
        });shell.querySelector('.difficulty-options')!.append(button);
      }
      updateDifficulty();
      disposeSelection=mountOpponentCarousel(shell.querySelector('.opponent-picker')!,{
        selected:stage,
        onMoving:moving=>{(shell.querySelector('.challenge-button') as HTMLButtonElement).disabled=moving;},
        onSelect:nextStage=>{
          stage=nextStage;updateDifficulty();
          const url=new URL(location.href);url.searchParams.set('stage',stage);url.searchParams.set('difficulty',difficulty);
          history.replaceState(null,'',url);activeUrl=url.href;
        },
      });
      shell.querySelector('.back-home')!.addEventListener('click',()=>navigate('home'));
      shell.querySelector('.challenge-button')!.addEventListener('click',()=>navigate('team'));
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
    render(screen==='team'?'team':screen==='select'?'select':screen==='battle'||params.has('stage')||params.get('battle')==='1'?'battle':'home');
  };
  const onPopState=()=>{
    if(host.dataset.screen==='battle') {
      // Keep the live encounter intact while the same paused leave dialog is open.
      history.pushState(null,'',activeUrl);
      const dialog=host.querySelector<HTMLDialogElement>('dialog[open]');
      if(dialog){if(dialog.dispatchEvent(new Event('cancel',{cancelable:true})))dialog.close();}
      else (host.querySelector('[aria-label="返回選擇對手"]') as HTMLButtonElement)?.click();
      return;
    }
    readLocation();
  };
  window.addEventListener('popstate',onPopState);readLocation();
  return ()=>{window.removeEventListener('popstate',onPopState);disposeBattle?.();audioSession.dispose();disposeSelection?.();host.replaceChildren();};
}
