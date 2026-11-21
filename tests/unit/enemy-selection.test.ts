import {describe,it,expect} from 'vitest';
import {createBattle,forecastAction,playerRound,enemyAction,enterNextPhase,TUNING,type StageId,type Battle,type EnemyAction} from '../../src/core/battle/round';
import {queueEnemyAction} from '../../src/core/battle/enemySelection';
import {ENEMY_SKILL_POOLS} from '../../src/content/enemySkills';
import {enemyForecast} from '../../src/core/battle/forecast';
import type {ResolveWave} from '../../src/core/board';
const waves=[{groups:[{kind:'FIRE',cells:[{col:0,row:0},{col:1,row:0},{col:2,row:0}]}]}] as ResolveWave[];
function sequence(stage:StageId,seed:number,phase:1|2=1){
 let b=createBattle(stage,'hard',undefined,seed);b={...b,phase,bossMaxHp:10_000_000,bossHp:9_000_000};b.selection=queueEnemyAction(b,seed);
 const actions:EnemyAction[]=[];
 for(let i=0;i<35;i++){
  b={...b,playerHp:TUNING.playerHp};const before=JSON.stringify(b),announced=forecastAction(b);
  for(let n=0;n<40;n++)expect(enemyForecast(b).action).toBe(announced);
  expect(JSON.stringify(b)).toBe(before);
  const r=playerRound(b,waves);expect(r.action).toBe(announced);b=r.battle;
  const definition=ENEMY_SKILL_POOLS[stage][phase].find(s=>s.action===r.action);
  if(r.action!=='alarm'&&r.action!=='stand-hit'&&r.action!=='captain-hit'){expect(definition).toBeDefined();expect(b.phaseTurn).toBeGreaterThanOrEqual(definition!.earliest);expect(b.phaseTurn-(b.selection!.lastUsed[r.action]??-Infinity)).toBeGreaterThan(definition!.cooldown);}
  const e=enemyAction(b,r.action);expect(enemyAction(e.battle,r.action).battle).toBe(e.battle);b=e.battle;
  actions.push(r.action);
  if(r.action==='charge')expect(forecastAction(b)).toBe('alarm');
  if(r.action==='stand')expect(forecastAction(b)).toBe('stand-hit');
  if(r.action==='captain')expect(forecastAction(b)).toBe('captain-hit');
 }
 return actions;
}
describe('committed seeded enemy plans',()=>{
 for(const stage of ['xu','chiang','shen','wen','cai','miao','han'] as StageId[])it(`${stage}: deterministic, seed-sensitive, eligible, cooldown-safe, and forecast stable`,()=>{
  const first=sequence(stage,42);expect(sequence(stage,42)).toEqual(first);
  const variants=Array.from({length:12},(_,seed)=>sequence(stage,seed).join(','));expect(new Set(variants).size).toBeGreaterThan(1);
 });
 it('phase pools are separate and the initial suit never uses ocean',()=>{
  expect(sequence('shen',7,1)).not.toContain('ocean');expect(sequence('shen',7,2)).toContain('ocean');
  expect(sequence('chiang',4,2)).toContain('alarm');
 });
 it('transition clears phase cooldowns, preserves seed and starts with a safe opening',()=>{
  const b=createBattle('shen','hard',undefined,6),next=enterNextPhase({...b,bossHp:0,transitionPending:true});
  expect(next.phase).toBe(2);expect(next.selection!.seed).toBe(6);expect(next.selection!.lastUsed).toEqual({});expect(forecastAction(next)).toBe('normal');
 });
 it('scripted easy/normal are unchanged even with an encounter seed',()=>{
  for(const difficulty of ['easy','normal'] as const){const b=createBattle('xu',difficulty,undefined,6);expect(b.selection).toBeUndefined();expect(forecastAction({...b,turn:2})).toBe('defense');}
 });
 it('knockout, lethal counter and transition never dispatch the committed enemy attack',()=>{
  const base=createBattle('shen','hard',undefined,10);
  for(const b of [{...base,phase:2 as const,bossHp:1},{...base,playerHp:1,counterReady:true}]){const r=playerRound(b,waves);expect(r.action).toBe('none');expect(enemyAction(r.battle,r.action).damage).toBe(0);}
  expect(playerRound({...base,bossHp:1},waves).action).toBe('none');
 });
 it('no eligible pool falls back to normal and invalid calls do not apply damage',()=>{
  const b=createBattle('xu','hard',undefined,8);expect(enemyAction(b,'shock').battle).toBe(b);
  const unavailable:Battle={...b,phase:2};expect(queueEnemyAction(unavailable,8).queued).toBe('normal');
 });
 it('difficulty forecast describes the actual configured obstacles, shortening and healing',()=>{
  const b=createBattle('xu','hard');expect(enemyForecast(b,{phase:'windup',action:'shock',damage:0,healing:0,counterDamage:0}).details[0]).toContain('4 顆');
  expect(enemyForecast(b,{phase:'windup',action:'ultimate',damage:0,healing:0,counterDamage:0}).details[1]).toContain('2.5 秒');
 });
});
