import { describe,it,expect } from 'vitest';
import { createBattle,playerRound,enemyAction,enterCrownPhase,forecastAction,convertCityOrbs,CHIANG_TUNING,TUNING } from '../../src/core/battle/round';
import { generateOpeningBoard,findMatchGroups,type ResolveWave } from '../../src/core/board';
import {createMulberry32} from '../../src/core/rng';
const waves=[{groups:[{kind:'FIRE',cells:[{col:0,row:0},{col:1,row:0},{col:2,row:0}]}]}] as ResolveWave[];
describe('Chiang suit → crown exception',()=>{
 it('first lethal blow queues transition, never victory or retaliation, and caps overkill',()=>{
  const round=playerRound({...createBattle('chiang'),bossHp:1},waves);
  expect(round.damage).toBe(1);expect(round.action).toBe('none');expect(round.battle.transitionPending).toBe(true);expect(round.battle.outcome).toBe('playing');
  expect(enemyAction(round.battle,'normal').damage).toBe(0);expect(playerRound(round.battle,waves).battle).toBe(round.battle);
 });
 it('transitions once, preserves global stats, resets phase-only statuses and grants capped recovery',()=>{
  const dead=playerRound({...createBattle('chiang'),bossHp:1,playerHp:100000,turn:4,phaseTurn:4,shield:false,boosted:true,shortMoveTurns:1,charging:true},waves).battle;
  const crown=enterCrownPhase(dead);
  expect(crown.phase).toBe(2);expect(crown.phaseTurn).toBe(0);expect(crown.turn).toBe(dead.turn);expect(crown.damageDealt).toBe(1);
  expect(crown.bossHp).toBe(CHIANG_TUNING.crownHp);expect(crown.bossMaxHp).toBe(CHIANG_TUNING.crownHp);
  expect(crown.playerHp).toBe(135784);expect(crown.shield).toBe(false);expect(crown.boosted).toBe(false);expect(crown.shortMoveTurns).toBe(0);expect(crown.charging).toBe(false);
  expect(enterCrownPhase(crown)).toBe(crown);expect(forecastAction(crown)).toBe('normal');
 });
 it('transition healing cannot exceed max HP or revive a dead player',()=>{
  const pending={...createBattle('chiang'),bossHp:0,transitionPending:true};
  expect(enterCrownPhase(pending).playerHp).toBe(TUNING.playerHp);
  const lost={...pending,playerHp:0,outcome:'lost' as const};expect(enterCrownPhase(lost)).toBe(lost);
  expect(enterCrownPhase(createBattle())).toEqual(createBattle());
 });
 it('only crown lethal blow wins; damage totals span both phases',()=>{
  const first=playerRound({...createBattle('chiang'),bossHp:1},waves).battle;
  const round=playerRound({...enterCrownPhase(first),bossHp:2},waves);
  expect(round.battle.outcome).toBe('won');expect(round.battle.damageDealt).toBe(3);expect(round.action).toBe('none');expect(round.battle.transitionPending).toBe(false);
 });
 it('milk heals only to boss cap and grants next-turn reduction',()=>{
  const heal=enemyAction({...createBattle('chiang'),bossHp:590000},'heal');
  expect(heal.battle.bossHp).toBe(600000);expect(heal.battle.shield).toBe(true);expect(heal.damage).toBe(0);
  expect(playerRound(heal.battle,waves).damage).toBe(16500);
 });
 it('alarm cannot explode without a charged warning turn, and charge is consumed',()=>{
  const initial=createBattle('chiang');expect(enemyAction(initial,'alarm').damage).toBe(0);
  const charge=enemyAction(initial,'charge');expect(charge.damage).toBe(0);expect(charge.battle.charging).toBe(true);expect(forecastAction(charge.battle)).toBe('alarm');
  const hit=enemyAction(charge.battle,'alarm');expect(hit.damage).toBe(54000);expect(hit.battle.charging).toBe(false);
  expect(enemyAction({...charge.battle,phase:2},'alarm').damage).toBe(68000);
 });
 it('suit and crown have different skill ordering while Xu remains unchanged',()=>{
  const initial=createBattle('chiang');expect(forecastAction({...initial,phaseTurn:1})).toBe('heal');
  expect(forecastAction({...initial,phase:2,phaseTurn:1})).toBe('convert');
  expect(forecastAction({...createBattle(),turn:2})).toBe('defense');
 });
 it('A/B conversion changes colors bijectively without changing hearts, obstacles or auto-matching',()=>{
  const board=generateOpeningBoard(createMulberry32(3)).board;board.cells[0]![0]='OBSTACLE';const copy=structuredClone(board);
  const next=convertCityOrbs(board);expect(board).toEqual(copy);expect(next.cells[0]![0]).toBe('OBSTACLE');expect(findMatchGroups(next)).toEqual([]);
  for(let r=0;r<5;r++)for(let c=0;c<6;c++)if(board.cells[r]![c]==='HEART')expect(next.cells[r]![c]).toBe('HEART');
  let restored=board;for(let i=0;i<5;i++)restored=convertCityOrbs(restored);expect(restored).toEqual(board);
 });
 it('death in either phase ends the battle and cannot transition or act again',()=>{
  for(const phase of [1,2] as const) {
   const lost=enemyAction({...createBattle('chiang'),phase,playerHp:1},'normal').battle;
   expect(lost.outcome).toBe('lost');expect(enterCrownPhase(lost)).toBe(lost);expect(enemyAction(lost,'normal').damage).toBe(0);
  }
 });
});
