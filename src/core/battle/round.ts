import { cloneBoard, MOVE_TIME_MS, type Board, type ResolveWave } from '../board';
import type { Rng } from '../rng/mulberry32';

/** Prototype tuning, deliberately separate from the approved skill design. */
export const TUNING = { bossHp: 1_250_000, playerHp: 238_560, memberAttack: 33_000, teamRecovery: 12_000, enemyDamage: 24_000, shockDamage: 28_000, ultimateDamage: 32_000, shortenedMoveMs: 3000, obstacleCount: 3, maxObstacles: 6 } as const;
export type Battle = { bossHp: number; playerHp: number; turn: number; shield: boolean; boosted: boolean; shortMoveTurns: number; outcome: 'playing' | 'won' | 'lost' };
export type EnemyAction = 'normal' | 'defense' | 'shock' | 'ultimate' | 'none';
export const ACTION_NAMES: Record<EnemyAction,string> = {normal:'言語攻擊',defense:'戰鬥藍',shock:'中指衝擊波',ultimate:'魔音直笛・議場交響曲',none:'戰鬥結束'};
export function actionForTurn(turn: number): EnemyAction {
  const step=(turn-1)%8+1;
  return step===3?'defense':step===5?'shock':step===7?'ultimate':'normal';
}
export function moveDuration(battle: Battle): number {return battle.shortMoveTurns>0?TUNING.shortenedMoveMs:MOVE_TIME_MS;}
export type Round = { battle: Battle; damage: number; healing: number; action: EnemyAction };
export function createBattle(): Battle {
  return {bossHp:TUNING.bossHp,playerHp:TUNING.playerHp,turn:0,shield:false,boosted:false,shortMoveTurns:0,outcome:'playing'};
}
export function playerRound(previous: Battle, waves: ResolveWave[]): Round {
  if (previous.outcome !== 'playing') return {battle:previous,damage:0,healing:0,action:'none'};
  const groups=waves.flatMap(w=>w.groups).filter(g=>g.kind!=='OBSTACLE');
  const combo=groups.length;
  const multiplier=combo ? 1 + (combo-1)*.20 : 0;
  // One neutral-affinity prototype member per attacking element; no elemental resistance yet.
  const groupPower=(heart: boolean)=>groups.filter(g=>(g.kind==='HEART')===heart).reduce((n,g)=>n+1+.25*(g.cells.length-3),0);
  const damage=Math.min(previous.bossHp,Math.floor(groupPower(false)*TUNING.memberAttack*multiplier*(previous.shield ? .5 : 1)));
  const healing=Math.min(TUNING.playerHp-previous.playerHp,Math.floor(groupPower(true)*TUNING.teamRecovery*multiplier));
  const bossHp=previous.bossHp-damage;
  const battle:Battle={...previous,bossHp,playerHp:previous.playerHp+healing,turn:previous.turn+1,shield:false,shortMoveTurns:Math.max(0,previous.shortMoveTurns-1),outcome:bossHp===0?'won':'playing'};
  return {battle,damage,healing,action:bossHp===0?'none':actionForTurn(battle.turn)};
}
export function enemyAction(previous: Battle, action: Round['action']): {battle:Battle;damage:number} {
  if (previous.outcome!=='playing'||action==='none') return {battle:previous,damage:0};
  if(action==='defense') return {battle:{...previous,shield:true,boosted:true},damage:0};
  const base=action==='shock'?TUNING.shockDamage:action==='ultimate'?TUNING.ultimateDamage:TUNING.enemyDamage;
  const damage=Math.min(previous.playerHp,base*(action==='normal'&&previous.boosted?1.5:1));
  const playerHp=previous.playerHp-damage;
  return {battle:{...previous,playerHp,boosted:action==='normal'?false:previous.boosted,shortMoveTurns:action==='ultimate'?1:previous.shortMoveTurns,outcome:playerHp===0?'lost':'playing'},damage};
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
