import type { ResolveWave } from '../board';

/** Prototype tuning, deliberately separate from the approved skill design. */
export const TUNING = { bossHp: 1_250_000, playerHp: 238_560, memberAttack: 33_000, teamRecovery: 12_000, enemyDamage: 24_000 } as const;
export type Battle = { bossHp: number; playerHp: number; turn: number; shield: boolean; boosted: boolean; outcome: 'playing' | 'won' | 'lost' };
export type Round = { battle: Battle; damage: number; healing: number; action: 'normal' | 'defense' | 'none' };
export function createBattle(): Battle {
  return {bossHp:TUNING.bossHp,playerHp:TUNING.playerHp,turn:0,shield:false,boosted:false,outcome:'playing'};
}
export function playerRound(previous: Battle, waves: ResolveWave[]): Round {
  if (previous.outcome !== 'playing') return {battle:previous,damage:0,healing:0,action:'none'};
  const groups=waves.flatMap(w=>w.groups);
  const combo=groups.length;
  const multiplier=combo ? 1 + (combo-1)*.20 : 0;
  // One neutral-affinity prototype member per attacking element; no elemental resistance yet.
  const groupPower=(heart: boolean)=>groups.filter(g=>(g.kind==='HEART')===heart).reduce((n,g)=>n+1+.25*(g.cells.length-3),0);
  const damage=Math.min(previous.bossHp,Math.floor(groupPower(false)*TUNING.memberAttack*multiplier*(previous.shield ? .5 : 1)));
  const healing=Math.min(TUNING.playerHp-previous.playerHp,Math.floor(groupPower(true)*TUNING.teamRecovery*multiplier));
  const bossHp=previous.bossHp-damage;
  const battle:Battle={...previous,bossHp,playerHp:previous.playerHp+healing,turn:previous.turn+1,shield:false,outcome:bossHp===0?'won':'playing'};
  return {battle,damage,healing,action:bossHp===0?'none':battle.turn%3===0?'defense':'normal'};
}
export function enemyAction(previous: Battle, action: Round['action']): {battle:Battle;damage:number} {
  if (previous.outcome!=='playing'||action==='none') return {battle:previous,damage:0};
  if(action==='defense') return {battle:{...previous,shield:true,boosted:true},damage:0};
  const damage=Math.min(previous.playerHp,TUNING.enemyDamage*(previous.boosted?1.5:1));
  const playerHp=previous.playerHp-damage;
  return {battle:{...previous,playerHp,boosted:false,outcome:playerHp===0?'lost':'playing'},damage};
}
