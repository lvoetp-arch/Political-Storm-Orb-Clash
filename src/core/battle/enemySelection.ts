import {createMulberry32} from '../rng/mulberry32';
import {ENEMY_CONFIG_VERSION,ENEMY_SKILL_POOLS,type EnemySkill} from '../../content/enemySkills';
import type {Battle,EnemyAction} from './round';
export type EnemySelection={version:string;seed:number;resolvedTurn:number;queued:EnemyAction;lastUsed:Partial<Record<EnemyAction,number>>;pool:readonly EnemySkill[]};
/** Select once at an encounter/phase boundary or after resolving the preceding enemy turn. */
export function queueEnemyAction(battle:Battle,seed:number,lastUsed:EnemySelection['lastUsed']={}):EnemySelection{
 const pool=ENEMY_SKILL_POOLS[battle.stage][battle.phase].map(skill=>({...skill}));
 const base:EnemySelection={version:ENEMY_CONFIG_VERSION,seed,resolvedTurn:battle.phaseTurn,queued:'normal',lastUsed:{...lastUsed},pool};
 if(battle.outcome!=='playing'||battle.transitionPending)return {...base,queued:'none'};
 if(battle.stage==='cai'&&battle.charging)return {...base,queued:'captain-hit'};
 if(battle.stage==='wen'&&battle.charging)return {...base,queued:'stand-hit'};
 if(battle.stage==='chiang'&&battle.charging)return {...base,queued:'alarm'};
 const nextTurn=battle.phaseTurn+1;
 if(nextTurn<=2)return base;
 const eligible=pool.filter(s=>nextTurn>=s.earliest&&nextTurn-(lastUsed[s.action]??-Infinity)>s.cooldown&&s.weight>0&&
  (s.action!=='heal'||battle.bossHp<battle.bossMaxHp)&&
  (s.action!=='counter'||!battle.counterReady));
 const total=eligible.reduce((sum,s)=>sum+s.weight,0);
 if(total<=0)return base;
 let pick=createMulberry32(`${base.version}:${seed}:${battle.stage}:${battle.phase}:${nextTurn}`).next()*total;
 for(const skill of eligible){pick-=skill.weight;if(pick<0)return {...base,queued:skill.action};}
 return base;
}
export function advanceEnemySelection(battle:Battle,action:EnemyAction):Battle{
 if(!battle.selection)return battle;
 const used={...battle.selection.lastUsed,[action]:battle.phaseTurn};
 return {...battle,selection:queueEnemyAction(battle,battle.selection.seed,used)};
}
export function restartPhaseSelection(battle:Battle):Battle{
 return battle.selection?{...battle,selection:queueEnemyAction(battle,battle.selection.seed)}:battle;
}
