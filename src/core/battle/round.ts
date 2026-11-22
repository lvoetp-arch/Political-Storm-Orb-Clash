import {queueEnemyAction,advanceEnemySelection,restartPhaseSelection,type EnemySelection} from './enemySelection';
import {createParty,specialtyMultiplier,wardMultiplier,type PartyState} from '../team/abilities';
import { DIFFICULTIES, difficultyHp, difficultyDamage, type Difficulty } from './difficulty';
import {CHARACTER_NAMES} from '../../content/characterNames';
import { cloneBoard, hasMatch, findOneMatchingMove, MOVE_TIME_MS, type Board, type OrbKind, type ResolveWave } from '../board';
import type { Rng } from '../rng/mulberry32';

/** Prototype tuning, deliberately separate from the approved skill design. */
export const TUNING = { bossHp: 1_250_000, playerHp: 238_560, memberAttack: 33_000, teamRecovery: 12_000, enemyDamage: 24_000, shockDamage: 28_000, ultimateDamage: 32_000, shortenedMoveMs: 3000, obstacleCount: 3, maxObstacles: 6 } as const;
export const SHEN_TUNING={suitHp:600_000,rallyHp:750_000,normalDamage:22_000,counterDamage:18_000,oceanDamage:42_000} as const;
export const MIAO_TUNING={suitHp:720_000,streamHp:880_000,mathDamage:18_500,stampCounter:19_000,lectureDamage:22_500,lectureHeal:15_000,googleDamage:43_000} as const;
export const HAN_TUNING={rallyHp:650_000,hallHp:800_000,bottleDamage:19_000,bottleHeal:8_000,kneeCounter:20_000,fortuneHeal:2_000,gavelDamage:23_000,ambushDamage:19_500,bullDamage:44_000} as const;
export type AttackKind = Exclude<OrbKind,'OBSTACLE'|'HEART'>;
export type StageId = 'xu' | 'chiang' | 'shen' | 'wen' | 'cai' | 'miao' | 'han';
export type Battle = { vowTarget?:number; vowResult?:'met'|'missed'; selection?:EnemySelection; party?:PartyState; stage:StageId; difficulty:Difficulty; phase:1|2; phaseTurn:number; bossMaxHp:number; damageDealt:number; transitionPending:boolean; charging:boolean; counterReady:boolean; englishTurns:number; bossHp: number; playerHp: number; turn: number; shield: boolean; boosted: boolean; shortMoveTurns: number; seals?:{row:number;col:number}[]; sealTurns?:number; trimTurns?:number; recoverTurns?:number; openMoveTurns?:number; lastKind?:AttackKind; outcome: 'playing' | 'won' | 'lost' };
export type EnemyAction = 'normal' | 'defense' | 'shock' | 'ultimate' | 'heal' | 'convert' | 'charge' | 'alarm' | 'counter' | 'english' | 'ocean' | 'vow' | 'gift' | 'suitcase' | 'stand' | 'stand-hit' | 'hike' | 'cat' | 'ice' | 'captain' | 'captain-hit' | 'stamp' | 'audit' | 'formula' | 'leopard' | 'applause' | 'google' | 'moon' | 'knee' | 'fortune' | 'ambush' | 'ink' | 'bull' | 'none';
export const ACTION_NAMES: Record<EnemyAction,string> = {normal:'言語攻擊',defense:'戰鬥藍',shock:'中指衝擊波',ultimate:'魔音直笛・議場交響曲',heal:'生生有鮮乳',convert:'問 A 答 B',charge:'萬安警報・蓄力',alarm:'萬安警報・全城戒備',counter:'問 A 答 A+',english:'博士學霸・英文溜',ocean:'台北大洋流',vow:'願賭服輸',gift:'禮到，問題也到',suitcase:'行李箱・打包走人',stand:'Over My Dead Body!!・預告','stand-hit':'Over My Dead Body!!',hike:'爬山大絕梗',cat:'貓奴召喚',ice:'社群海巡・吃粉圓冰',captain:'台灣隊長・四重戰略・預告','captain-hit':'台灣隊長・四重戰略',stamp:'複製貼上？當我瞎了？',audit:'官網截圖鑑定師',formula:'標準公式填空題',leopard:'大安文山15號・石虎暴衝！',applause:'高EQ拍手鼓掌術',google:'我的腦袋就是 Google！！',moon:'禿子跟著月亮走',knee:'用膝蓋走路',fortune:'貨出去，人進來，發大財',ambush:'頭頂突襲',ink:'君子務本',bull:'老牛自當蹄',none:'戰鬥結束'};
export function actionForTurn(turn: number): EnemyAction {
  const step=(turn-1)%8+1;
  return step===3?'defense':step===5?'shock':step===7?'ultimate':'normal';
}
export function moveDuration(battle: Battle): number {return (battle.openMoveTurns??0)>0?MOVE_TIME_MS:battle.shortMoveTurns>0?DIFFICULTIES[battle.difficulty].shortenedMoveMs:(battle.trimTurns??0)>0?MOVE_TIME_MS-1000:MOVE_TIME_MS;}
export type Round = { battle: Battle; damage: number; healing: number; counterDamage:number; action: EnemyAction };
export const CHIANG_TUNING={suitHp:600_000,crownHp:750_000,transitionHeal:.15} as const;
export function bossName(battle:Battle):string {return CHARACTER_NAMES[battle.stage];}
export function actionName(battle:Battle,action:EnemyAction):string {
  if(battle.stage==='xu'){
    if(action==='normal')return battle.boosted?'空戰突襲':'追擊指控';
    if(action==='defense')return '衛生紙神盾';
    if(action==='shock')return '蜜獾突擊';
    if(action==='ultimate')return '走音直笛';
  }
  if(battle.stage==='han')return action==='normal'?(battle.phase===1?'一瓶礦泉水，一碗滷肉飯':'議事槌敲醒・氣氛融洽點'):action==='moon'||action==='knee'||action==='fortune'||action==='ambush'||action==='ink'||action==='bull'?ACTION_NAMES[action]:'韓小魚';
  if(battle.stage==='miao')return action==='normal'?(battle.phase===1?'數學題：1+1等於多少？':'給我坐下聽 35 分鐘！'):action==='counter'?'退件反擊':action==='stamp'||action==='audit'||action==='formula'||action==='leopard'||action==='applause'||action==='google'?ACTION_NAMES[action]:'喵雅雅';
  return action==='normal'?(battle.stage==='cai'?'冷靜論述':battle.stage==='wen'?'議場直球':battle.stage==='shen'?'學霸論述':battle.stage==='chiang'?'市長發言':ACTION_NAMES.normal):ACTION_NAMES[action];
}
export function sceneName(battle:Battle):string {return battle.stage==='han'?(battle.phase===1?'庶民造勢・捲袖藍衫':'國會殿堂・金句議事'):battle.stage==='miao'?(battle.phase===1?'議會質詢・西裝':'深夜直播・補課'):battle.stage==='cai'?'隊長指揮廳':battle.stage==='wen'?'議場・承諾攻防':battle.stage==='shen'?(battle.phase===1?'立院攻防・學霸質詢':'群眾集會・洋流廣場'):battle.stage==='chiang'?(battle.phase===1?'市政發布中心':'王冠主場'):'戰鬥議場';}
export function actionForBattle(battle:Battle):EnemyAction {
  if(battle.outcome!=='playing'||battle.transitionPending)return 'none';
  if(battle.selection)return battle.selection.queued;
  if(battle.stage==='han'){
    const phase1=['normal','moon','knee','normal','fortune','moon','knee','normal'] as const;
    const phase2=['normal','ambush','ink','normal','bull','normal','ambush','ink'] as const;
    return (battle.phase===1?phase1:phase2)[Math.max(0,battle.phaseTurn-1)%8]!;
  }
  if(battle.stage==='miao'){
    const phase1=['normal','stamp','audit','normal','formula','stamp','audit','normal'] as const;
    const phase2=['normal','leopard','applause','normal','google','normal','leopard','applause'] as const;
    return (battle.phase===1?phase1:phase2)[Math.max(0,battle.phaseTurn-1)%8]!;
  }
  if(battle.stage==='cai')return battle.charging?'captain-hit':(['normal','hike','cat','normal','ice','captain','captain-hit','normal'] as const)[Math.max(0,battle.phaseTurn-1)%8]!;
  if(battle.stage==='wen')return battle.charging?'stand-hit':(['normal','vow','gift','normal','suitcase','stand','stand-hit','normal'] as const)[Math.max(0,battle.phaseTurn-1)%8]!;
  if(battle.stage==='xu')return actionForTurn(battle.turn);
  if(battle.stage==='shen')return (battle.phase===1?(['normal','counter','normal','english','normal','counter'] as const):(['normal','counter','normal','english','normal','ocean'] as const))[(battle.phaseTurn-1)%6]??'normal';
  if(battle.charging)return 'alarm';
  const pattern:EnemyAction[]=battle.phase===1?['normal','heal','convert','charge','alarm']:['normal','convert','heal','charge','alarm'];
  const action=pattern[(battle.phaseTurn-1)%pattern.length]??'normal';
  return action==='alarm'&&!battle.charging?'charge':action;
}
export function forecastAction(battle:Battle):EnemyAction {return actionForBattle({...battle,turn:battle.turn+1,phaseTurn:battle.phaseTurn+1});}
export function enterCrownPhase(previous:Battle):Battle {
  if(previous.stage!=='chiang'||previous.phase!==1||!previous.transitionPending||previous.outcome!=='playing'||previous.playerHp<=0)return previous;
  return restartPhaseSelection({...previous,phase:2,phaseTurn:0,bossHp:difficultyHp(CHIANG_TUNING.crownHp,previous.difficulty),bossMaxHp:difficultyHp(CHIANG_TUNING.crownHp,previous.difficulty),playerHp:Math.min(TUNING.playerHp,previous.playerHp+Math.floor(TUNING.playerHp*CHIANG_TUNING.transitionHeal)),transitionPending:false,shield:false,boosted:false,charging:false,shortMoveTurns:0});
}
export function enterRallyPhase(previous:Battle):Battle {
  if(previous.stage!=='shen'||previous.phase!==1||!previous.transitionPending||previous.outcome!=='playing'||previous.playerHp<=0)return previous;
  return restartPhaseSelection({...previous,phase:2,phaseTurn:0,bossHp:difficultyHp(SHEN_TUNING.rallyHp,previous.difficulty),bossMaxHp:difficultyHp(SHEN_TUNING.rallyHp,previous.difficulty),transitionPending:false,shield:false,boosted:false,charging:false,counterReady:false,englishTurns:0,shortMoveTurns:0});
}
export function enterStreamPhase(previous:Battle):Battle {
  if(previous.stage!=='miao'||previous.phase!==1||!previous.transitionPending||previous.outcome!=='playing'||previous.playerHp<=0)return previous;
  return restartPhaseSelection({...previous,phase:2,phaseTurn:0,bossHp:difficultyHp(MIAO_TUNING.streamHp,previous.difficulty),bossMaxHp:difficultyHp(MIAO_TUNING.streamHp,previous.difficulty),transitionPending:false,shield:false,boosted:false,charging:false,counterReady:false,englishTurns:0,shortMoveTurns:0,sealTurns:0,seals:[],trimTurns:0});
}
export function enterHallPhase(previous:Battle):Battle {
  if(previous.stage!=='han'||previous.phase!==1||!previous.transitionPending||previous.outcome!=='playing'||previous.playerHp<=0)return previous;
  return restartPhaseSelection({...previous,phase:2,phaseTurn:0,bossHp:difficultyHp(HAN_TUNING.hallHp,previous.difficulty),bossMaxHp:difficultyHp(HAN_TUNING.hallHp,previous.difficulty),transitionPending:false,shield:false,boosted:false,charging:false,counterReady:false,englishTurns:0,shortMoveTurns:0,sealTurns:0,seals:[],trimTurns:0,recoverTurns:0,openMoveTurns:0});
}
export function enterNextPhase(previous:Battle):Battle {return previous.stage==='han'?enterHallPhase(previous):previous.stage==='miao'?enterStreamPhase(previous):previous.stage==='shen'?enterRallyPhase(previous):enterCrownPhase(previous);}
export function createBattle(stage:StageId='xu',difficulty:Difficulty='normal',team?:readonly string[],seed?:number): Battle {
  const bossHp=difficultyHp(stage==='han'?HAN_TUNING.rallyHp:stage==='miao'?MIAO_TUNING.suitHp:stage==='shen'?SHEN_TUNING.suitHp:stage==='chiang'?CHIANG_TUNING.suitHp:TUNING.bossHp,difficulty);
  const battle:Battle={...(team?{party:createParty(team)}:{}),stage,difficulty,phase:1,phaseTurn:0,bossMaxHp:bossHp,damageDealt:0,transitionPending:false,charging:false,counterReady:false,englishTurns:0,bossHp,playerHp:TUNING.playerHp,turn:0,shield:false,boosted:false,shortMoveTurns:0,seals:[],sealTurns:0,trimTurns:0,outcome:'playing'};
  return difficulty==='hard'&&seed!==undefined?{...battle,selection:queueEnemyAction(battle,seed)}:battle;
}
export function playerRound(previous: Battle, waves: ResolveWave[], board?: Board): Round {
  if (previous.outcome !== 'playing'||previous.transitionPending) return {battle:previous,damage:0,healing:0,counterDamage:0,action:'none'};
  const groups=waves.flatMap(w=>w.groups).filter(g=>g.kind!=='OBSTACLE');
  const combo=groups.length;
  const vowMet=previous.stage==='wen'&&previous.vowTarget!==undefined&&combo>=previous.vowTarget;
  const shield=previous.shield&&!vowMet;
  const multiplier=combo ? 1 + (combo-1)*.20 : 0;
  // Every attacking kind remains effective; specialties add a bonus, never gate damage.
  const groupPower=(heart: boolean)=>groups.filter(g=>(g.kind==='HEART')===heart).reduce((n,g)=>n+1+.25*(g.cells.length-3),0);
  const damage=Math.min(previous.bossHp,Math.floor(groups.filter(g=>g.kind!=='HEART').reduce((n,g)=>n+(1+.25*(g.cells.length-3))*specialtyMultiplier(previous.party,g.kind),0)*TUNING.memberAttack*multiplier*(shield ? .5 : 1)));
  const healing=Math.min(TUNING.playerHp-previous.playerHp,Math.floor(groupPower(true)*TUNING.teamRecovery*multiplier*((previous.recoverTurns??0)>0?1.5:1)));
  const killed=previous.bossHp-damage<=0;
  const ingotHeal=!killed&&previous.stage==='han'&&!!board?.cells.some(row=>row.includes('OBSTACLE'))?HAN_TUNING.fortuneHeal:0;
  const bossHp=Math.min(previous.bossMaxHp,previous.bossHp-damage+ingotHeal);
  // Counter is reactive: no damage on activation, only after a surviving boss is hit.
  const counterDamage=(previous.stage==='shen'||(previous.stage==='miao'&&previous.phase===1)||previous.stage==='han')&&previous.counterReady&&damage>0&&bossHp>0?Math.min(previous.playerHp+healing,counterDamageValue(previous)):0;
  const playerHp=previous.playerHp+healing-counterDamage;
  const transitionPending=bossHp===0&&(previous.stage==='chiang'||previous.stage==='shen'||previous.stage==='miao'||previous.stage==='han')&&previous.phase===1;
  const tally=new Map<AttackKind,number>();
  for(const group of groups)if(group.kind!=='HEART'&&group.kind!=='OBSTACLE')tally.set(group.kind,(tally.get(group.kind)??0)+group.cells.length);
  let lastKind=previous.lastKind,best=0;
  for(const [kind,hits] of tally)if(hits>best){best=hits;lastKind=kind;}
  const sealTurns=Math.max(0,(previous.sealTurns??0)-1),trimTurns=Math.max(0,(previous.trimTurns??0)-1),recoverTurns=Math.max(0,(previous.recoverTurns??0)-1),openMoveTurns=Math.max(0,(previous.openMoveTurns??0)-1);
  const battle:Battle={...previous,lastKind,sealTurns,seals:sealTurns>0?previous.seals??[]:[],trimTurns,recoverTurns,openMoveTurns,vowTarget:undefined,vowResult:previous.vowTarget!==undefined?(vowMet?'met':'missed'):undefined,bossHp,transitionPending,damageDealt:previous.damageDealt+damage,phaseTurn:previous.phaseTurn+1,playerHp,counterReady:previous.counterReady&&damage===0,englishTurns:Math.max(0,previous.englishTurns-1),turn:previous.turn+1,shield:false,shortMoveTurns:Math.max(0,previous.shortMoveTurns-1),outcome:bossHp===0&&!transitionPending?'won':playerHp===0?'lost':'playing'};
  return {battle,damage,healing,counterDamage,action:battle.outcome!=='playing'||bossHp===0?'none':actionForBattle(battle)};
}
/** Nominal incoming damage, before clamping to remaining HP. Shared by preview and resolution. */
export function enemyDamageValue(battle:Battle,action:EnemyAction):number {
  if(['none','defense','heal','charge','counter','english','vow','gift','suitcase','stand','hike','cat','ice','captain','stamp','audit','formula','leopard','applause','moon','knee','fortune','ink'].includes(action)||((action==='alarm'||action==='stand-hit'||action==='captain-hit')&&!battle.charging))return 0;
  const base=battle.stage==='han'?(action==='bull'?HAN_TUNING.bullDamage:action==='ambush'?HAN_TUNING.ambushDamage:battle.phase===2?HAN_TUNING.gavelDamage:HAN_TUNING.bottleDamage):battle.stage==='miao'?(action==='google'?MIAO_TUNING.googleDamage:battle.phase===2?MIAO_TUNING.lectureDamage:MIAO_TUNING.mathDamage):battle.stage==='cai'||battle.stage==='wen'?(action==='stand-hit'||action==='captain-hit'?60_000:24_000):battle.stage==='shen'?(action==='ocean'?SHEN_TUNING.oceanDamage:battle.phase===1?18_000:SHEN_TUNING.normalDamage):battle.stage==='chiang'?(action==='alarm'?(battle.phase===1?54000:68000):action==='convert'?(battle.phase===1?12000:18000):(battle.phase===1?20000:28000)):action==='shock'?TUNING.shockDamage:action==='ultimate'?TUNING.ultimateDamage:TUNING.enemyDamage;
  const ward=battle.stage==='miao'&&battle.phase===1&&action==='normal'?1:wardMultiplier(battle.party);
  return Math.floor(difficultyDamage(base*(action==='normal'&&battle.boosted?1.5:1),battle.difficulty)*ward);
}
export function counterDamageValue(battle:Battle):number {return battle.stage==='han'?Math.floor(difficultyDamage(battle.phase===2?HAN_TUNING.ambushDamage:HAN_TUNING.kneeCounter,battle.difficulty)*wardMultiplier(battle.party)):battle.stage==='miao'&&battle.phase===1?Math.floor(difficultyDamage(MIAO_TUNING.stampCounter,battle.difficulty)*wardMultiplier(battle.party)):battle.stage==='shen'?Math.floor(difficultyDamage(SHEN_TUNING.counterDamage,battle.difficulty)*wardMultiplier(battle.party)):0;}
export function enemyAction(previous: Battle, action: Round['action']): {battle:Battle;damage:number} {
  if(previous.selection&&(action!==previous.selection.queued||previous.phaseTurn<=previous.selection.resolvedTurn))return {battle:previous,damage:0};
  const result=resolveEnemyAction(previous,action);
  return result.battle===previous?result:{...result,battle:advanceEnemySelection(result.battle,action)};
}
function resolveEnemyAction(previous: Battle, action: Round['action']): {battle:Battle;damage:number} {
  if (previous.outcome!=='playing'||previous.transitionPending||action==='none') return {battle:previous,damage:0};
  const active=previous;previous=previous.party?.ward?{...previous,party:{...previous.party,ward:false}}:previous;
  if(action==='moon')return {battle:{...previous,trimTurns:1,shield:false},damage:0};
  if(action==='knee')return {battle:{...previous,counterReady:true},damage:0};
  if(action==='fortune')return {battle:{...previous,bossHp:Math.min(previous.bossMaxHp,previous.bossHp+HAN_TUNING.fortuneHeal)},damage:0};
  if(action==='ink')return {battle:{...previous},damage:0};
  if(action==='stamp')return {battle:{...previous,party:previous.party?{...previous.party,ward:false}:previous.party,shield:false,counterReady:true},damage:0};
  if(action==='leopard')return {battle:{...previous,trimTurns:1},damage:0};
  if(action==='audit'||action==='formula'||action==='applause')return {battle:{...previous},damage:0};
  if(action==='vow')return {battle:{...previous,shield:true,vowTarget:vowComboTarget(previous),vowResult:undefined},damage:0};
  if(action==='stand'||action==='captain')return {battle:{...previous,charging:true},damage:0};
  if(action==='gift'||action==='suitcase'||action==='ice')return {battle:{...previous},damage:0};
  if((action==='stand-hit'||action==='captain-hit')&&!previous.charging)return {battle:active,damage:0};
  if(action==='hike')return {battle:{...previous,shield:true,boosted:true},damage:0};
  if(action==='cat')return {battle:{...previous,bossHp:Math.min(previous.bossMaxHp,previous.bossHp+Math.floor(previous.bossMaxHp*(DIFFICULTIES[previous.difficulty].enemyHeal??.08)))},damage:0};
  if(action==='counter')return {battle:{...previous,counterReady:true,shield:true},damage:0};
  if(action==='english')return {battle:{...previous,englishTurns:1},damage:0};
  if(action==='alarm'&&!previous.charging)return {battle:active,damage:0};
  if(action==='charge')return {battle:{...previous,charging:true},damage:0};
  if(action==='heal')return {battle:{...previous,bossHp:Math.min(previous.bossMaxHp,previous.bossHp+Math.floor(previous.bossMaxHp*(DIFFICULTIES[previous.difficulty].enemyHeal??(previous.phase===1?.08:.1)))),shield:true},damage:0};
  if(action==='defense') return {battle:{...previous,shield:true,boosted:true},damage:0};
  const damage=Math.min(previous.playerHp,enemyDamageValue(active,action));
  const playerHp=previous.playerHp-damage;
  const lecture=previous.stage==='miao'&&previous.phase===2&&action==='normal';
  const bottle=previous.stage==='han'&&previous.phase===1&&action==='normal';
  const gavel=previous.stage==='han'&&previous.phase===2&&action==='normal';
  const bossHp=Math.min(previous.bossMaxHp,previous.bossHp+(lecture?MIAO_TUNING.lectureHeal:0)+(bottle?HAN_TUNING.bottleHeal:0));
  return {battle:{...previous,playerHp,bossHp,counterReady:action==='ambush'?true:previous.counterReady,charging:action==='alarm'||action==='stand-hit'||action==='captain-hit'?false:previous.charging,boosted:gavel?true:action==='normal'?false:previous.boosted,shortMoveTurns:action==='ultimate'?1:previous.shortMoveTurns,outcome:playerHp===0?'lost':'playing'},damage};
}

/** Skills only place obstacles at impact. Normal opening/refill RNG never creates them. */
export function spawnObstacles(board: Board,rng: Rng,requestedCount:number=TUNING.obstacleCount): {board:Board;placed:number} {
  const next=cloneBoard(board);
  const candidates:{col:number;row:number}[]=[];
  let existing=0;
  board.cells.forEach((row,r)=>row.forEach((kind,c)=>{
    if(kind==='OBSTACLE') existing++; else if(kind) candidates.push({col:c,row:r});
  }));
  const count=Math.min(Math.max(0,Math.floor(requestedCount)),Math.max(0,TUNING.maxObstacles-existing),candidates.length);
  for(let i=0;i<count;i++) {
    const index=rng.int(candidates.length);const cell=candidates.splice(index,1)[0]!;
    next.cells[cell.row]![cell.col]='OBSTACLE';
  }
  return {board:next,placed:count};
}

/** A bijective color rotation preserves a stable board and keeps hearts/obstacles unchanged. */
export function convertCityOrbs(board:Board):Board {
  const next=cloneBoard(board);
  const from=['FIRE','WATER','WOOD','LIGHT','DARK'] as const;
  next.cells=next.cells.map(row=>row.map(kind=>{const index=from.findIndex(k=>k===kind);return index<0?kind:from[(index+1)%from.length]!;}));
  return next;
}

/** Seeded permutation of all 30 existing tokens: no new elements or automatic match resolution. */
export function shuffleCrowdBoard(board:Board,rng:Rng):Board {
  const tokens=board.cells.flat();
  for(let attempt=0;attempt<256;attempt++){
    const shuffled=tokens.slice();
    for(let i=shuffled.length-1;i>0;i--){const j=rng.int(i+1);[shuffled[i],shuffled[j]]=[shuffled[j]!,shuffled[i]!];}
    const next=cloneBoard(board);next.cells=board.cells.map((row,r)=>row.map((_,c)=>shuffled[r*6+c]!));
    if(!hasMatch(next)&&findOneMatchingMove(next)&&shuffled.some((k,i)=>k!==tokens[i]))return next;
  }
  return cloneBoard(board); // Bounded fallback for pathological external boards.
}

export function vowComboTarget(battle:Battle):number {return battle.difficulty==='easy'?3:battle.difficulty==='normal'?4:5;}
export function lureHeartCount(battle:Battle):number {return battle.difficulty==='easy'?3:battle.difficulty==='normal'?4:5;}
/** Attract ordinary attack tokens into hearts without touching obstacles or existing hearts. */
export function lureHearts(board:Board,rng:Rng,count=4):{board:Board;cells:{row:number;col:number}[]} {
 const next=cloneBoard(board),candidates:{row:number;col:number}[]=[],selected:{row:number;col:number}[]=[];
 board.cells.forEach((line,row)=>line.forEach((kind,col)=>{if(kind&&kind!=='HEART'&&kind!=='OBSTACLE')candidates.push({row,col});}));
 for(let i=0,n=Math.min(Math.max(0,Math.floor(count)),candidates.length);i<n;i++){
  const cell=candidates.splice(rng.int(candidates.length),1)[0]!;selected.push(cell);
  next.cells[cell.row]![cell.col]='HEART';
 }
 return {board:next,cells:selected};
}
/** Select at most six ordinary tokens without replacement; hearts/obstacles and all other cells stay put. */
export function packSuitcase(board:Board,rng:Rng,count=6):{board:Board;cells:{row:number;col:number}[]} {
 const next=cloneBoard(board),candidates:{row:number;col:number}[]=[],selected:{row:number;col:number}[]=[];
 const kinds=['FIRE','WATER','WOOD','LIGHT','DARK'] as const;
 board.cells.forEach((line,row)=>line.forEach((kind,col)=>{if(kind&&kind!=='HEART'&&kind!=='OBSTACLE')candidates.push({row,col});}));
 for(let i=0,n=Math.min(Math.max(0,Math.floor(count)),candidates.length);i<n;i++){
  const cell=candidates.splice(rng.int(candidates.length),1)[0]!;selected.push(cell);
  const choices=kinds.filter(k=>k!==board.cells[cell.row]![cell.col]);next.cells[cell.row]![cell.col]=choices[rng.int(choices.length)]!;
 }
 return {board:next,cells:selected};
}

const CLASSROOM_ORDER=['WOOD','WATER','LIGHT','DARK','HEART','FIRE','OBSTACLE'] as const;
function boardCells(board:Board,accept:(kind:NonNullable<OrbKind>)=>boolean){
  const cells:{row:number;col:number}[]=[];
  board.cells.forEach((line,row)=>line.forEach((kind,col)=>{if(kind&&accept(kind))cells.push({row,col});}));
  return cells;
}
/** Selects up to six orbs for a one-turn price-tag lock. The board itself is unchanged. */
export function sealPriceTags(board:Board,rng:Rng,count=6){
  const pool=boardCells(board,()=>true),selected:{row:number;col:number}[]=[];
  for(let i=0,n=Math.min(count,pool.length);i<n;i++)selected.push(pool.splice(rng.int(pool.length),1)[0]!);
  return selected;
}
/** Recolors up to eight ordinary orbs to the previous attack color. Hearts and obstacles stay. */
export function recolorFormula(board:Board,rng:Rng,kind:AttackKind,count=8){
  const next=cloneBoard(board),pool=boardCells(board,token=>token!=='HEART'&&token!=='OBSTACLE'&&token!==kind),selected:{row:number;col:number}[]=[];
  for(let i=0,n=Math.min(count,pool.length);i<n;i++){const cell=pool.splice(rng.int(pool.length),1)[0]!;selected.push(cell);next.cells[cell.row]![cell.col]=kind;}
  return {board:next,cells:selected};
}
/** Permutes eight existing orbs. Other cells stay put and the result is not auto-resolved. */
export function shuffleLeopard(board:Board,rng:Rng,count=8){
  const pool=boardCells(board,()=>true),picked:{row:number;col:number}[]=[];
  for(let i=0,n=Math.min(count,pool.length);i<n;i++)picked.push(pool.splice(rng.int(pool.length),1)[0]!);
  const values=picked.map(cell=>board.cells[cell.row]![cell.col]!);
  let next=cloneBoard(board);
  for(let attempt=0;attempt<64;attempt++){
    const shuffled=values.slice();
    for(let i=shuffled.length-1;i>0;i--){const j=rng.int(i+1);[shuffled[i],shuffled[j]]=[shuffled[j]!,shuffled[i]!];}
    next=cloneBoard(board);picked.forEach((cell,index)=>{next.cells[cell.row]![cell.col]=shuffled[index]!;});
    if(!hasMatch(next))break;
  }
  return {board:next,cells:picked};
}
/** Clears obstacles, then turns eight ordinary orbs into light. Hearts stay. */
export function moonGlow(board:Board,rng:Rng,count=8){
  const cleared=cloneBoard(board);
  cleared.cells=cleared.cells.map(row=>row.map(kind=>kind==='OBSTACLE'?'LIGHT':kind));
  return recolorFormula(cleared,rng,'LIGHT',count);
}
/** Turns ordinary orbs into gold-ingot obstacles. Hearts and existing obstacles stay. */
export function dropIngots(board:Board,rng:Rng,count=8){
  const next=cloneBoard(board),pool=boardCells(board,kind=>kind!=='HEART'&&kind!=='OBSTACLE'),selected:{row:number;col:number}[]=[];
  for(let i=0,n=Math.min(count,pool.length);i<n;i++){const cell=pool.splice(rng.int(pool.length),1)[0]!;selected.push(cell);next.cells[cell.row]![cell.col]='OBSTACLE';}
  return {board:next,cells:selected};
}
/** Seals up to six cells and always leaves one legal swap uncovered. */
export function sealInk(board:Board,rng:Rng,count=6){
  const move=findOneMatchingMove(board);
  const reserved=new Set(move?[`${move.a.col},${move.a.row}`,`${move.b.col},${move.b.row}`]:[]);
  const pool=boardCells(board,()=>true).filter(cell=>!reserved.has(`${cell.col},${cell.row}`));
  const selected:{row:number;col:number}[]=[];
  for(let i=0,n=Math.min(count,pool.length);i<n;i++)selected.push(pool.splice(rng.int(pool.length),1)[0]!);
  return selected;
}
/** Sorts the existing orbs into classroom order without spawning or resolving. */
export function sortClassroom(board:Board):Board {
  const tokens=board.cells.flat().slice().sort((a,b)=>CLASSROOM_ORDER.indexOf((a??'OBSTACLE') as typeof CLASSROOM_ORDER[number])-CLASSROOM_ORDER.indexOf((b??'OBSTACLE') as typeof CLASSROOM_ORDER[number]));
  const next=cloneBoard(board);
  next.cells=board.cells.map((row,r)=>row.map((_,c)=>tokens[r*6+c]!));
  return next;
}
