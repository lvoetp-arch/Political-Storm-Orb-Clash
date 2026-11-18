import {describe,it,expect} from 'vitest';
import {createBattle,enemyAction,forecastAction,playerRound,moveDuration,spawnObstacles,enterNextPhase} from '../../src/core/battle/round';
import {createMulberry32} from '../../src/core/rng/mulberry32';
import {generateOpeningBoard,type ResolveWave} from '../../src/core/board';
import {DIFFICULTIES,type Difficulty} from '../../src/core/battle/difficulty';
describe('difficulty mechanical differences and honest forecasts',()=>{
 for(const difficulty of ['easy','normal','hard'] as Difficulty[])it(`${difficulty}: obstacles and shortening respect difficulty without changing base drag time`,()=>{
  const b=createBattle('xu',difficulty);expect(moveDuration(b)).toBe(5000);
  expect(moveDuration({...b,shortMoveTurns:1})).toBe(DIFFICULTIES[difficulty].shortenedMoveMs);
  const board=generateOpeningBoard(createMulberry32(42)).board;
  const result=spawnObstacles(board,createMulberry32(12),DIFFICULTIES[difficulty].obstacles);
  expect(result.placed).toBe(DIFFICULTIES[difficulty].obstacles);
  let full=result.board;for(let i=0;i<5;i++)full=spawnObstacles(full,createMulberry32(i),4).board;
  expect(full.cells.flat().filter(k=>k==='OBSTACLE')).toHaveLength(6);
 });
 for(const stage of ['xu','chiang','shen'] as const)for(const difficulty of ['easy','normal','hard'] as Difficulty[])it(`${stage}/${difficulty}: forecast matches resolution over phase transitions and battle ends`,()=>{
  let b=createBattle(stage,difficulty,['voice','knowledge','procedure']);
  const waves=[{groups:['FIRE','WATER','HEART'].map(kind=>({kind,cells:[{col:0,row:0},{col:1,row:0},{col:2,row:0}]}))}] as ResolveWave[];
  for(let turn=0;turn<100&&b.outcome==='playing';turn++){
   const predicted=forecastAction(b),r=playerRound(b,waves);b=r.battle;
   if(b.transitionPending){b=enterNextPhase(b);continue;}
   if(b.outcome!=='playing')break;
   expect(r.action).toBe(predicted);b=enemyAction(b,r.action).battle;
   expect(b.playerHp).toBeGreaterThanOrEqual(0);expect(b.bossHp).toBeLessThanOrEqual(b.bossMaxHp);
  }
  expect(b.outcome).not.toBe('playing');
 });
 it('normal retains original milk recovery; easier recovery stays lower than harder',()=>{
  const healed=(d:Difficulty)=>{const b={...createBattle('chiang',d),bossHp:1};return (enemyAction(b,'heal').battle.bossHp-1)/b.bossMaxHp;};
  expect(healed('normal')).toBe(.08);expect(healed('easy')).toBeLessThan(healed('normal'));expect(healed('hard')).toBeGreaterThan(healed('normal'));
 });
});
