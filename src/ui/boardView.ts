import {WEN_ART} from '../content/wenArt';
import {clearWenCache,paintWenSkill,paintGiftOrb,wenPortrait,type WenImages} from './wenPresentation';
import {clearMiaoCache,paintMiaoSkill,miaoPortrait,type MiaoImages} from './miaoPresentation';
import {paintHanSkill,paintHanPortrait,hanPortrait,paintHanIngot,paintHanSeal,clearHanCache,type HanImages} from './hanPresentation';
import {MIAO_ART,MIAO_DIALOGUE} from '../content/miaoArt';
import {HAN_ART,HAN_DIALOGUE} from '../content/hanArt';
import {CAI_ART} from '../content/caiArt';
import {XU_ART} from '../content/xuArt';
import {CHARACTER_NAMES} from '../content/characterNames';
import {clearCaiCache,paintCaiSkill,caiPortrait,type CaiImages} from './caiPresentation';
import {clearXuCache,paintXuSkill,xuPortrait,type XuImages} from './xuPresentation';
import {clearSpriteCache,keyedSprite} from './keyedSprite';
import {clearOrbCache} from '../orbs/drawOrb';
import {teamSlot} from './battleTeamLayout';
import {bindSkillPress} from './skillPress';
import {playerImage,portraitReady,clearPlayerPortraitCache} from './playerPortrait';
import {PLAYER_ABILITIES} from '../content/playerAbilities';
import {castPlayerSkill,skillUnavailable} from '../core/battle/playerSkills';
import {skillRemaining} from '../core/team/abilities';
import './playerSkills.css';
import { normalizeTeam, playerMember, type PlayerId } from '../content/playerRoster';
import { enemyForecast, type EnemyForecast } from '../core/battle/forecast';
import { summarizeBattle } from '../core/battle/summary';
import { latestHealthEvent, playerEvents, counterEvent, enemyEvents, phaseHealingEvent, eventSummary, CATEGORY_NAMES, eventAmount, type BattleEvent, type PendingEvent } from '../core/battle/events';
import { renderCombatReport } from './combatReport';
import './combatReport.css';
import { DIFFICULTIES, type Difficulty } from '../core/battle/difficulty';
import {paintShenSkill} from './shenPresentation';
import { paintBattleEnding, type EndingStats } from './battleEnding';
import { BattleAudio } from '../audio/battleAudio';
import { paintSkillEffect } from './skillEffects';
import { createBattle, playerRound, enemyAction, spawnObstacles, moveDuration, enterNextPhase, convertCityOrbs, shuffleCrowdBoard, packSuitcase, lureHearts, lureHeartCount, sealPriceTags, recolorFormula, shuffleLeopard, sortClassroom, moonGlow, dropIngots, sealInk, bossName, sceneName, actionName, TUNING, type StageId, type Battle, type Round } from '../core/battle/round';
import { nextExpression, type Expression, type Portraits } from "./portraitRig";
import { renderScale } from "./renderScale";
import { paintBattleStage, paintBattleControls, paintBattleIdentity, paintBattleTitle, paintBattleTeam, paintBattlePlayerHp, paintVitalBar, paintBoardTrim, paintBattleBanner } from "./battlePresentation";
import { beginGesture, moveGesture, type Gesture } from "../core/board/gesture";
import {
  COLS,
  MOVE_TIME_MS,
  ROWS,
  findMatchedMask,
  generateOpeningBoard,
  getOrb,
  resolveBoard,
  type Board,
  type Cell,
  type OrbKind,
  type ResolveWave,
} from "../core/board";
import { createMulberry32 } from "../core/rng";
import { drawOrbShape } from "../orbs/drawOrb";
import { GAME_IMAGES } from "../content/gameImages";
import { hideBoot, setBootProgress, showBoot } from "./boot";

const GAME_W = 390;
const GAME_H = 844;
const CELL = 60;
const BOARD_LEFT = (GAME_W - COLS * CELL) / 2;
const BOARD_TOP = 428;
const SLIDE_MS = 110;
const PHASE_MS = {
  flash: 260,
  holes: 20,
  fallen: 200,
  filled: 180,
} as const;

type ResolvePhase = keyof typeof PHASE_MS;

type ResolvePlay = {
  waves: ResolveWave[];
  waveIndex: number;
  phase: ResolvePhase;
  phaseEndsAt: number;
  finalBoard: Board;
  totalCombo: number;
};

type Slide = {
  kind: OrbKind;
  fromCol: number;
  fromRow: number;
  toCol: number;
  toRow: number;
  startedAt: number;
};

type CombatPlay = { round: Round; phase: 'player' | 'counter' | 'windup' | 'impact'; healing: number; endsAt: number; duration: number; damage: number; aerial: boolean };

type Runtime = {
  wen:WenImages;
  han:HanImages;
  miao:MiaoImages;
  miaoPlan:{row:number;col:number}[]|null;
  cai:CaiImages;
  xu:XuImages;
  suitcasePlan:ReturnType<typeof packSuitcase>|null;
  icePlan:ReturnType<typeof lureHearts>|null;
  team:PlayerId[];
  stageId:StageId;
  shenSuitPortrait:HTMLImageElement;
  shenChamber:HTMLImageElement;
  shenOcean:HTMLImageElement;
  shenBackground:HTMLImageElement;
  shenPortrait:HTMLImageElement;
  cityAdvisor:HTMLImageElement;
  cityBackground:HTMLImageElement;
  cityBodies:{suit:HTMLImageElement;crown:HTMLImageElement};
  phaseTransition:{endsAt:number}|null;
  audio: BattleAudio;
  endingStats: EndingStats;
  events: BattleEvent[];
  battle: Battle;
  combat: CombatPlay | null;
  debug: boolean;
  board: Board;
  renderScale: number;
  seed: number;
  dragging: boolean;
  lastCell: Cell | null;
  swapped: boolean;
  moveEndsAt: number;
  locked: boolean;
  status: string;
  lastCombo: number;
  reducedMotion: boolean;
  pointerX: number;
  pointerY: number;
  slides: Slide[];
  resolvePlay: ResolvePlay | null;
  hint: string;
  hintUntil: number;
  gesture: Gesture | null;
  turn: number;
  paused: boolean;
  pausedAt: number;
  look: 'baseline' | 'balanced' | 'crisp';
  plaque: HTMLImageElement;
  background: HTMLImageElement;
  reference: HTMLImageElement;
  expression: Expression;
  portraits: Portraits;
  boss: HTMLImageElement;
  previewStartedAt: number | null;
};

export type BattleViewOptions = { stage: StageId; difficulty: Difficulty; team?:readonly string[]; audioContext?:()=>AudioContext|null; onReturn: () => void };
function openingSeed(): number {
  const raw = new URLSearchParams(location.search).get('seed');
  if (raw !== null && /^\d+$/.test(raw)) return Number(raw);
  try { return crypto.getRandomValues(new Uint32Array(1))[0]!; }
  catch { return Math.floor(Math.random() * 2 ** 32); }
}

export function mountBoardView(host: HTMLElement, options: BattleViewOptions): () => void {
  showBoot("載入戰場", 45);
  const lifetime = new AbortController();
  const openingSeedValue = openingSeed();
  let disposed = false;
  let frame = 0;
  let renderedFrames = 0;
  const canvas = document.createElement("canvas");canvas.dataset.battle = "true";
  const dpr = renderScale(GAME_W, GAME_W, window.devicePixelRatio || 1);
  canvas.width = Math.round(GAME_W * dpr);
  canvas.height = Math.round(GAME_H * dpr);
  canvas.style.maxWidth = "100%";
  canvas.style.maxHeight = "100%";
  canvas.style.touchAction = "none";
  canvas.setAttribute("aria-label", `${CHARACTER_NAMES[options.stage]}，三人隊伍，六乘五符石盤，按住拖曳交換，第一次交換後五秒結算`);
  canvas.setAttribute("role", "img");
  host.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas unavailable");
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const runtime: Runtime = {
    wen:{question:new Image(),actions:new Image(),expressions:new Image(),props:new Image(),background:new Image()},
    han:{rally:new Image(),hall:new Image(),background:new Image(),chamber:new Image(),actions:new Image(),expressions:new Image(),props:new Image()},
    miao:{inquiry:new Image(),stream:new Image(),actions:new Image(),props:new Image(),background:new Image(),streamRoom:new Image()},
    miaoPlan:null,
    cai:{pointing:new Image(),actions:new Image(),expressions:new Image(),props:new Image(),background:new Image(),mountain:new Image(),crowd:new Image(),arrows:new Image()},
    xu:{actions:new Image(),props:new Image()},
    suitcasePlan:null,
    icePlan:null,
    team:normalizeTeam(options.team),
    stageId:options.stage,
    shenSuitPortrait:new Image(),
    shenChamber:new Image(),
    shenOcean:new Image(),
    shenBackground:new Image(),
    shenPortrait:new Image(),
    cityAdvisor:new Image(),
    cityBackground:new Image(),
    cityBodies:{suit:new Image(),crown:new Image()},
    phaseTransition:null,
    audio: new BattleAudio(options.audioContext),
    endingStats: {bestCombo:0,healing:0},
    events: [],
    battle: createBattle(options.stage, options.difficulty,options.team??normalizeTeam(undefined)), combat: null,
    debug: import.meta.env.DEV && new URLSearchParams(location.search).get('debug') === '1',
    board: generateOpeningBoard(createMulberry32(openingSeedValue)).board,
    renderScale: dpr,
    seed: openingSeedValue,
    dragging: false,
    lastCell: null,
    swapped: false,
    moveEndsAt: 0,
    locked: false,
    status: "拖曳符石",
    lastCombo: 0,
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    pointerX: 0,
    pointerY: 0,
    slides: [],
    resolvePlay: null,
    hint: "",
    hintUntil: 0,
    gesture: null,
    turn: 0,
    paused: false,
    pausedAt: 0,
    look: new URLSearchParams(window.location.search).get('look') === 'baseline' ? 'baseline' : new URLSearchParams(window.location.search).get('look') === 'crisp' ? 'crisp' : 'balanced',
    plaque: load(GAME_IMAGES.plaque),
    background: new Image(),
    reference: load(GAME_IMAGES.atlas),
    expression: "idle",
    portraits: {
      idle: new Image(),
      attack: new Image(),
      forceful: new Image(),
    },
    previewStartedAt: null,
    boss: new Image(),
  };
  runtime.team.forEach(id=>{playerImage(id);void portraitReady(id).then(()=>hudCache.clear()).catch(()=>{});});
  deal(runtime);
  // An actual button supports keyboard and assistive technology independently of canvas.
  const muteButton=document.createElement('button');muteButton.type='button';
  Object.assign(muteButton.style,{position:'fixed',zIndex:'2',padding:'0',border:'2px solid #dfb65b',borderRadius:'8px',background:'linear-gradient(#452951,#160d25)',color:'#fff1bc',fontWeight:'900',cursor:'pointer',touchAction:'manipulation'});
  const updateMute=()=>{
    muteButton.textContent=runtime.audio.muted?'靜音':'音效';
    muteButton.setAttribute('aria-label',runtime.audio.muted?'開啟音效':'關閉音效');
    muteButton.setAttribute('aria-pressed',String(runtime.audio.muted));
    muteButton.title=runtime.audio.muted?'開啟音效':'關閉音效';
  };
  updateMute();host.appendChild(muteButton);
  muteButton.addEventListener('click',()=>{runtime.audio.setMuted(!runtime.audio.muted);updateMute();});
  const retryButton=document.createElement('button');retryButton.type='button';retryButton.textContent='再戰同一局';
  const freshButton=document.createElement('button');freshButton.type='button';freshButton.textContent='換個盤面再戰';
  for(const button of [retryButton,freshButton]) {
    button.hidden=true;
    Object.assign(button.style,{position:'fixed',zIndex:'2',padding:'0',border:'2px solid #dfb65b',borderRadius:'10px',background:'linear-gradient(#78502d,#30203c)',color:'#fff1bc',fontWeight:'900',cursor:'pointer',touchAction:'manipulation'});
    host.appendChild(button);
  }
  retryButton.addEventListener('click',()=>{if(isEnding(runtime)){deal(runtime);}});
  freshButton.addEventListener('click',()=>{if(isEnding(runtime)){runtime.seed++;deal(runtime);}});
  const returnButton=document.createElement('button');returnButton.type='button';returnButton.textContent='選擇對手';
  returnButton.setAttribute('aria-label','返回選擇對手');
  Object.assign(returnButton.style,{position:'fixed',zIndex:'2',padding:'0',border:'1px solid #d9b761',borderRadius:'7px',background:'#291b38',color:'#ffefbe',fontWeight:'900',cursor:'pointer',touchAction:'manipulation'});
  host.appendChild(returnButton);
  const leaveDialog=document.createElement('dialog');leaveDialog.className='leave-dialog';
  leaveDialog.setAttribute('aria-labelledby','leave-title');
  leaveDialog.innerHTML='<p class="eyebrow">LEAVE ENCOUNTER</p><h2 id="leave-title">返回選擇對手？</h2><p>本場戰鬥將結束。你可以隨時重新挑戰。</p><div class="dialog-actions"><button type="button" data-stay>繼續戰鬥</button><button type="button" data-leave>放棄本場並返回</button></div>';
  host.appendChild(leaveDialog);
  let resumeAfterDialog=false;
  const closeDialog=()=>{leaveDialog.close();if(resumeAfterDialog&&runtime.paused)togglePause();resumeAfterDialog=false;returnButton.focus();};
  leaveDialog.querySelector('[data-stay]')!.addEventListener('click',closeDialog);
  leaveDialog.addEventListener('cancel',event=>{event.preventDefault();closeDialog();});
  leaveDialog.querySelector('[data-leave]')!.addEventListener('click',()=>{leaveDialog.close();options.onReturn();});
  returnButton.addEventListener('click',()=>{
    if(isEnding(runtime)){options.onReturn();return;}
    if(runtime.dragging)finishMove(runtime, runtime.paused ? runtime.pausedAt : performance.now());
    resumeAfterDialog=!runtime.paused;
    if(!runtime.paused)togglePause();
    leaveDialog.showModal();
    (leaveDialog.querySelector('[data-stay]') as HTMLButtonElement).focus();
  });
  const reportButton=document.createElement('button');reportButton.type='button';reportButton.textContent='戰況紀錄';reportButton.setAttribute('aria-label','查看本場戰況紀錄');
  Object.assign(reportButton.style,{position:'fixed',zIndex:'2',padding:'0',border:'1px solid #d5b36f',borderRadius:'7px',background:'linear-gradient(#47304e,#1c142b)',color:'#fff1bf',fontWeight:'800',cursor:'pointer',touchAction:'manipulation'});
  host.appendChild(reportButton);
  const reportDialog=document.createElement('dialog');reportDialog.className='combat-report';reportDialog.setAttribute('aria-labelledby','combat-report-title');host.appendChild(reportDialog);
  let resumeAfterReport=false;
  const closeReport=()=>{reportDialog.close();if(resumeAfterReport&&runtime.paused)togglePause();resumeAfterReport=false;reportButton.focus();};
  reportDialog.addEventListener('cancel',event=>{event.preventDefault();closeReport();});
  reportButton.addEventListener('click',()=>{
    if(runtime.dragging)finishMove(runtime,runtime.paused?runtime.pausedAt:performance.now());
    resumeAfterReport=!runtime.paused&&!isEnding(runtime);
    if(resumeAfterReport)togglePause();
    renderCombatReport(reportDialog,runtime.events,forecastForRuntime(runtime));
    reportDialog.querySelector('[data-close-report]')!.addEventListener('click',closeReport,{once:true});
    reportDialog.showModal();(reportDialog.querySelector('[data-close-report]') as HTMLButtonElement).focus();
  });
  const skillBusy=()=>runtime.paused||runtime.locked||runtime.dragging||runtime.resolvePlay!==null||runtime.combat!==null||runtime.phaseTransition!==null||runtime.previewStartedAt!==null||runtime.battle.outcome!=='playing'||reportDialog.open||leaveDialog.open;
  const tooltip=document.createElement('div');tooltip.className='player-skill-tooltip';tooltip.id='player-skill-tooltip';tooltip.setAttribute('role','tooltip');tooltip.hidden=true;host.append(tooltip);
  let tooltipOwner:HTMLButtonElement|null=null;
  const hideInfo=()=>{tooltip.hidden=true;tooltipOwner?.removeAttribute('aria-describedby');tooltipOwner=null;};
  const showInfo=(id:PlayerId,button:HTMLButtonElement)=>{
    if(skillBusy())return;hideInfo();tooltipOwner=button;button.setAttribute('aria-describedby',tooltip.id);
    const ability=PLAYER_ABILITIES[id],reason=skillUnavailable(runtime.battle,runtime.board,id);
    tooltip.replaceChildren();const title=document.createElement('strong');title.textContent=ability.name;
    const detail=document.createElement('p');detail.textContent=ability.description;
    const state=document.createElement('small');state.textContent=`冷卻 ${ability.cooldown} 回合 · ${reason||'短按施放，長按只查看'}`;tooltip.append(title,detail,state);tooltip.hidden=false;
    const r=button.getBoundingClientRect(),b=tooltip.getBoundingClientRect();tooltip.style.left=`${Math.max(8,Math.min(innerWidth-b.width-8,r.left+r.width/2-b.width/2))}px`;
    tooltip.style.top=`${Math.max(8,Math.min(innerHeight-b.height-8,r.top-b.height-8))}px`;
  };
  const castSkill=(id:PlayerId)=>{
    if(skillBusy())return;
    const result=castPlayerSkill(runtime.battle,runtime.board,id,createMulberry32(`skill-${runtime.seed}-${runtime.battle.turn}-${id}`));
    if(!result.event){runtime.hint=result.reason;runtime.hintUntil=performance.now()+1200;return;}
    runtime.battle=result.battle;runtime.board=result.board;appendEvents(runtime,[result.event]);runtime.endingStats.healing+=result.event.effect==='heal'?result.event.amount:0;
    runtime.hint=`${PLAYER_ABILITIES[id].name}！${result.event.effect==='heal'?` +${result.event.amount.toLocaleString('en-US')}`:' 已生效'}`;runtime.hintUntil=performance.now()+1600;
    runtime.audio.play(result.event.effect==='heal'?'heal':'player-hit');hudCache.clear();bannerCache=null;
  };
  const skillButtons=runtime.team.map(id=>{const button=document.createElement('button');button.type='button';button.className='player-skill-button';button.dataset.playerSkill=id;button.setAttribute('aria-keyshortcuts','F1');button.setAttribute('aria-description','短按施放，長按或 F1 查看說明');host.append(button);return button;});
  const skillPresses=skillButtons.map((button,i)=>bindSkillPress(button,{busy:skillBusy,cast:()=>castSkill(runtime.team[i]!),show:()=>showInfo(runtime.team[i]!,button),hide:hideInfo}));
  let resumePointer:number|null=null;
  const pauseResume=document.createElement('button');pauseResume.type='button';pauseResume.className='pause-resume-surface';pauseResume.setAttribute('aria-label','觸碰畫面繼續遊戲');pauseResume.hidden=true;host.append(pauseResume);
  pauseResume.addEventListener('pointerdown',event=>{if(!event.isPrimary||!runtime.paused)return;event.preventDefault();event.stopPropagation();resumePointer=event.pointerId;pauseResume.setPointerCapture(event.pointerId);togglePause();});
  const endResume=(event:PointerEvent)=>{if(resumePointer!==event.pointerId)return;event.preventDefault();event.stopPropagation();resumePointer=null;if(pauseResume.hasPointerCapture(event.pointerId))pauseResume.releasePointerCapture(event.pointerId);pauseResume.hidden=true;};
  pauseResume.addEventListener('pointerup',endResume);pauseResume.addEventListener('pointercancel',endResume);
  pauseResume.addEventListener('click',event=>{event.preventDefault();if(event.detail===0&&runtime.paused){togglePause();pauseResume.hidden=true;}});
  let lostContext=false;
  const resize = () => {
    skillPresses.forEach(press=>press.cancel());
    const rect=canvas.getBoundingClientRect();const cssScale=rect.width/GAME_W;
    Object.assign(muteButton.style,{left:`${rect.left+134*cssScale}px`,top:`${rect.top+8*cssScale}px`,width:`${44*cssScale}px`,height:`${28*cssScale}px`,fontSize:`${11*cssScale}px`});
    for(const [button,y,h] of [[retryButton,694,39],[freshButton,742,37]] as const) {
      Object.assign(button.style,{left:`${rect.left+42*cssScale}px`,top:`${rect.top+y*cssScale}px`,width:`${306*cssScale}px`,height:`${h*cssScale}px`,fontSize:`${16*cssScale}px`});
    }
    Object.assign(returnButton.style,{left:`${rect.left+(isEnding(runtime)?42:183)*cssScale}px`,top:`${rect.top+(isEnding(runtime)?788:8)*cssScale}px`,width:`${(isEnding(runtime)?306:59)*cssScale}px`,height:`${(isEnding(runtime)?34:28)*cssScale}px`,fontSize:`${(isEnding(runtime)?14:10)*cssScale}px`});
    Object.assign(reportButton.style,{left:`${rect.left+(isEnding(runtime)?14:12)*cssScale}px`,top:`${rect.top+(isEnding(runtime)?8:802)*cssScale}px`,width:`${(isEnding(runtime)?99:78)*cssScale}px`,height:`${32*cssScale}px`,fontSize:`${11*cssScale}px`});
    skillButtons.forEach((button,i)=>{const slot=teamSlot(i);Object.assign(button.style,{left:`${rect.left+slot.x*cssScale}px`,top:`${rect.top+slot.y*cssScale}px`,width:`${slot.width*cssScale}px`,height:`${slot.height*cssScale}px`,fontSize:`${10*cssScale}px`,paddingTop:`${39*cssScale}px`,borderWidth:`${2*cssScale}px` });button.style.setProperty('--skill-label-top',`${41*cssScale}px`);});
    const scale = renderScale(rect.width, GAME_W, window.devicePixelRatio || 1);
    const width = Math.round(GAME_W * scale);
    const height = Math.round(GAME_H * scale);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width; canvas.height = height;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      runtime.renderScale = scale;
    }
  };
  resize();
  const observer = new ResizeObserver(resize);observer.observe(canvas);
  canvas.addEventListener('contextlost',event=>{event.preventDefault();lostContext=true;if(!runtime.paused)togglePause();},{signal:lifetime.signal});
  canvas.addEventListener('contextrestored',()=>{
    clearSpriteCache();clearPlayerPortraitCache();clearOrbCache();clearWenCache();clearMiaoCache();clearCaiCache();clearXuCache();clearHanCache();
    hudCache.clear();stageCache.clear();endingCache=null;bannerCache=null;
    lostContext=false;resize();runtime.audio.setPaused(runtime.paused);
  },{signal:lifetime.signal});
  window.addEventListener("resize", resize, {signal:lifetime.signal});

  const toLocal = (event: PointerEvent): { x: number; y: number } => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * GAME_W,
      y: ((event.clientY - rect.top) / rect.height) * GAME_H,
    };
  };
  const cellAt = (x: number, y: number, clampToBoard = false): Cell | null => {
    const col = Math.floor((x - BOARD_LEFT) / CELL);
    const row = Math.floor((y - BOARD_TOP) / CELL);
    if (col >= 0 && col < COLS && row >= 0 && row < ROWS) {
      return { col, row };
    }
    if (!clampToBoard) return null;
    if (
      x < BOARD_LEFT - CELL ||
      x > BOARD_LEFT + COLS * CELL + CELL ||
      y < BOARD_TOP - CELL ||
      y > BOARD_TOP + ROWS * CELL + CELL
    ) {
      return null;
    }
    return {
      col: Math.min(COLS - 1, Math.max(0, col)),
      row: Math.min(ROWS - 1, Math.max(0, row)),
    };
  };

  const point = (x: number, y: number) => ({ x: (x - BOARD_LEFT) / CELL, y: (y - BOARD_TOP) / CELL });
  const togglePause = () => {
    const now = performance.now();
    if (!runtime.paused) { runtime.pausedAt = now; runtime.paused = true; runtime.audio.setPaused(true); }
    else {
      const elapsed = now - runtime.pausedAt;
      if (runtime.gesture?.deadline != null) runtime.gesture.deadline += elapsed;
      if (runtime.moveEndsAt) runtime.moveEndsAt += elapsed;
      if (runtime.resolvePlay) runtime.resolvePlay.phaseEndsAt += elapsed;
      if (runtime.combat) runtime.combat.endsAt += elapsed;
      if(runtime.phaseTransition)runtime.phaseTransition.endsAt+=elapsed;
      if (runtime.previewStartedAt !== null) runtime.previewStartedAt += elapsed;
      runtime.slides.forEach(slide => { slide.startedAt += elapsed; });
      runtime.paused = false;runtime.audio.setPaused(false);
    }
  };
  canvas.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || runtime.gesture) return;
    event.preventDefault();
    runtime.audio.unlock();
    if(isEnding(runtime)) return;
    const { x, y } = toLocal(event);
    if (hit(x, y, 336, 6, 46, 30)) { togglePause(); return; }
    if (runtime.paused) return;
    if (hit(x,y,86,8,44,28) && !runtime.locked) { runtime.seed++; deal(runtime); return; }
    if (runtime.battle.outcome !== 'playing') return;
    if (runtime.locked) return;
    if (runtime.debug && hit(x,y,248,6,84,30)) { runtime.previewStartedAt = null; runtime.expression = nextExpression(runtime.expression); return; }
    if (runtime.debug && hit(x,y,8,735,374,102)) { runtime.previewStartedAt = performance.now(); runtime.expression = 'idle'; return; }
    if (runtime.previewStartedAt !== null) return;
    const cell = cellAt(x, y);
    if (!cell || (runtime.battle.seals??[]).some(seal=>seal.col===cell.col&&seal.row===cell.row)) return;
    canvas.setPointerCapture(event.pointerId);
    runtime.gesture = beginGesture(event.pointerId, point(x, y), moveDuration(runtime.battle));
    runtime.dragging = true;
    runtime.lastCell = cell;
    runtime.swapped = false;
    runtime.pointerX = x;
    runtime.pointerY = y;
    runtime.slides = [];
    runtime.moveEndsAt = 0;
    runtime.status = "移動後開始計時";
  });

  const movePointer = (event: PointerEvent) => {
    const gesture = runtime.gesture;
    if (!gesture || gesture.pointerId !== event.pointerId || runtime.paused || runtime.locked) return;
    const { x, y } = toLocal(event);
    const now = performance.now();
    const sealed=new Set((runtime.battle.seals??[]).map(cell=>`${cell.col},${cell.row}`));
    const result = moveGesture(runtime.board, gesture, point(x, y), now,cell=>sealed.has(`${cell.col},${cell.row}`));
    if (result.expired) { finishMove(runtime, now); return; }
    let previous = gesture.cell;
    // Retire any old destination animation touched by this move, including reversals.
    for (const next of result.path) {
      runtime.slides = runtime.slides.filter(slide =>
        !(slide.toCol === next.col && slide.toRow === next.row) &&
        !(slide.toCol === previous.col && slide.toRow === previous.row));
      const displaced = getOrb(result.board, previous.col, previous.row);
      if (displaced && !runtime.reducedMotion && result.path.length === 1) {
        runtime.slides.push({kind: displaced, fromCol: next.col, fromRow: next.row,
          toCol: previous.col, toRow: previous.row, startedAt: now});
      }
      previous = next;
    }
    runtime.board = result.board;
    runtime.gesture = result.gesture;
    runtime.lastCell = result.gesture.cell;
    runtime.swapped = result.gesture.swaps > 0;
    runtime.moveEndsAt = result.gesture.deadline ?? 0;
    runtime.pointerX = BOARD_LEFT + result.gesture.point.x * CELL;
    runtime.pointerY = BOARD_TOP + result.gesture.point.y * CELL;
    runtime.status = runtime.swapped ? "轉珠中" : "移動後開始計時";
  };
  canvas.addEventListener("pointermove", event => {
    const samples = event.getCoalescedEvents?.() ?? [];
    for (const sample of samples) movePointer(sample);
    movePointer(event);
  });
  const endDrag = (event: PointerEvent): void => {
    if (runtime.gesture?.pointerId !== event.pointerId) return;
    if (!runtime.paused && event.type === "pointerup") movePointer(event);
    if (runtime.dragging) finishMove(runtime, runtime.paused ? runtime.pausedAt : performance.now());
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("lostpointercapture", endDrag);
  window.addEventListener("blur", () => { if (runtime.dragging) finishMove(runtime); }, {signal:lifetime.signal});
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && !runtime.paused) togglePause();
  }, {signal:lifetime.signal});
  window.addEventListener('game:orientation-blocked',()=>{if(document.documentElement.dataset.portraitBlocked==='true'&&!runtime.paused)togglePause();},{signal:lifetime.signal});
  if(document.documentElement.dataset.portraitBlocked==='true'&&!runtime.paused)togglePause();
  // Development-only snapshot for repeatable browser acceptance, never exposed in production.
  if (import.meta.env.DEV) Object.defineProperty(canvas, "__boardSnapshot", { value: () => ({
    disposed, renderedFrames, cells: runtime.board.cells.map(row => row.slice()), turn: runtime.turn,
    dragging: runtime.dragging, deadline: runtime.moveEndsAt, locked: runtime.locked,
    paused: runtime.paused, combo: runtime.lastCombo, cell: runtime.lastCell,
    transitioning:runtime.phaseTransition!==null,
    ending: isEnding(runtime), endingStats: {...runtime.endingStats}, seed: runtime.seed,
    team:[...runtime.team],partyPortraitsReady:runtime.team.every(id=>playerImage(id).complete&&playerImage(id).naturalWidth>0),party:runtime.battle.party?structuredClone(runtime.battle.party):null,audio: runtime.audio.snapshot(),
    forecast: forecastForRuntime(runtime), events: runtime.events.map(event=>({...event})),
    moveDuration: moveDuration(runtime.battle), obstacles: runtime.board.cells.flat().filter(k=>k==='OBSTACLE').length,
    combatAction: runtime.combat?.round.action ?? null, battle: structuredClone(runtime.battle), combatPhase: runtime.combat?.phase ?? null, debug: runtime.debug,
    expression: runtime.expression, previewing: runtime.previewStartedAt !== null,
    artReady: stageArtReady(runtime),
  }) });

  const loop = (now: number): void => {
    if(disposed)return;
    if(lostContext){frame=requestAnimationFrame(loop);return;}
    // Canvas context restoration resets transforms even when CSS/backing dimensions are unchanged.
    ctx.setTransform(canvas.width/GAME_W,0,0,canvas.height/GAME_H,0,0);
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.filter='none';
    renderedFrames++;
    if (stageArtReady(runtime)) hideBoot();
    else setBootProgress(70, "載入戰場");
    if (!runtime.paused && runtime.dragging && !runtime.locked && runtime.moveEndsAt > 0 && now >= runtime.moveEndsAt) {
      finishMove(runtime, now);
    }
    if (!runtime.paused) {
      tickResolve(runtime, now);
      tickCombat(runtime, now);
      if(runtime.phaseTransition && now>=runtime.phaseTransition.endsAt) {
        const before=runtime.battle;runtime.battle=enterNextPhase(runtime.battle);
        runtime.endingStats.healing+=runtime.battle.playerHp-before.playerHp;
        const recovery=phaseHealingEvent(before,runtime.battle);if(recovery)appendEvents(runtime,[recovery]);
        runtime.phaseTransition=null;runtime.locked=false;runtime.expression='idle';runtime.audio.play('heal');
      }
      if (runtime.previewStartedAt !== null) {
        const elapsed = now - runtime.previewStartedAt;
        runtime.expression = elapsed < 300 ? 'idle' : elapsed < 1000 ? 'attack' : elapsed < 1800 ? 'forceful' : 'idle';
        if (elapsed >= 1800) runtime.previewStartedAt = null;
      }
    }
    skillButtons.forEach((button,i)=>{
      const id=runtime.team[i]!,reason=skillUnavailable(runtime.battle,runtime.board,id),remaining=skillRemaining(runtime.battle.party,id,runtime.battle.turn);
      const stateKey=[skillBusy(),reason,remaining,runtime.battle.outcome,runtime.phaseTransition!==null].join('|');
      if(button.dataset.stateKey===stateKey)return;button.dataset.stateKey=stateKey;
      if(skillBusy())skillPresses[i]!.cancel();
      button.hidden=runtime.battle.outcome!=='playing'||runtime.phaseTransition!==null;button.disabled=skillBusy();
      const label=`${PLAYER_ABILITIES[id].name}\n${remaining?`冷卻 ${remaining}`:reason?'暫不可用':'技能可用'}`;
      if(button.textContent!==label)button.textContent=label;button.dataset.ready=String(!reason&&!skillBusy());
      button.setAttribute('aria-label',`${playerMember(id).name}・${playerMember(id).variant}・${PLAYER_ABILITIES[id].name}，${skillBusy()?'演出或暫停中':reason||'可施放'}`);
    });
    pauseResume.hidden=(!runtime.paused&&resumePointer===null)||reportDialog.open||leaveDialog.open;
    reportButton.hidden=runtime.phaseTransition!==null;
    const showEnding=isEnding(runtime)&&!runtime.paused;
    if(retryButton.hidden===showEnding) {
      retryButton.hidden=!showEnding;freshButton.hidden=!showEnding;
      resize();

      const buttonColor=runtime.battle.outcome==='won'?'linear-gradient(#78502d,#30203c)':'linear-gradient(#613266,#25152f)';
      retryButton.style.background=buttonColor;freshButton.style.background=buttonColor;
    }
    const accessibleLabel=showEnding?`${runtime.battle.outcome==='won'?'戰鬥勝利':'挑戰失敗'}，${bossName(runtime.battle)}，戰鬥 ${runtime.battle.turn} 回合，最高 ${runtime.endingStats.bestCombo} Combo。${endingSummaryLabel(runtime)}可選再戰同一局、換個盤面再戰或返回選擇對手。`:`${bossName(runtime.battle)}，${DIFFICULTIES[runtime.battle.difficulty].name}難度，${sceneName(runtime.battle)}，三人隊伍，六乘五符石盤，按住拖曳交換，第一次交換後開始計時${runtime.battle.englishTurns?'。英文遮蔽一回合，八格仍顯示公民屬性標籤':''}`;
    const lastHealth=latestHealthEvent(runtime.events);
    const readableLabel=accessibleLabel+`。敵人提示：${forecastForRuntime(runtime).name}，${forecastForRuntime(runtime).timing}`+(lastHealth?`。最近戰況：${eventSummary(lastHealth)}`:'');
    if(canvas.getAttribute('aria-label')!==readableLabel)canvas.setAttribute('aria-label',readableLabel);
    paint(ctx, runtime, runtime.paused ? runtime.pausedAt : now);
    if(runtime.phaseTransition)paintPhaseTransition(ctx,runtime,runtime.paused?runtime.pausedAt:now);
    if (runtime.paused) {
      ctx.fillStyle = "rgba(7,3,18,.8)"; ctx.fillRect(0, 48, GAME_W, GAME_H - 48);
      ctx.fillStyle = "#ffe7a0"; ctx.font = "bold 26px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("已暫停", GAME_W / 2, GAME_H / 2);
      ctx.font = "14px sans-serif"; ctx.fillText("觸碰畫面繼續", GAME_W / 2, GAME_H / 2 + 32);
      ctx.textAlign = "left";
    }
    frame=requestAnimationFrame(loop);
  };
  frame=requestAnimationFrame(loop);
  return () => {
    if(disposed)return;
    disposed=true;cancelAnimationFrame(frame);observer.disconnect();lifetime.abort();
    if(runtime.gesture&&canvas.hasPointerCapture(runtime.gesture.pointerId))canvas.releasePointerCapture(runtime.gesture.pointerId);
    runtime.audio.dispose();endingCache=null;bannerCache=null;hudCache.clear();stageCache.clear();
    if(leaveDialog.open)leaveDialog.close();if(reportDialog.open)reportDialog.close();skillPresses.forEach(press=>press.dispose());
    for(const node of [canvas,muteButton,retryButton,freshButton,returnButton,leaveDialog,reportButton,reportDialog,tooltip,pauseResume,...skillButtons])node.remove();
  };
}

function load(src: string): HTMLImageElement {
  const img = new Image();
  img.src = src;
  return img;
}

function loadStageArt(runtime: Runtime): void {
  if(runtime.stageId==='xu'){
    if(!runtime.background.src)runtime.background.src=GAME_IMAGES.xu.background;
    if(!runtime.boss.src)runtime.boss.src=GAME_IMAGES.xu.body;
    if(!runtime.portraits.idle.src)runtime.portraits.idle.src=GAME_IMAGES.xu.idle;
    if(!runtime.portraits.attack.src)runtime.portraits.attack.src=GAME_IMAGES.xu.attack;
    if(!runtime.portraits.forceful.src)runtime.portraits.forceful.src=GAME_IMAGES.xu.forceful;
  }
  if(runtime.stageId==='chiang'){
    if(!runtime.cityBackground.src)runtime.cityBackground.src=GAME_IMAGES.chiang.background;
    if(!runtime.cityBodies.suit.src)runtime.cityBodies.suit.src=GAME_IMAGES.chiang.suit;
    if(!runtime.cityBodies.crown.src)runtime.cityBodies.crown.src=GAME_IMAGES.chiang.crown;
  }
}

function deal(runtime: Runtime): void {
  loadStageArt(runtime);
  if(runtime.stageId==='wen')for(const key of Object.keys(WEN_ART) as (keyof WenImages)[])if(!runtime.wen[key].src)runtime.wen[key].src=WEN_ART[key];
  if(runtime.stageId==='han')for(const key of Object.keys(HAN_ART) as (keyof HanImages)[])if(!runtime.han[key].src)runtime.han[key].src=HAN_ART[key];
  if(runtime.stageId==='miao')for(const key of Object.keys(MIAO_ART) as (keyof MiaoImages)[])if(!runtime.miao[key].src)runtime.miao[key].src=MIAO_ART[key];
  if(runtime.stageId==='cai')for(const key of Object.keys(CAI_ART) as (keyof CaiImages)[])if(!runtime.cai[key].src)runtime.cai[key].src=CAI_ART[key];
  if(runtime.stageId==='xu')for(const key of Object.keys(XU_ART) as (keyof XuImages)[])if(!runtime.xu[key].src)runtime.xu[key].src=XU_ART[key];
  runtime.suitcasePlan=null;runtime.icePlan=null;runtime.miaoPlan=null;
  if(runtime.stageId==='chiang'&&!runtime.cityAdvisor.src)runtime.cityAdvisor.src=GAME_IMAGES.chiang.advisor;
  // Decode Shen's large artwork only when this character is selected.
  if(runtime.stageId==='shen'&&!runtime.shenPortrait.src){runtime.shenPortrait.src=GAME_IMAGES.shen.rallySpeaker;runtime.shenBackground.src=GAME_IMAGES.shen.plaza;runtime.shenOcean.src=GAME_IMAGES.shen.ocean;runtime.shenSuitPortrait.src=GAME_IMAGES.shen.suitPortrait;runtime.shenChamber.src=GAME_IMAGES.shen.chamber;}
  runtime.audio.stop();runtime.audio.newEncounter();runtime.audio.unlock();
  endingCache=null;
  runtime.endingStats={bestCombo:0,healing:0};runtime.events=[];
  const generated = generateOpeningBoard(createMulberry32(runtime.seed));
  runtime.board = generated.board;
  runtime.battle = createBattle(runtime.stageId, runtime.battle.difficulty,runtime.team,runtime.seed); runtime.phaseTransition=null;runtime.combat = null; runtime.expression = 'idle';
  runtime.gesture = null;
  runtime.dragging = false;
  runtime.lastCell = null;
  runtime.swapped = false;
  runtime.moveEndsAt = 0;
  runtime.locked = false;
  runtime.previewStartedAt = null;
  runtime.turn = 0;
  runtime.lastCombo = 0;
  runtime.slides = [];
  runtime.resolvePlay = null;
  runtime.hint = "";
  runtime.hintUntil = 0;
  runtime.status = "拖曳符石";
}

function finishMove(runtime: Runtime, now = performance.now()): void {
  runtime.gesture = null;
  runtime.dragging = false;
  runtime.moveEndsAt = 0;
  runtime.slides = [];
  runtime.lastCell = null;
  if (!runtime.swapped) {
    runtime.status = "無移動，不消耗回合";
    runtime.hint = "沒有移動";
    runtime.hintUntil = now + 900;
    return;
  }
  runtime.swapped = false;
  runtime.turn++;
  const result = resolveBoard(
    runtime.board,
    createMulberry32(`r-${runtime.seed}-${runtime.turn}`),
  );
  runtime.lastCombo = result.totalCombo;
  runtime.endingStats.bestCombo=Math.max(runtime.endingStats.bestCombo,result.totalCombo);
  if (result.waves.length === 0) {
    runtime.board = result.board;
    beginCombat(runtime, [], now);
    runtime.status = "沒有消除";
    runtime.hint = "沒有消除：橫／直連 3 顆以上";
    runtime.hintUntil = now + 1600;
    return;
  }
  runtime.audio.play('match');
  runtime.locked = true;
  runtime.status = `Combo ${result.totalCombo}`;
  runtime.board = result.waves[0]?.before ?? result.board;
  runtime.resolvePlay = {
    waves: result.waves,
    waveIndex: 0,
    phase: "flash",
    phaseEndsAt: now + phaseMs(runtime, "flash"),
    finalBoard: result.board,
    totalCombo: result.totalCombo,
  };
}

function summarizeCombos(waves: ResolveWave[], totalCombo: number): string {
  const orbs = waves.reduce(
    (sum, wave) => sum + wave.groups.reduce((n, group) => n + group.cells.length, 0),
    0,
  );
  const longest = waves.reduce(
    (max, wave) => Math.max(max, ...wave.groups.map((group) => group.cells.length)),
    0,
  );
  return `Combo ${totalCombo} · 最長 ${longest}連 · 共 ${orbs} 顆`;
}

function phaseMs(runtime: Runtime, phase: ResolvePhase): number {
  return runtime.reducedMotion ? Math.min(80, PHASE_MS[phase]) : PHASE_MS[phase];
}

function tickResolve(runtime: Runtime, now: number): void {
  const play = runtime.resolvePlay;
  if (!play || now < play.phaseEndsAt) return;
  const wave = play.waves[play.waveIndex];
  if (!wave) {
    runtime.board = play.finalBoard;
    runtime.resolvePlay = null;
    beginCombat(runtime, play.waves, now);
    runtime.hint = summarizeCombos(play.waves, play.totalCombo);
    runtime.hintUntil = now + 1400;
    return;
  }
  if (play.phase === "flash") {
    runtime.board = wave.cleared;
    play.phase = "holes";
    play.phaseEndsAt = now + phaseMs(runtime, "holes");
    return;
  }
  if (play.phase === "holes") {
    runtime.board = wave.fallen;
    play.phase = "fallen";
    play.phaseEndsAt = now + phaseMs(runtime, "fallen");
    return;
  }
  if (play.phase === "fallen") {
    runtime.board = wave.filled;
    play.phase = "filled";
    play.phaseEndsAt = now + phaseMs(runtime, "filled");
    return;
  }
  const nextIndex = play.waveIndex + 1;
  const nextWave = play.waves[nextIndex];
  if (!nextWave) {
    runtime.board = play.finalBoard;
    runtime.resolvePlay = null;
    beginCombat(runtime, play.waves, now);
    runtime.hint = summarizeCombos(play.waves, play.totalCombo);
    runtime.hintUntil = now + 1400;
    return;
  }
  runtime.audio.play('match');
  play.waveIndex = nextIndex;
  play.phase = "flash";
  play.phaseEndsAt = now + phaseMs(runtime, "flash");
  runtime.board = nextWave.before;
}

function beginCombat(runtime: Runtime, waves: ResolveWave[], now: number): void {
  const before=runtime.battle;
  const round = playerRound(before, waves, runtime.board);
  runtime.battle = round.battle;
  runtime.endingStats.healing+=round.healing;appendEvents(runtime,playerEvents(round,waves,before));
  if(round.damage>0) runtime.audio.play('player-hit');
  if(round.healing>0) runtime.audio.play('heal');
  runtime.expression = 'idle'; runtime.locked = true;
  runtime.combat = {round,phase:'player',healing:0,endsAt:now+420,duration:420,damage:round.damage,aerial:false};
}
function tickCombat(runtime: Runtime, now: number): void {
  const play=runtime.combat;
  if(!play || now<play.endsAt) return;
  if(play.phase==='player'&&play.round.counterDamage>0) {
    const counter=counterEvent(play.round);if(counter)appendEvents(runtime,[counter]);
    play.phase='counter';play.duration=650;play.endsAt=now+650;runtime.audio.play('counter-impact');return;
  }
  if(play.phase==='player'||play.phase==='counter') {
    if(runtime.battle.transitionPending) {
      runtime.combat=null;runtime.phaseTransition={endsAt:now+2200};runtime.audio.play('charge-windup');return;
    }
    if(runtime.battle.outcome!=='playing') {runtime.audio.finishEncounter();runtime.audio.play(runtime.battle.outcome==='won'?'won':'lost'); runtime.combat=null; runtime.locked=false; return; }
    if(play.round.action==='suitcase')runtime.suitcasePlan=packSuitcase(runtime.board,createMulberry32(`suitcase-${runtime.seed}-${runtime.turn}`));
    if(play.round.action==='ice')runtime.icePlan=lureHearts(runtime.board,createMulberry32(`ice-${runtime.seed}-${runtime.turn}`),lureHeartCount(runtime.battle));
    const miaoRng=()=>createMulberry32(`miao-${play.round.action}-${runtime.seed}-${runtime.turn}`);
    const hanRng=()=>createMulberry32(`han-${play.round.action}-${runtime.seed}-${runtime.turn}`);
    if(play.round.action==='moon')runtime.miaoPlan=moonGlow(runtime.board,hanRng()).cells;
    if(play.round.action==='fortune')runtime.miaoPlan=dropIngots(runtime.board,hanRng()).cells;
    if(play.round.action==='ink')runtime.miaoPlan=sealInk(runtime.board,hanRng());
    if(play.round.action==='audit')runtime.miaoPlan=sealPriceTags(runtime.board,miaoRng());
    if(play.round.action==='formula')runtime.miaoPlan=recolorFormula(runtime.board,miaoRng(),runtime.battle.lastKind??'WOOD').cells;
    if(play.round.action==='leopard')runtime.miaoPlan=shuffleLeopard(runtime.board,miaoRng()).cells;
    if(play.round.action==='applause')runtime.miaoPlan=lureHearts(runtime.board,miaoRng(),6).cells;
    play.aerial=play.round.action==='normal'&&runtime.battle.boosted;
    play.phase='windup';play.duration=runtime.stageId==='han'||runtime.stageId==='miao'||runtime.stageId==='cai'||runtime.stageId==='wen'||runtime.stageId==='xu'?(play.round.action==='suitcase'||play.round.action==='ice'||play.round.action==='google'||play.round.action==='leopard'||play.round.action==='bull'?1300:play.round.action==='normal'?650:1050):play.round.action==='ultimate'||play.round.action==='charge'||play.round.action==='alarm'?1000:play.round.action==='ocean'?1600:play.round.action==='shock'||play.round.action==='convert'?700:500;if(runtime.stageId==='han')play.duration=1100;play.endsAt=now+play.duration;
    runtime.expression=play.round.action==='normal'?'attack':'forceful';
    if(play.round.action!=='none')runtime.audio.play(`${play.round.action}-windup`);
  } else if(play.phase==='windup') {
    const before=runtime.battle;
    const result=enemyAction(before,play.round.action);
    appendEvents(runtime,enemyEvents(before,result.battle,play.round.action,result.damage));
    play.healing=Math.max(0,result.battle.bossHp-before.bossHp);
    if(play.round.action!=='none')runtime.audio.play(`${play.round.action}-impact`);
    runtime.battle=result.battle;play.damage=result.damage;play.phase='impact';
    if(play.round.action==='suitcase'&&runtime.battle.outcome==='playing'&&runtime.suitcasePlan)runtime.board=runtime.suitcasePlan.board;
    if(play.round.action==='ice'&&runtime.battle.outcome==='playing'&&runtime.icePlan)runtime.board=runtime.icePlan.board;
    if(play.round.action==='gift'&&runtime.battle.outcome==='playing')runtime.board=spawnObstacles(runtime.board,createMulberry32(`gift-${runtime.seed}-${runtime.turn}`),DIFFICULTIES[runtime.battle.difficulty].obstacles).board;
    if(play.round.action==='ocean'&&runtime.battle.outcome==='playing')runtime.board=shuffleCrowdBoard(runtime.board,createMulberry32(`ocean-${runtime.seed}-${runtime.turn}`));
    if(play.round.action==='convert'&&runtime.battle.outcome==='playing')runtime.board=convertCityOrbs(runtime.board);
    if(runtime.stageId==='han'&&runtime.battle.outcome==='playing'){
      const rng=createMulberry32(`han-${play.round.action}-${runtime.seed}-${runtime.turn}`);
      if(play.round.action==='moon'){const changed=moonGlow(runtime.board,rng);runtime.board=changed.board;runtime.miaoPlan=changed.cells;}
      if(play.round.action==='fortune'){const dropped=dropIngots(runtime.board,rng);runtime.board=dropped.board;runtime.miaoPlan=dropped.cells;}
      if(play.round.action==='ink'){const seals=sealInk(runtime.board,rng);runtime.miaoPlan=seals;runtime.battle={...runtime.battle,seals,sealTurns:1};}
      if(play.round.action==='bull')runtime.board=shuffleCrowdBoard(runtime.board,rng);
    }
    if(runtime.stageId==='miao'&&runtime.battle.outcome==='playing'){
      const rng=createMulberry32(`miao-${play.round.action}-${runtime.seed}-${runtime.turn}`);
      if(play.round.action==='audit'){const seals=sealPriceTags(runtime.board,rng);runtime.miaoPlan=seals;runtime.battle={...runtime.battle,seals,sealTurns:1};}
      if(play.round.action==='formula'){const changed=recolorFormula(runtime.board,rng,runtime.battle.lastKind??'WOOD');runtime.board=changed.board;runtime.miaoPlan=changed.cells;}
      if(play.round.action==='leopard'){const moved=shuffleLeopard(runtime.board,rng);runtime.board=moved.board;runtime.miaoPlan=moved.cells;}
      if(play.round.action==='applause'){const hearts=lureHearts(runtime.board,rng,6);runtime.board=hearts.board;runtime.miaoPlan=hearts.cells;runtime.battle={...runtime.battle,seals:hearts.cells,sealTurns:1};}
      if(play.round.action==='google')runtime.board=sortClassroom(runtime.board);
    }
    play.duration=runtime.stageId==='cai'||runtime.stageId==='wen'||runtime.stageId==='xu'?(play.round.action==='suitcase'||play.round.action==='ice'?950:650):play.round.action==='shock'||play.round.action==='ultimate'?600:play.round.action==='ocean'?900:330;if(runtime.stageId==='han')play.duration=1100;if(runtime.stageId==='miao')play.duration=900;play.endsAt=now+play.duration;
    if(play.round.action==='shock' && result.battle.outcome==='playing') {
      runtime.board=spawnObstacles(runtime.board,createMulberry32(`skill-${runtime.seed}-${runtime.turn}`),DIFFICULTIES[runtime.battle.difficulty].obstacles).board;
    }
  } else {
    if(runtime.battle.outcome!=='playing'){runtime.audio.finishEncounter();runtime.audio.play(runtime.battle.outcome==='won'?'won':'lost');}
    runtime.combat=null;runtime.locked=false;runtime.expression='idle';
  }
}

function hit(x: number, y: number, bx: number, by: number, bw: number, bh: number): boolean {
  return x >= bx && x <= bx + bw && y >= by && y <= by + bh;
}

function appendEvents(runtime:Runtime,events:PendingEvent[]):void {
  for(const event of events)runtime.events.push({...event,id:runtime.events.length+1});
}
function forecastForRuntime(runtime:Runtime):EnemyForecast {
  const play=runtime.combat;
  const forecast=enemyForecast(runtime.battle,play?{phase:play.phase,action:play.round.action,damage:play.damage,healing:play.healing,counterDamage:play.round.counterDamage}:null);
  if(play?.aerial&&play.round.action==='normal')forecast.name='空戰突襲';
  return forecast;
}
let bannerCache:{key:string;surface:HTMLCanvasElement}|null=null;
function paintForecast(ctx:CanvasRenderingContext2D,runtime:Runtime):void {
  const forecast=forecastForRuntime(runtime);
  const last=latestHealthEvent(runtime.events,'player');
  const receipt=last?`上次${CATEGORY_NAMES[last.category]} ${eventAmount(last)}`:'';
  const key=[...Object.values(runtime.cai).map(ready),...Object.values(runtime.han).map(ready),...Object.values(runtime.miao).map(ready),...Object.values(runtime.wen).map(ready),...Object.values(runtime.xu).map(ready),runtime.combat?.aerial,runtime.battle.boosted,runtime.battle.vowTarget,runtime.battle.vowResult,runtime.combat?.phase,runtime.combat?.round.action,runtime.renderScale,runtime.stageId,runtime.battle.phase,runtime.expression,JSON.stringify(forecast),receipt,ready(runtime.plaque),ready(runtime.shenPortrait),ready(runtime.shenSuitPortrait),...Object.values(runtime.cityBodies).map(ready),...Object.values(runtime.portraits).map(ready)].join(':');
  if(bannerCache?.key!==key){
    const surface=document.createElement('canvas');surface.width=Math.round(390*runtime.renderScale);surface.height=Math.round(109*runtime.renderScale);
    const painter=surface.getContext('2d');if(!painter)return;
    painter.scale(runtime.renderScale,runtime.renderScale);painter.translate(0,-735);
    paintBattleBanner(painter,runtime,forecast,receipt);bannerCache={key,surface};
  }
  ctx.drawImage(bannerCache.surface,0,735,390,109);
}

const hudCache = new Map<string, HTMLCanvasElement>();
let endingCache:{key:string;surface:HTMLCanvasElement}|null=null;
function isEnding(runtime:Runtime):boolean {return runtime.battle.outcome!=='playing'&&runtime.combat===null&&runtime.resolvePlay===null&&runtime.phaseTransition===null;}
function paint(ctx: CanvasRenderingContext2D, runtime: Runtime, now: number): void {
  if(isEnding(runtime)) {
    const key=[...Object.values(runtime.cai).map(ready),...Object.values(runtime.han).map(ready),...Object.values(runtime.miao).map(ready),...Object.values(runtime.wen).map(ready),...Object.values(runtime.xu).map(ready),runtime.combat?.aerial,runtime.battle.boosted,runtime.battle.vowTarget,runtime.battle.vowResult,runtime.combat?.phase,runtime.combat?.round.action,runtime.stageId,runtime.battle.difficulty,ready(runtime.shenSuitPortrait),ready(runtime.shenChamber),ready(runtime.shenPortrait),ready(runtime.shenBackground),runtime.battle.counterReady,runtime.battle.englishTurns,runtime.battle.phase,...Object.values(runtime.cityBodies).map(ready),runtime.renderScale,runtime.events.length,runtime.battle.outcome,runtime.battle.turn,runtime.battle.bossHp,runtime.endingStats.bestCombo,runtime.endingStats.healing,ready(runtime.background),...Object.values(runtime.portraits).map(ready)].join(':');
    if(endingCache?.key!==key) {
      const surface=document.createElement('canvas');surface.width=Math.round(GAME_W*runtime.renderScale);surface.height=Math.round(GAME_H*runtime.renderScale);
      const painter=surface.getContext('2d');
      if(painter) {painter.scale(runtime.renderScale,runtime.renderScale);paintBattleEnding(painter,runtime.battle,runtime.endingStats,runtime.portraits,runtime.stageId==='han'?(runtime.battle.phase===2&&ready(runtime.han.chamber)?runtime.han.chamber:runtime.han.background):runtime.stageId==='miao'?(runtime.battle.phase===2&&ready(runtime.miao.streamRoom)?runtime.miao.streamRoom:runtime.miao.background):runtime.stageId==='cai'?runtime.cai.background:runtime.stageId==='wen'?runtime.wen.background:runtime.stageId==='shen'?(runtime.battle.phase===1?runtime.shenChamber:runtime.shenBackground):runtime.stageId==='chiang'?runtime.cityBackground:runtime.background,runtime.stageId==='han'?hanPortrait(runtime.han,runtime.battle)??undefined:runtime.stageId==='miao'?miaoPortrait(runtime.miao,runtime.battle)??undefined:runtime.stageId==='cai'?caiPortrait(runtime.cai,runtime.battle)??undefined:runtime.stageId==='wen'?wenPortrait(runtime.wen,runtime.battle)??undefined:runtime.stageId==='xu'?xuPortrait(runtime.xu,runtime.battle)??undefined:runtime.stageId==='shen'?(runtime.battle.phase===1?runtime.shenSuitPortrait:runtime.shenPortrait):runtime.stageId==='chiang'?runtime.cityBodies[runtime.battle.phase===1?'suit':'crown']:undefined,runtime.events);endingCache={key,surface};}
    }
    if(endingCache)ctx.drawImage(endingCache.surface,0,0,GAME_W,GAME_H);
    return;
  }
  ctx.save();
  if(runtime.combat && !runtime.reducedMotion && runtime.combat.phase==='player' && runtime.combat.damage>0) {
    const t=Math.max(0,(runtime.combat.endsAt-now)/420);
    ctx.translate(Math.sin(now*.09)*2*t,0);
  }
  paintStage(ctx, runtime);ctx.restore();
  if(runtime.stageId==='han' && !(runtime.combat && (runtime.combat.phase==='windup'||runtime.combat.phase==='impact'))) {
    paintHanPortrait(ctx,runtime.han,runtime.battle,runtime.combat?.round.action??'none',false,now,'idle');
  }
  const key = [...Object.values(runtime.cai).map(ready),...Object.values(runtime.han).map(ready),...Object.values(runtime.miao).map(ready),...Object.values(runtime.wen).map(ready),...Object.values(runtime.xu).map(ready),runtime.combat?.aerial,runtime.battle.boosted,runtime.battle.vowTarget,runtime.battle.vowResult,runtime.combat?.phase,runtime.combat?.round.action,runtime.stageId,runtime.battle.difficulty,ready(runtime.shenSuitPortrait),ready(runtime.shenChamber),ready(runtime.shenPortrait),ready(runtime.shenBackground),runtime.battle.counterReady,runtime.battle.englishTurns,runtime.battle.phase,runtime.battle.phaseTurn,runtime.battle.charging,...Object.values(runtime.cityBodies).map(ready),runtime.renderScale, runtime.expression, runtime.paused, runtime.team.join(','), runtime.lastCombo, runtime.debug, runtime.battle.turn, runtime.battle.shield, runtime.battle.outcome, runtime.battle.shortMoveTurns,runtime.battle.sealTurns,runtime.battle.trimTurns,(runtime.battle.seals??[]).length, runtime.board.cells.flat().filter(k=>k==='OBSTACLE').length, ready(runtime.plaque), ready(runtime.reference), ...Object.values(runtime.portraits).map(ready)].join(":");
  let hud = hudCache.get(key);
  if (!hud) {
    hud = document.createElement("canvas"); hud.width = Math.round(GAME_W * runtime.renderScale); hud.height = Math.round(GAME_H * runtime.renderScale);
    const painter = hud.getContext("2d");
    if (!painter) return;
    painter.scale(runtime.renderScale, runtime.renderScale);
    paintBattleControls(painter, runtime);
    paintBattleIdentity(painter, runtime);
    paintBattleTitle(painter, runtime);
    paintBattleTeam(painter, runtime);

    paintBoardTrim(painter, runtime);
    if (hudCache.size >= 3) hudCache.clear();
    hudCache.set(key, hud);
  }
  ctx.drawImage(hud, 0, 0, GAME_W, GAME_H);
  if(runtime.stageId==='han' && runtime.combat && (runtime.combat.phase==='windup'||runtime.combat.phase==='impact')) {
    paintHanPortrait(ctx,runtime.han,runtime.battle,runtime.combat.round.action,true,now,runtime.combat.phase);
  }
  paintBoard(ctx, runtime, now);
  paintCombat(ctx, runtime, now);
  paintForecast(ctx,runtime);
}

const stageCache = new Map<string, HTMLCanvasElement>();
function paintStage(ctx: CanvasRenderingContext2D, runtime: Runtime): void {
  const key = [...Object.values(runtime.cai).map(ready),...Object.values(runtime.han).map(ready),...Object.values(runtime.miao).map(ready),...Object.values(runtime.wen).map(ready),...Object.values(runtime.xu).map(ready),runtime.combat?.aerial,runtime.battle.boosted,runtime.battle.vowTarget,runtime.battle.vowResult,runtime.combat?.phase,runtime.combat?.round.action,runtime.stageId,runtime.battle.difficulty,ready(runtime.shenSuitPortrait),ready(runtime.shenChamber),ready(runtime.shenPortrait),ready(runtime.shenBackground),runtime.battle.counterReady,runtime.battle.englishTurns,runtime.battle.phase,ready(runtime.cityAdvisor),ready(runtime.cityBackground),...Object.values(runtime.cityBodies).map(ready),runtime.look, runtime.renderScale, runtime.expression, ready(runtime.background), ready(runtime.boss), ...Object.values(runtime.portraits).map(ready)].join(":");
  let surface = stageCache.get(key);
  if (!surface) {
    surface = document.createElement("canvas"); surface.width = Math.round(GAME_W * runtime.renderScale); surface.height = Math.round(GAME_H * runtime.renderScale);
    const painter = surface.getContext("2d");
    if (!painter) return;
    painter.scale(runtime.renderScale, runtime.renderScale); paintBattleStage(painter, runtime);
    if (stageCache.size >= 3) stageCache.clear();
    stageCache.set(key, surface);
  }
  ctx.drawImage(surface, 0, 0, GAME_W, GAME_H);
}

function cellCenter(col: number, row: number): { x: number; y: number } {
  return {
    x: BOARD_LEFT + col * CELL + CELL / 2,
    y: BOARD_TOP + row * CELL + CELL / 2,
  };
}

function arcPoint(
  fromCol: number,
  fromRow: number,
  toCol: number,
  toRow: number,
  t: number,
): { x: number; y: number } {
  const a = cellCenter(fromCol, fromRow);
  const b = cellCenter(toCol, toRow);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const bulge = 0.38 * len * Math.sin(Math.PI * t);
  return {
    x: a.x + dx * t + (-dy / len) * bulge,
    y: a.y + dy * t + (dx / len) * bulge,
  };
}

function paintBoard(ctx: CanvasRenderingContext2D, runtime: Runtime, now: number): void {
  runtime.slides = runtime.slides.filter((slide) => now - slide.startedAt < SLIDE_MS);
  const slidingTo = new Set(
    runtime.slides.map((slide) => `${slide.toCol},${slide.toRow}`),
  );
  const held = runtime.dragging ? runtime.lastCell : null;
  const heldKind = held ? getOrb(runtime.board, held.col, held.row) : null;
  const matchMask =
    runtime.resolvePlay?.phase === "flash"
      ? findMatchedMask(runtime.board)
      : null;
  const flashGroups = runtime.resolvePlay?.phase === "flash"
    ? runtime.resolvePlay.waves[runtime.resolvePlay.waveIndex]?.groups
    : null;
  const flashCells = new Set(
    flashGroups?.flatMap((group) => group.cells.map((cell) => `${cell.col},${cell.row}`)) ?? [],
  );

  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const cx = BOARD_LEFT + col * CELL;
      const cy = BOARD_TOP + row * CELL;
      ctx.fillStyle = (col + row) % 2 === 0 ? "#1c192b" : "#111422";
      ctx.beginPath();ctx.roundRect(cx+2,cy+2,CELL-4,CELL-4,7);ctx.fill();
      ctx.strokeStyle='rgba(195,187,231,.12)';ctx.lineWidth=.6;ctx.stroke();
      const matched = Boolean(matchMask?.[row]?.[col]);
      if (matched) {
        ctx.fillStyle = "rgba(255, 220, 90, 0.22)";
        ctx.fillRect(cx + 1, cy + 1, CELL - 2, CELL - 2);
      }
      if (held && col === held.col && row === held.row) {
        if (heldKind) {
          ctx.globalAlpha = 0.32;
          drawOrbShape(ctx, heldKind, cx + CELL / 2, cy + CELL / 2, 27);
          ctx.globalAlpha = 1;
        }
        continue;
      }
      if (slidingTo.has(`${col},${row}`)) continue;
      const phase = runtime.resolvePlay?.phase;
      if (phase === "fallen" || phase === "filled") continue;
      const kind = getOrb(runtime.board, col, row);
      if (!kind) continue;
      const flashing = flashCells.has(`${col},${row}`);
      const radius = flashing ? 25 + Math.sin(now / 45) * 3 : 27;
      if (flashing) ctx.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(now / 70));
      if(kind==='OBSTACLE'&&runtime.stageId==='wen')paintGiftOrb(ctx,runtime.wen,cx+CELL/2,cy+CELL/2,radius);
      else if(kind==='OBSTACLE'&&runtime.stageId==='han')paintHanIngot(ctx,runtime.han,cx+CELL/2,cy+CELL/2,radius);
      else drawOrbShape(ctx, kind, cx + CELL / 2, cy + CELL / 2, radius);
      if((runtime.battle.seals??[]).some(seal=>seal.col===col&&seal.row===row)){
        if(runtime.stageId==='han')paintHanSeal(ctx,cx+CELL/2,cy+CELL/2);
        else {ctx.save();ctx.fillStyle='#ffd76a';ctx.fillRect(cx+CELL-18,cy+6,12,8);ctx.restore();}
      }
      ctx.globalAlpha = 1;
    }
  }

  const animation = runtime.resolvePlay;
  const wave = animation?.waves[animation.waveIndex];
  if (animation && wave && (animation.phase === "fallen" || animation.phase === "filled")) {
    const duration = phaseMs(runtime, animation.phase);
    const progress = Math.max(0, Math.min(1, 1 - (animation.phaseEndsAt - now) / duration));
    const eased = runtime.reducedMotion ? 1 : 1 - (1 - progress) ** 3;
    ctx.save();
    ctx.beginPath(); ctx.rect(BOARD_LEFT, BOARD_TOP, COLS * CELL, ROWS * CELL); ctx.clip();
    for (let col = 0; col < COLS; col++) {
      const survivors: {kind: OrbKind; row: number}[] = [];
      for (let row = 0; row < ROWS; row++) {
        const kind = getOrb(wave.cleared, col, row);
        if (kind) survivors.push({kind, row});
      }
      const empty = ROWS - survivors.length;
      survivors.forEach((orb, i) => {
        const target = empty + i;
        const row = animation.phase === "fallen" ? orb.row + (target - orb.row) * eased : target;
        const center = cellCenter(col, row); drawOrbShape(ctx, orb.kind, center.x, center.y, 27);
      });
      if (animation.phase === "filled") for (let row = 0; row < empty; row++) {
        const kind = getOrb(wave.filled, col, row);
        if (!kind) continue;
        const center = cellCenter(col, row - empty * (1 - eased));
        drawOrbShape(ctx, kind, center.x, center.y, 27);
      }
    }
    ctx.restore();
  }

  for (const slide of runtime.slides) {
    const t = Math.min(1, (now - slide.startedAt) / SLIDE_MS);
    const p = arcPoint(slide.fromCol, slide.fromRow, slide.toCol, slide.toRow, t);
    drawOrbShape(ctx, slide.kind, p.x, p.y, 25);
  }

  if (held && heldKind) {
    drawOrbShape(ctx, heldKind, runtime.pointerX, runtime.pointerY, 28);
  }

  if(runtime.stageId==='shen'&&runtime.battle.englishTurns>0&&!runtime.resolvePlay) {
    const labels:Record<string,string>={FIRE:'發聲',WATER:'知情',WOOD:'參與',LIGHT:'問責',DARK:'監督',HEART:'照護',OBSTACLE:'障礙'};
    ctx.save();ctx.textAlign='center';ctx.textBaseline='alphabetic';
    for(const [i,[col,row]] of [[0,0],[2,0],[4,1],[1,2],[3,3],[5,4],[0,4],[5,2]].entries()){
      const kind=getOrb(runtime.board,col!,row!);if(!kind)continue;const x=BOARD_LEFT+(col!+.5)*CELL,y=BOARD_TOP+(row!+.5)*CELL;
      ctx.fillStyle='#192436';ctx.fillRect(x-17,y-18,34,34);ctx.font='900 23px sans-serif';ctx.fillStyle='#ecfbff';ctx.fillText(['A','B','C','D'][i%4]!,x,y+4);ctx.fillStyle='#192436';ctx.fillRect(x-21,y+12,42,15);ctx.font='900 10px sans-serif';ctx.fillStyle='#fff5d5';ctx.fillText(labels[kind]!,x,y+24);
    }ctx.restore();
  }

  if (flashGroups) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const group of flashGroups) {
      const avgCol =
        group.cells.reduce((sum, cell) => sum + cell.col, 0) / group.cells.length;
      const avgRow =
        group.cells.reduce((sum, cell) => sum + cell.row, 0) / group.cells.length;
      const x = BOARD_LEFT + (avgCol + 0.5) * CELL;
      const y = BOARD_TOP + (avgRow + 0.5) * CELL;
      ctx.font = "bold 22px sans-serif";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(40,10,0,0.85)";
      ctx.fillStyle = "#fff4c8";
      const label = `${group.cells.length}`;
      ctx.strokeText(label, x, y);
      ctx.fillText(label, x, y);
    }
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }

  if (runtime.dragging && runtime.moveEndsAt > now) {
    const remain = Math.max(0, runtime.moveEndsAt - now) / (runtime.gesture?.durationMs ?? MOVE_TIME_MS);
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(BOARD_LEFT, BOARD_TOP - 18, COLS * CELL, 14);
    ctx.fillStyle = "#ffd24a";
    ctx.fillRect(BOARD_LEFT, BOARD_TOP - 18, COLS * CELL * remain, 14);
  }

  const play = runtime.resolvePlay;
  if (play) {
    const wave = play.waves[play.waveIndex];
    const orbs = wave?.groups.reduce((n, group) => n + group.cells.length, 0) ?? 0;
    const longest = wave?.groups.reduce((n, group) => Math.max(n, group.cells.length), 0) ?? 0;
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(BOARD_LEFT, BOARD_TOP, COLS * CELL, 48);
    ctx.fillStyle = "#ffe38a";
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      `Combo ${wave?.comboAfter ?? play.totalCombo}`,
      BOARD_LEFT + (COLS * CELL) / 2,
      BOARD_TOP + 20,
    );
    ctx.fillStyle = "#fff";
    ctx.font = "bold 13px sans-serif";
    ctx.fillText(
      `最長 ${longest}連 · 本波 ${orbs} 顆`,
      BOARD_LEFT + (COLS * CELL) / 2,
      BOARD_TOP + 40,
    );
    ctx.textAlign = "left";
  } else if (runtime.hint && now < runtime.hintUntil) {
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    round(ctx, BOARD_LEFT + 16, BOARD_TOP + ROWS * CELL * 0.38, COLS * CELL - 32, 44, 8);
    ctx.fill();
    ctx.fillStyle = "#fff4cc";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(runtime.hint, BOARD_LEFT + (COLS * CELL) / 2, BOARD_TOP + ROWS * CELL * 0.38 + 28);
    ctx.textAlign = "left";
  }
}

function round(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function stageArtReady(runtime: Runtime): boolean {
  const images = runtime.stageId==='han' ? Object.values(runtime.han)
    : runtime.stageId==='miao' ? Object.values(runtime.miao)
    : runtime.stageId==='cai' ? Object.values(runtime.cai)
    : runtime.stageId==='wen' ? Object.values(runtime.wen)
    : runtime.stageId==='shen' ? [runtime.plaque,runtime.shenBackground,runtime.shenPortrait,runtime.shenSuitPortrait,runtime.shenChamber,runtime.shenOcean,runtime.reference]
    : runtime.stageId==='chiang' ? [runtime.plaque,runtime.cityBackground,runtime.reference,runtime.cityAdvisor,...Object.values(runtime.cityBodies)]
    : [runtime.plaque, runtime.background, runtime.reference, runtime.boss, ...Object.values(runtime.portraits), ...Object.values(runtime.xu)];
  const ok = images.every(ready);
  if (ok) hideBoot();
  return ok;
}

function ready(img: HTMLImageElement): boolean {
  return img.complete && img.naturalWidth > 0;
}

function paintCombat(ctx: CanvasRenderingContext2D, runtime: Runtime, now: number): void {
  const {battle,combat}=runtime;
  let shownBoss=battle.bossHp, shownPlayer=battle.playerHp;
  if(combat && !runtime.reducedMotion) {
    if(combat.phase==='player') {
      const remain=Math.max(0,Math.min(1,(combat.endsAt-now)/420));
      shownBoss+=Math.round(combat.round.damage*remain);
      shownPlayer-=Math.round(combat.round.healing*remain);
      shownPlayer+=combat.round.counterDamage;
    } else if(combat.phase==='counter') shownPlayer+=Math.round(combat.round.counterDamage*Math.max(0,Math.min(1,(combat.endsAt-now)/combat.duration)));
    else if(combat.phase==='impact') shownPlayer+=Math.round(combat.damage*Math.max(0,Math.min(1,(combat.endsAt-now)/combat.duration)));
  }
  paintVitalBar(ctx,22,305,346,14,'#f82435',`${battle.bossHp.toLocaleString('en-US')} / ${battle.bossMaxHp.toLocaleString('en-US')}`,shownBoss/battle.bossMaxHp);
  paintBattlePlayerHp(ctx,battle.playerHp,TUNING.playerHp,shownPlayer/TUNING.playerHp);
  if(battle.shield || (combat?.round.action==='defense' && combat.phase!=='player')) {
    ctx.save();ctx.strokeStyle='#69d7ff';ctx.lineWidth=2;
    ctx.shadowColor='#167dff';ctx.shadowBlur=runtime.reducedMotion?0:12;
    ctx.beginPath();ctx.moveTo(25,191);ctx.bezierCurveTo(12,278,98,302,195,303);
    ctx.bezierCurveTo(292,302,378,278,365,191);ctx.stroke();ctx.restore();
  }
  if(combat) {
    const defense=combat.round.action==='defense';
    if(combat.phase!=='player'&&combat.phase!=='counter') {
      if(battle.stage==='han')paintHanSkill(ctx,runtime.han,combat.round.action,1-(combat.endsAt-now)/combat.duration,runtime.reducedMotion,combat.phase,runtime.board,runtime.miaoPlan??[],battle.phase);
      else if(battle.stage==='miao')paintMiaoSkill(ctx,runtime.miao,combat.round.action,1-(combat.endsAt-now)/combat.duration,runtime.reducedMotion,combat.phase,runtime.board,runtime.miaoPlan??[],battle.phase);
      else if(battle.stage==='cai')paintCaiSkill(ctx,runtime.cai,combat.round.action,1-(combat.endsAt-now)/combat.duration,runtime.reducedMotion,combat.phase,runtime.board,runtime.icePlan?.cells??[]);
      else if(battle.stage==='xu')paintXuSkill(ctx,runtime.xu,combat.round.action,1-(combat.endsAt-now)/combat.duration,runtime.reducedMotion,combat.phase,combat.aerial);
      else if(battle.stage==='wen')paintWenSkill(ctx,runtime.wen,combat.round.action,1-(combat.endsAt-now)/combat.duration,runtime.reducedMotion,combat.phase,runtime.board,runtime.suitcasePlan?.cells??[]);
      else if(battle.stage==='shen')paintShenSkill(ctx,combat.round.action,1-(combat.endsAt-now)/combat.duration,runtime.reducedMotion,combat.phase,runtime.shenOcean);
      else paintSkillEffect(ctx,combat.round.action,1-(combat.endsAt-now)/combat.duration,runtime.reducedMotion,combat.phase);
    }
    if(combat.phase==='counter'){
      if(battle.stage==='miao')paintMiaoSkill(ctx,runtime.miao,'stamp',1-(combat.endsAt-now)/combat.duration,runtime.reducedMotion,'impact',runtime.board,runtime.miaoPlan??[],battle.phase);
      else if(battle.stage==='han')paintHanSkill(ctx,runtime.han,battle.phase===2?'ambush':'knee',1-(combat.endsAt-now)/combat.duration,runtime.reducedMotion,'impact',runtime.board,runtime.miaoPlan??[],battle.phase);
      else paintShenSkill(ctx,'counter',1,runtime.reducedMotion,'impact');
    }
    const label=combat.phase==='counter'?`反擊 −${combat.round.counterDamage.toLocaleString('en-US')}・${battle.stage==='han'?(battle.phase===2?'突襲':'膝蓋'):battle.stage==='miao'?'退件':'問 A 答 A+'}`:combat.phase==='player'?(combat.damage?`我方攻擊 −${combat.damage.toLocaleString('en-US')}`:'我方未造成傷害'):combat.phase==='windup'?actionName(battle,combat.round.action):combat.round.action==='heal'?`敵方回復 +${combat.healing.toLocaleString('en-US')}・生生有鮮乳`:combat.round.action==='cat'?`敵方回復 +${combat.healing.toLocaleString('en-US')}・貓奴召喚`:combat.round.action==='counter'?'問 A 答 A+・反擊待命':combat.round.action==='english'?'英文遮蔽・持續 1 次轉珠':combat.round.action==='charge'?'蓄力完成・下次敵方行動爆發':defense||combat.round.action==='hike'?'減傷／強化':(battle.stage==='wen'||battle.stage==='cai'||battle.stage==='han')&&!combat.damage?enemyForecast(battle,{phase:'impact',action:combat.round.action,damage:0,healing:combat.healing,counterDamage:0}).details[0]:`${combat.round.action==='normal'&&!combat.aerial?'普攻':'技能'} −${combat.damage.toLocaleString('en-US')}・${combat.aerial&&combat.round.action==='normal'?'空戰突襲':actionName(battle,combat.round.action)}`;
    if(combat.phase==='windup'||combat.phase==='counter') {
      paintSkillCallout(ctx,actionName(battle,combat.phase==='counter'?'counter':combat.round.action),Math.max(0,Math.min(1,1-(combat.endsAt-now)/combat.duration)),runtime.reducedMotion,combat.round.action==='captain'||combat.round.action==='captain-hit'||combat.round.action==='stand'||combat.round.action==='stand-hit'||combat.round.action==='ultimate'||combat.round.action==='alarm'||combat.round.action==='ocean');
    }
    const y=combat.phase==='player'?285:combat.phase==='windup'?350:389;
    ctx.save();ctx.textAlign='center';ctx.font=`900 ${label.length>20?14:label.length>10?17:21}px sans-serif`;ctx.lineWidth=4;ctx.strokeStyle='#200f32';ctx.fillStyle=defense?'#79dcff':'#fff0ac';
    if(combat.phase!=='windup'){ctx.strokeText(label,195,y);ctx.fillText(label,195,y);}
    if(combat.phase==='player' && combat.round.healing>0) {ctx.fillStyle='#7affaa';ctx.font='bold 15px sans-serif';ctx.fillText(`心珠回血 +${combat.round.healing.toLocaleString('en-US')}`,195,378);}
    if(combat.phase==='impact' && !runtime.reducedMotion) {
      const t=Math.max(0,(combat.endsAt-now)/combat.duration);ctx.globalAlpha=t*.3;
      ctx.fillStyle=defense?'#33aaff':'#ff497e';ctx.fillRect(16,395,360,25);
      ctx.globalAlpha=t;ctx.strokeStyle=defense?'#79dcff':'#fff0ac';ctx.lineWidth=2;
      for(let i=0;i<9;i++) {const a=i*Math.PI*2/9;ctx.beginPath();ctx.moveTo(195+Math.cos(a)*35,365+Math.sin(a)*16);ctx.lineTo(195+Math.cos(a)*(80+(1-t)*50),365+Math.sin(a)*40);ctx.stroke();}
    }
    ctx.restore();
  }

}

function endingSummaryLabel(runtime:Runtime):string {
  const summary=summarizeBattle(runtime.events);
  return `實際受傷 ${summary.damageTaken.toLocaleString('en-US')}。${summary.sources.slice(0,3).map(row=>`${CATEGORY_NAMES[row.category]} ${row.source} ${row.amount.toLocaleString('en-US')}，佔 ${row.percent}%`).join('。')}。心珠回血 ${summary.heartHealing}，技能回血 ${summary.skillHealing}，轉場回血 ${summary.phaseHealing}，敵方回血 ${summary.enemyHealing}。`;
}

function paintSkillCallout(ctx:CanvasRenderingContext2D,name:string,progress:number,reduced:boolean,ultimate:boolean):void {
  const entry=reduced?1:Math.min(1,progress/.18);
  const exit=reduced?1:Math.min(1,(1-progress)/.12);
  ctx.save();ctx.globalAlpha=Math.max(0,exit);ctx.translate(reduced?0:(1-entry)*90,0);
  const color=ultimate?'#ffae57':'#a8edff';
  const band=ctx.createLinearGradient(0,0,390,0);band.addColorStop(0,'rgba(15,4,32,.3)');band.addColorStop(.18,'rgba(15,4,32,.96)');band.addColorStop(.82,'rgba(15,4,32,.96)');band.addColorStop(1,'rgba(15,4,32,.3)');
  ctx.fillStyle=band;ctx.beginPath();ctx.moveTo(0,173);ctx.lineTo(390,157);ctx.lineTo(390,245);ctx.lineTo(0,261);ctx.closePath();ctx.fill();
  ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,173);ctx.lineTo(390,157);ctx.moveTo(0,261);ctx.lineTo(390,245);ctx.stroke();
  ctx.textAlign='center';ctx.fillStyle=color;ctx.font='900 12px sans-serif';ctx.fillText(ultimate?'必 殺 技 ・ 發 動':'敵 方 出 招',195,185);
  ctx.translate(195,220);const scale=reduced?1:1+(1-entry)*.16;ctx.scale(scale,scale);ctx.rotate(reduced?0:-.035);
  ctx.font=`900 ${name.length>12?25:name.length>8?30:36}px sans-serif`;ctx.lineJoin='round';ctx.lineWidth=7;ctx.strokeStyle='#120922';ctx.strokeText(name,0,0,350);
  const ink=ctx.createLinearGradient(0,-33,0,7);ink.addColorStop(0,'#fffef3');ink.addColorStop(.5,ultimate?'#ffe078':'#e6fcff');ink.addColorStop(1,color);ctx.fillStyle=ink;ctx.fillText(name,0,0,350);ctx.restore();
}

function shiftCopy(stage:Runtime['stageId']):{title:string;sub:string;lines:readonly string[];notes:readonly string[]} {
  if(stage==='han')return {title:'造勢收場',sub:'捲袖藍衫 → 議事金句',lines:[HAN_DIALOGUE.shift,'各位委員請就座。'],notes:['清除第一階段殘留效果','保留盤面與 HP，第二階段才算勝']};
  if(stage==='miao')return {title:'質詢下班',sub:'議場質詢 → 直播主場',lines:[MIAO_DIALOGUE.shift],notes:['清除標價與縮時','保留盤面與 HP，第二階段才算勝']};
  if(stage==='shen')return {title:'從議場到廣場',sub:'西裝立院篇 → 便服群眾篇',lines:['下一題，讓大家一起回答！'],notes:['保留盤面與目前 HP','清除狀態，群眾階段即將開始']};
  return {title:'真正的主場',sub:'西裝退場 · 王冠登場',lines:['市長的主場，現在才開始。'],notes:['保留盤面與 HP，回復最多 15%','清除負面狀態，皇冠階段即將開始']};
}

function shiftPortraits(runtime:Runtime):[(HTMLImageElement|HTMLCanvasElement)|null,(HTMLImageElement|HTMLCanvasElement)|null] {
  if(runtime.stageId==='han')return [runtime.han.rally,runtime.han.hall];
  if(runtime.stageId==='miao')return [runtime.miao.inquiry,runtime.miao.stream];
  if(runtime.stageId==='shen')return [keyedSprite(runtime.shenSuitPortrait),keyedSprite(runtime.shenPortrait)];
  if(runtime.stageId==='chiang')return [keyedSprite(runtime.cityBodies.suit),keyedSprite(runtime.cityBodies.crown)];
  return [null,null];
}

function drawWalker(ctx:CanvasRenderingContext2D,source:HTMLImageElement|HTMLCanvasElement|null,x:number,y:number,w:number,h:number,bob:number):void {
  if(!source)return;
  const sw=source instanceof HTMLImageElement?source.naturalWidth:source.width;
  const sh=source instanceof HTMLImageElement?source.naturalHeight:source.height;
  if(!sw||!sh)return;
  const scale=Math.min(w/sw,h/sh),dw=sw*scale,dh=sh*scale;
  ctx.drawImage(source,x+(w-dw)/2,y+h-dh+bob,dw,dh);
}

function paintPhaseTransition(ctx:CanvasRenderingContext2D,runtime:Runtime,now:number):void {
  const p=runtime.reducedMotion?1:Math.max(0,Math.min(1,1-(runtime.phaseTransition!.endsAt-now)/2200));
  const copy=shiftCopy(runtime.stageId);
  const [leaving,arriving]=shiftPortraits(runtime);
  const step=runtime.reducedMotion?0:Math.sin(p*Math.PI*8)*8;
  ctx.save();ctx.fillStyle='rgba(17,4,35,.94)';ctx.fillRect(0,0,390,844);
  ctx.fillStyle='#ffe5aa';ctx.font='bold 12px sans-serif';ctx.textAlign='right';ctx.fillText(runtime.paused?'繼續 ▶':'暫停 Ⅱ',374,28);
  ctx.textAlign='center';ctx.fillStyle='#ffe39b';ctx.font='900 28px sans-serif';ctx.fillText(copy.title,195,92);
  ctx.save();ctx.beginPath();ctx.rect(8,110,374,280);ctx.clip();
  drawWalker(ctx,leaving,24-p*36,118,156,250,step);
  drawWalker(ctx,arriving,198+(1-p)*96,118,156,250,-step);
  ctx.restore();
  ctx.save();ctx.translate(186,230);ctx.globalAlpha=Math.min(1,p*1.6);ctx.fillStyle='#f0c14a';
  ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(34,0);ctx.lineTo(0,18);ctx.lineTo(8,0);ctx.closePath();ctx.fill();ctx.restore();
  ctx.fillStyle='#e8bbff';ctx.font='900 16px sans-serif';ctx.fillText(copy.sub,195,414);
  ctx.fillStyle='#fff0dc';ctx.font='700 16px sans-serif';
  copy.lines.forEach((line,i)=>ctx.fillText(line,195,452+i*26));
  ctx.font='14px sans-serif';ctx.fillStyle='#d9c7ea';
  copy.notes.forEach((line,i)=>ctx.fillText(line,195,530+i*26));
  ctx.restore();
}
