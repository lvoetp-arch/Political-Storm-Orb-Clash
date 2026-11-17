import { describe, it, expect } from 'vitest';
import { createBattle, playerRound, enemyAction, TUNING } from '../../src/core/battle/round';
import type { ResolveWave } from '../../src/core/board';
const waves=(...kinds: ('FIRE'|'HEART')[]) => [{groups:kinds.map(kind=>({kind,cells:[{col:0,row:0},{col:1,row:0},{col:2,row:0}]}))}] as ResolveWave[];
describe('prototype battle round',()=>{
  it('resolves combo damage and capped heart healing before enemy action',()=>{
    const initial={...createBattle(),playerHp:TUNING.playerHp-5000};
    const round=playerRound(initial,waves('FIRE','HEART'));
    expect(round.damage).toBe(39600);expect(round.healing).toBe(5000);
    expect(round.battle.playerHp).toBe(TUNING.playerHp);
    expect(enemyAction(round.battle,round.action).battle.playerHp).toBe(TUNING.playerHp-24000);
    expect(initial.bossHp).toBe(TUNING.bossHp);
  });
  it('zero combo still consumes enemy turn; hearts alone do no damage',()=>{
    expect(playerRound(createBattle(),[]).damage).toBe(0);
    expect(enemyAction(playerRound(createBattle(),[]).battle,'normal').damage).toBe(24000);
    expect(playerRound(createBattle(),waves('HEART')).damage).toBe(0);
  });
  it('third turn grants shield, consumed by next player turn, and boosts next normal attack once',()=>{
    const round=playerRound({...createBattle(),turn:2},[]);
    expect(round.action).toBe('defense');
    const defense=enemyAction(round.battle,round.action);
    expect(defense.damage).toBe(0);expect(defense.battle.shield).toBe(true);
    const next=playerRound(defense.battle,waves('FIRE'));
    expect(next.damage).toBe(16500);expect(next.battle.shield).toBe(false);
    const hit=enemyAction(next.battle,next.action);
    expect(hit.damage).toBe(36000);expect(hit.battle.boosted).toBe(false);
    expect(enemyAction(hit.battle,'normal').damage).toBe(24000);
  });
  it('lethal player attack wins before retaliation; terminal states cannot act again',()=>{
    const round=playerRound({...createBattle(),bossHp:1,playerHp:1},waves('FIRE'));
    expect(round.battle.outcome).toBe('won');expect(round.action).toBe('none');
    expect(enemyAction(round.battle,'normal').battle.playerHp).toBe(1);
    expect(playerRound(round.battle,[]).battle).toBe(round.battle);
  });
  it('uses group-size bonuses, total combos and final flooring',()=>{
    const grouped=waves('FIRE','HEART');
    grouped[0]!.groups[0]!.cells.push({col:3,row:0});
    const round=playerRound({...createBattle(),playerHp:1},grouped);
    expect(round.damage).toBe(49500);expect(round.healing).toBe(14400);
    const oddShield=playerRound({...createBattle(),shield:true},waves('FIRE','FIRE','HEART','HEART'));
    expect(oddShield.damage).toBe(Math.floor(66000*1.6*.5));
  });
  it('enemy lethal damage clamps HP and ends battle',()=>{
    const hit=enemyAction({...createBattle(),playerHp:1},'normal');
    expect(hit.damage).toBe(1);expect(hit.battle.playerHp).toBe(0);expect(hit.battle.outcome).toBe('lost');
    expect(enemyAction(hit.battle,'normal').damage).toBe(0);
  });
});
