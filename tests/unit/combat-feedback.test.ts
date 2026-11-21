import {describe,it,expect} from 'vitest';
import {enemyForecast, type CombatMoment} from '../../src/core/battle/forecast';
import {playerEvents,counterEvent,enemyEvents,phaseHealingEvent,type PendingEvent} from '../../src/core/battle/events';
import {createBattle,playerRound,enemyAction,enemyDamageValue,enterNextPhase,type StageId,type EnemyAction} from '../../src/core/battle/round';
import type {Difficulty} from '../../src/core/battle/difficulty';
import type {ResolveWave} from '../../src/core/board';
const hit=[{groups:[{kind:'FIRE',cells:[{col:0,row:0},{col:1,row:0},{col:2,row:0}]}]}] as ResolveWave[];
const heart=[{groups:[{kind:'HEART',cells:[{col:0,row:1},{col:1,row:1},{col:2,row:1}]}]}] as ResolveWave[];
const moment=(action:EnemyAction,phase:CombatMoment['phase']='windup',damage=0):CombatMoment=>({action,phase,damage,healing:0,counterDamage:0});
describe('enemy feedback follows the actual battle state',()=>{
 for(const stage of ['xu','chiang','shen'] as StageId[])for(const difficulty of ['easy','normal','hard'] as Difficulty[]){
  it(`${stage}/${difficulty}: forecast matches the next surviving action and damage without advancing turns`,()=>{
   let battle=createBattle(stage,difficulty);
   for(let turn=0;turn<8;turn++){
    const copy=structuredClone(battle),forecast=enemyForecast(battle);
    expect(battle).toEqual(copy);expect(enemyForecast(battle)).toEqual(forecast);
    const round=playerRound(battle,[]);expect(forecast.action).toBe(round.action);
    const actual=enemyAction({...round.battle,playerHp:238560},round.action);
    expect(forecast.damage).toBe(actual.damage);
    battle={...actual.battle,playerHp:238560,outcome:'playing'};
   }
  });
 }
 it('previews current windup, rather than skipping ahead to the following turn',()=>{
  const battle={...createBattle('xu'),turn:5};
  expect(enemyForecast(battle).action).toBe('normal');
  const now=enemyForecast(battle,moment('shock'));expect(now.action).toBe('shock');expect(now.damage).toBe(28000);expect(now.timing).toContain('命中');
 });
 it('shows charging without damage, and the next charged alarm at its phase/difficulty value',()=>{
  const ready={...createBattle('chiang','hard'),phaseTurn:3};
  const charge=enemyForecast(ready);expect(charge.action).toBe('charge');expect(charge.damage).toBe(0);expect(charge.details.join(' ')).toContain('70,200');
  const charged=enemyAction(playerRound(ready,[]).battle,'charge').battle;
  expect(enemyForecast(charged).action).toBe('alarm');expect(enemyForecast(charged).damage).toBe(70200);
  const impact=enemyForecast({...charged,charging:false,playerHp:0,outcome:'lost'},moment('alarm','impact',123));
  expect(impact.damage).toBe(123);expect(impact.details[0]).toContain('123');
 });
 it('keeps nominal prediction distinct from actual lethal HP clamp and active warnings',()=>{
  const battle={...createBattle('shen','hard'),playerHp:1,counterReady:true,englishTurns:1};
  expect(enemyForecast(battle).damage).toBe(23400);
  expect(enemyForecast(battle).warnings.join(' ')).toContain('23,400');
  const round=playerRound(battle,hit);expect(round.counterDamage).toBe(1);
  const preview=enemyForecast(round.battle,{...moment(round.action,'player'),counterDamage:round.counterDamage});
  expect(preview.action).toBe('counter');expect(preview.damage).toBe(1);
  const counter=enemyForecast(round.battle,{...moment(round.action,'counter'),counterDamage:1});expect(counter.damage).toBe(1);
 });
 it('states conversion vs shuffle, and transitions without advertising a phantom enemy attack',()=>{
  const conversion=enemyForecast(createBattle('chiang'),moment('convert'));expect(conversion.details.join(' ')).toContain('位置、粉珠及障礙不變');
  const ocean=enemyForecast({...createBattle('shen'),phase:2},moment('ocean'));expect(ocean.details.join(' ')).toContain('數量不變');
  const transition=enemyForecast({...createBattle('chiang'),bossHp:0,transitionPending:true});expect(transition.action).toBe('none');expect(transition.damage).toBe(0);
  expect(enemyForecast({...createBattle(),outcome:'won'}).action).toBe('none');
 });
 it('describes temporary effects and enemy recovery without treating them as player damage',()=>{
  for(const action of ['defense','heal','charge','counter','english'] as EnemyAction[])expect(enemyDamageValue(createBattle('shen'),action)).toBe(0);
  const heal=enemyForecast({...createBattle('chiang','hard'),phase:2,bossMaxHp:937500},moment('heal'));expect(heal.details[0]).toContain('112,500');
  const english=enemyForecast(createBattle('shen'),moment('english'));expect(english.details.join(' ')).toContain('8 格');
  const short=enemyForecast({...createBattle(),shortMoveTurns:1},moment('ultimate'));expect(short.warnings.join(' ')).toContain('3 秒');
 });
});
describe('battle source events reflect actual HP changes',()=>{
 it('records attack, healing, counter and ordinary damage once, with HP conservation',()=>{
  const before={...createBattle('shen'),playerHp:10000,counterReady:true,shield:true};
  const waves=[...hit,...heart],round=playerRound(before,waves);
  const events:PendingEvent[]=playerEvents(round,waves,before);const counter=counterEvent(round);if(counter)events.push(counter);
  const result=enemyAction(round.battle,round.action);events.push(...enemyEvents(round.battle,result.battle,round.action,result.damage));
  expect(events.filter(e=>e.category==='counter')).toHaveLength(1);expect(events.find(e=>e.category==='attack')!.amount).toBe(19800);
  const received=events.filter(e=>e.target==='player');
  const final=before.playerHp+received.filter(e=>e.effect==='heal').reduce((s,e)=>s+e.amount,0)-received.filter(e=>e.effect==='damage').reduce((s,e)=>s+e.amount,0);
  expect(final).toBe(result.battle.playerHp);expect(received.map(e=>e.category)).toEqual(['heart','counter','normal']);
 });
 it('does not count counter activation as damage, or emit counter/enemy damage after a boss knockout',()=>{
  const before=createBattle('shen'),activation=enemyAction(before,'counter');
  const events=enemyEvents(before,activation.battle,'counter',activation.damage);expect(events[0]!.effect).toBe('status');expect(events[0]!.amount).toBe(0);
  const knockout=playerRound({...activation.battle,bossHp:1,phase:2},hit);expect(counterEvent(knockout)).toBeNull();
  expect(enemyEvents(knockout.battle,knockout.battle,'normal',0)).toEqual([]);
 });
 it('records boss healing separately and clamps overheal, including a full-HP +0',()=>{
  const before={...createBattle('chiang'),bossHp:590000},result=enemyAction(before,'heal');
  const event=enemyEvents(before,result.battle,'heal',result.damage)[0]!;expect(event.target).toBe('enemy');expect(event.effect).toBe('heal');expect(event.amount).toBe(10000);
  const full=createBattle('chiang'),unchanged=enemyAction(full,'heal');expect(enemyEvents(full,unchanged.battle,'heal',0)[0]!.amount).toBe(0);
  expect(playerEvents(playerRound(createBattle(),heart),heart)[0]!.amount).toBe(0);
 });
 it('distinguishes skill vs normal damage and does not record terminal follow-up actions',()=>{
  const battle={...createBattle('xu','hard'),playerHp:7},result=enemyAction(battle,'shock');
  const row=enemyEvents(battle,result.battle,'shock',result.damage)[0]!;expect(row.amount).toBe(7);expect(row.category).toBe('skill');
  expect(enemyEvents(result.battle,result.battle,'normal',0)).toEqual([]);
 });
 it('records only the actual crown transition recovery and no rally or repeated recovery',()=>{
  const before={...createBattle('chiang'),playerHp:230000,bossHp:0,transitionPending:true},next=enterNextPhase(before);
  expect(phaseHealingEvent(before,next)!.amount).toBe(8560);expect(phaseHealingEvent(next,next)).toBeNull();
  const shen={...createBattle('shen'),playerHp:12345,bossHp:0,transitionPending:true};expect(phaseHealingEvent(shen,enterNextPhase(shen))).toBeNull();
 });
});
