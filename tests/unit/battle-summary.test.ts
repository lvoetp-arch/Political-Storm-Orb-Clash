import {describe,it,expect} from 'vitest';
import {summarizeBattle} from '../../src/core/battle/summary';
import type {BattleEvent} from '../../src/core/battle/events';
const event=(changes:Partial<BattleEvent>):BattleEvent=>({id:1,turn:1,phase:1,target:'player',effect:'damage',category:'normal',source:'普攻',amount:100,detail:'',...changes});
describe('ending source summary',()=>{
 it('combines both phases, sorts actual damage and keeps same-name categories separate',()=>{
  const events=[event({}),event({phase:2,amount:50}),event({source:'A+',category:'counter',amount:200}),event({source:'普攻',category:'skill',amount:25}),event({target:'enemy',amount:9000}),event({effect:'status',amount:0})];
  const copy=structuredClone(events),summary=summarizeBattle(events);
  expect(summary.damageTaken).toBe(375);expect(summary.sources.map(s=>s.amount)).toEqual([200,150,25]);expect(summary.sources[0]?.percent).toBe(53);expect(events).toEqual(copy);
 });
 it('keeps actual heart, transition and enemy recovery distinct without subtracting incoming damage',()=>{
  const summary=summarizeBattle([event({amount:17}),event({effect:'heal',category:'heart',amount:5}),event({effect:'heal',category:'phase-heal',amount:3}),event({effect:'heal',target:'enemy',amount:99}),event({effect:'heal',category:'heart',amount:0})]);
  expect(summary).toMatchObject({damageTaken:17,heartHealing:5,phaseHealing:3,enemyHealing:99});
 });
 it('supports empty and zero-damage encounters without NaN or fabricated sources',()=>{
  expect(summarizeBattle([])).toEqual({damageTaken:0,heartHealing:0,phaseHealing:0,enemyHealing:0,skillHealing:0,sources:[]});expect(summarizeBattle([event({amount:0})]).sources).toEqual([]);
 });
 it('retains every source even though the ending displays only the top three',()=>{
  const summary=summarizeBattle(Array.from({length:7},(_,i)=>event({source:`招式${i}`,amount:i+1})));
  expect(summary.sources).toHaveLength(7);expect(summary.damageTaken).toBe(28);expect(summary.sources.reduce((sum,row)=>sum+row.amount,0)).toBe(28);
 });
});
