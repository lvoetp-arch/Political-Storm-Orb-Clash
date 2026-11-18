import { describe, expect, it } from 'vitest';
import { createBattle, enemyAction, enterNextPhase, moveDuration, playerRound, type StageId } from '../../src/core/battle/round';
import { difficultyHp, difficultyDamage, parseDifficulty, type Difficulty } from '../../src/core/battle/difficulty';
import type { ResolveWave } from '../../src/core/board';

describe('encounter difficulty preserves gesture rules and phase continuity',()=>{
  it('defaults invalid difficulty to normal and leaves all three options directly available',()=>{
    expect(parseDifficulty('garbage')).toBe('normal');expect(parseDifficulty(null)).toBe('normal');
    for(const id of ['easy','normal','hard'])expect(parseDifficulty(id)).toBe(id);
  });
  for(const stage of ['xu','chiang','shen'] as StageId[]) {
    for(const difficulty of ['easy','normal','hard'] as Difficulty[]) {
      it(`${stage}/${difficulty} scales enemy HP and damage, never team HP or movement time`,()=>{
        const normal=createBattle(stage),battle=createBattle(stage,difficulty);
        expect(battle.bossMaxHp).toBe(difficultyHp(normal.bossMaxHp,difficulty));
        expect(battle.playerHp).toBe(normal.playerHp);
        expect(moveDuration(battle)).toBe(moveDuration(normal));
        expect(enemyAction(battle,'normal').damage).toBe(difficultyDamage(enemyAction(normal,'normal').damage,difficulty));
        const next=enterNextPhase({...battle,transitionPending:stage!=='xu',bossHp:0});
        expect(next.difficulty).toBe(difficulty);
        if(stage!=='xu') {
          expect(next.phase).toBe(2);expect(next.outcome).toBe('playing');
          expect(next.bossMaxHp).toBe(difficultyHp(750000,difficulty));
        }
      });
    }
  }
  it('scales reactive counters but never counters after a final-phase knockout',()=>{
    const waves=[{groups:[{kind:'FIRE',cells:[{col:0,row:0},{col:1,row:0},{col:2,row:0}]}]}] as ResolveWave[];
    const battle={...createBattle('shen','hard'),counterReady:true};
    expect(playerRound(battle,waves).counterDamage).toBe(23400);
    const knockout=playerRound({...battle,phase:2,bossHp:1},waves);
    expect(knockout.counterDamage).toBe(0);expect(knockout.battle.outcome).toBe('won');
  });
});
