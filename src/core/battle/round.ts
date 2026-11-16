import { cloneBoard, MOVE_TIME_MS, type Board, type ResolveWave } from '../board';
import type { Rng } from '../rng/mulberry32';

/** Prototype tuning, deliberately separate from the approved skill design. */
export const TUNING = { bossHp: 1_250_000, playerHp: 238_560, memberAttack: 33_000, teamRecovery: 12_000, enemyDamage: 24_000, shockDamage: 28_000, ultimateDamage: 32_000, shortenedMoveMs: 3000, obstacleCount: 3, maxObstacles: 6 } as const;
export type StageId = 'xu' | 'chiang';
export type Battle = { stage:StageId; phase:1|2; phaseTurn:number; bossMaxHp:number; damageDealt:number; transitionPending:boolean; charging:boolean; bossHp: number; playerHp: number; turn: number; shield: boolean; boosted: boolean; shortMoveTurns: number; outcome: 'playing' | 'won' | 'lost' };
export type EnemyAction = 'normal' | 'defense' | 'shock' | 'ultimate' | 'heal' | 'convert' | 'charge' | 'alarm' | 'none';
export const ACTION_NAMES: Record<EnemyAction,string> = {normal:'言語攻擊',defense:'戰鬥藍',shock:'中指衝擊波',ultimate:'魔音直笛・議場交響曲',heal:'生生有鮮乳',convert:'問 A 答 B',charge:'萬安警報・蓄力',alarm:'萬安警報・全城戒備',none:'戰鬥結束'};
export function actionForTurn(turn: number): EnemyAction {
  const step=(turn-1)%8+1;
  return step===3?'defense':step===5?'shock':step===7?'ultimate':'normal';
}
export function moveDuration(battle: Battle): number {return battle.shortMoveTurns>0?TUNING.shortenedMoveMs:MOVE_TIME_MS;}
export type Round = { battle: Battle; damage: number; healing: number; action: EnemyAction };
export const CHIANG_TUNING={suitHp:600_000,crownHp:750_000,transitionHeal:.15} as const;
export function bossName(battle:Battle):string {return battle.stage==='chiang'?'講灣灣':'許小心';}
export function actionName(battle:Battle,action:EnemyAction):string {return battle.stage==='chiang'&&action==='normal'?'市長發言':ACTION_NAMES[action];}
export function sceneName(battle:Battle):string {return battle.stage==='chiang'?(battle.phase===1?'市政發布中心':'王冠主場'):'戰鬥議場';}
export function actionForBattle(battle:Battle):EnemyAction {
  if(battle.stage==='xu')return actionForTurn(battle.turn);
  if(battle.charging)return 'alarm';
  const pattern:EnemyAction[]=battle.phase===1?['normal','heal','convert','charge','alarm']:['normal','convert','heal','charge','alarm'];
  const action=pattern[(battle.phaseTurn-1)%pattern.length]??'normal';
  return action==='alarm'&&!battle.charging?'charge':action;
}
export function forecastAction(battle:Battle):EnemyAction {return actionForBattle({...battle,turn:battle.turn+1,phaseTurn:battle.phaseTurn+1});}
export function enterCrownPhase(previous:Battle):Battle {
  if(previous.stage!=='chiang'||previous.phase!==1||!previous.transitionPending||previous.outcome!=='playing'||previous.playerHp<=0)return previous;
  return {...previous,phase:2,phaseTurn:0,bossHp:CHIANG_TUNING.crownHp,bossMaxHp:CHIANG_TUNING.crownHp,playerHp:Math.min(TUNING.playerHp,previous.playerHp+Math.floor(TUNING.playerHp*CHIANG_TUNING.transitionHeal)),transitionPending:false,shield:false,boosted:false,charging:false,shortMoveTurns:0};
}
export function createBattle(stage:StageId='xu'): Battle {
  const bossHp=stage==='chiang'?CHIANG_TUNING.suitHp:TUNING.bossHp;
  return {stage,phase:1,phaseTurn:0,bossMaxHp:bossHp,damageDealt:0,transitionPending:false,charging:false,bossHp,playerHp:TUNING.playerHp,turn:0,shield:false,boosted:false,shortMoveTurns:0,outcome:'playing'};
}
export function playerRound(previous: Battle, waves: ResolveWave[]): Round {
  if (previous.outcome !== 'playing'||previous.transitionPending) return {battle:previous,damage:0,healing:0,action:'none'};
  const groups=waves.flatMap(w=>w.groups).filter(g=>g.kind!=='OBSTACLE');
  const combo=groups.length;
  const multiplier=combo ? 1 + (combo-1)*.20 : 0;
  // One neutral-affinity prototype member per attacking element; no elemental resistance yet.
  const groupPower=(heart: boolean)=>groups.filter(g=>(g.kind==='HEART')===heart).reduce((n,g)=>n+1+.25*(g.cells.length-3),0);
  const damage=Math.min(previous.bossHp,Math.floor(groupPower(false)*TUNING.memberAttack*multiplier*(previous.shield ? .5 : 1)));
  const healing=Math.min(TUNING.playerHp-previous.playerHp,Math.floor(groupPower(true)*TUNING.teamRecovery*multiplier));
  const bossHp=previous.bossHp-damage;
  const transitionPending=bossHp===0&&previous.stage==='chiang'&&previous.phase===1;
  const battle:Battle={...previous,bossHp,transitionPending,damageDealt:previous.damageDealt+damage,phaseTurn:previous.phaseTurn+1,playerHp:previous.playerHp+healing,turn:previous.turn+1,shield:false,shortMoveTurns:Math.max(0,previous.shortMoveTurns-1),outcome:bossHp===0&&!transitionPending?'won':'playing'};
  return {battle,damage,healing,action:bossHp===0?'none':actionForBattle(battle)};
}
export function enemyAction(previous: Battle, action: Round['action']): {battle:Battle;damage:number} {
  if (previous.outcome!=='playing'||previous.transitionPending||action==='none') return {battle:previous,damage:0};
  if(action==='alarm'&&!previous.charging)return {battle:previous,damage:0};
  if(action==='charge')return {battle:{...previous,charging:true},damage:0};
  if(action==='heal')return {battle:{...previous,bossHp:Math.min(previous.bossMaxHp,previous.bossHp+Math.floor(previous.bossMaxHp*(previous.phase===1?.08:.1))),shield:true},damage:0};
  if(action==='defense') return {battle:{...previous,shield:true,boosted:true},damage:0};
  const base=previous.stage==='chiang'?(action==='alarm'?(previous.phase===1?54000:68000):action==='convert'?(previous.phase===1?12000:18000):(previous.phase===1?20000:28000)):action==='shock'?TUNING.shockDamage:action==='ultimate'?TUNING.ultimateDamage:TUNING.enemyDamage;
  const damage=Math.min(previous.playerHp,base*(action==='normal'&&previous.boosted?1.5:1));
  const playerHp=previous.playerHp-damage;
  return {battle:{...previous,playerHp,charging:action==='alarm'?false:previous.charging,boosted:action==='normal'?false:previous.boosted,shortMoveTurns:action==='ultimate'?1:previous.shortMoveTurns,outcome:playerHp===0?'lost':'playing'},damage};
}

/** Skills only place obstacles at impact. Normal opening/refill RNG never creates them. */
export function spawnObstacles(board: Board,rng: Rng): {board:Board;placed:number} {
  const next=cloneBoard(board);
  const candidates:{col:number;row:number}[]=[];
  let existing=0;
  board.cells.forEach((row,r)=>row.forEach((kind,c)=>{
    if(kind==='OBSTACLE') existing++; else if(kind) candidates.push({col:c,row:r});
  }));
  const count=Math.min(TUNING.obstacleCount,Math.max(0,TUNING.maxObstacles-existing),candidates.length);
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
