import {describe,it,expect} from 'vitest';
import {createBattle,playerRound,enemyAction,forecastAction,shuffleCrowdBoard,enterRallyPhase,TUNING} from '../../src/core/battle/round';
import {generateOpeningBoard,hasMatch,findOneMatchingMove,type ResolveWave} from '../../src/core/board';
import {createMulberry32} from '../../src/core/rng';
const hit=[{groups:[{kind:'FIRE',cells:[{col:0,row:0},{col:1,row:0},{col:2,row:0}]}]}] as ResolveWave[];
describe('Shen rally battle',()=>{
 it('uses legislature then rally patterns and only wins after rally',()=>{
  let b=createBattle('shen');expect(b.bossHp).toBe(600000);
  const actions=[];for(let i=0;i<6;i++){actions.push(forecastAction(b));b=playerRound(b,[]).battle;}
  expect(actions).toEqual(['normal','counter','normal','english','normal','counter']);
  const won=playerRound({...b,bossHp:1},hit);expect(won.battle.outcome).toBe('playing');expect(won.battle.transitionPending).toBe(true);const rally=enterRallyPhase(won.battle);expect(rally.bossHp).toBe(750000);expect(forecastAction({...rally,phaseTurn:5})).toBe('ocean');expect(playerRound({...rally,bossHp:1},hit).battle.outcome).toBe('won');
 });
 it('A+ activates without damage and retaliates only after taking a surviving hit',()=>{
  const armed=enemyAction(createBattle('shen'),'counter');expect(armed.damage).toBe(0);expect(armed.battle.counterReady).toBe(true);
  const miss=playerRound(armed.battle,[]);expect(miss.counterDamage).toBe(0);expect(miss.battle.counterReady).toBe(true);
  const round=playerRound(armed.battle,hit);expect(round.damage).toBe(16500);expect(round.counterDamage).toBe(18000);expect(round.battle.playerHp).toBe(TUNING.playerHp-18000);expect(round.battle.counterReady).toBe(false);
  expect(playerRound(round.battle,hit).counterDamage).toBe(0);
  expect(playerRound({...armed.battle,bossHp:1,playerHp:1},hit).counterDamage).toBe(0);
  const fatal=playerRound({...armed.battle,playerHp:1},hit);expect(fatal.battle.outcome).toBe('lost');expect(fatal.counterDamage).toBe(1);expect(enemyAction(fatal.battle,'normal').damage).toBe(0);
 });
 it('English lasts one actual move and ocean has its own damage',()=>{
  const english=enemyAction(createBattle('shen'),'english');expect(english.damage).toBe(0);expect(english.battle.englishTurns).toBe(1);
  expect(playerRound(english.battle,[]).battle.englishTurns).toBe(0);
  expect(enemyAction(createBattle('shen'),'ocean').damage).toBe(42000);
  expect(createBattle('xu').counterReady).toBe(false);expect(createBattle('chiang').englishTurns).toBe(0);
 });
 it('ocean deterministically permutes all 30 existing tokens into a stable playable board',()=>{
  for(let seed=0;seed<40;seed++){
   const board=generateOpeningBoard(createMulberry32(seed)).board;const before=JSON.stringify(board);
   const after=shuffleCrowdBoard(board,createMulberry32('ocean-'+seed));
   expect(JSON.stringify(board)).toBe(before);expect(after.cells.flat().slice().sort()).toEqual(board.cells.flat().slice().sort());expect(after).not.toEqual(board);expect(hasMatch(after)).toBe(false);expect(findOneMatchingMove(after)).toBeTruthy();
   expect(after).toEqual(shuffleCrowdBoard(board,createMulberry32('ocean-'+seed)));
  }
 });
});

it('rally transition is guarded, idempotent, clears statuses and preserves HP/turn/damage',()=>{
 const initial=createBattle('shen');expect(enterRallyPhase(initial)).toBe(initial);expect(enterRallyPhase(createBattle('chiang')).stage).toBe('chiang');
 const pending=playerRound({...initial,bossHp:1,playerHp:123456,englishTurns:1,counterReady:true,shield:true,turn:4,phaseTurn:4},hit).battle;
 expect(enemyAction(pending,'normal').damage).toBe(0);expect(playerRound(pending,hit).battle).toBe(pending);
 const next=enterRallyPhase({...pending,counterReady:true,englishTurns:1,charging:true,shortMoveTurns:1});expect(next.phase).toBe(2);expect(next.phaseTurn).toBe(0);expect(next.playerHp).toBe(123456);expect(next.turn).toBe(pending.turn);expect(next.damageDealt).toBe(pending.damageDealt);expect(next.counterReady).toBe(false);expect(next.englishTurns).toBe(0);expect(next.charging).toBe(false);expect(next.shortMoveTurns).toBe(0);expect(enterRallyPhase(next)).toBe(next);
 expect(enterRallyPhase({...pending,playerHp:0})).toEqual({...pending,playerHp:0});
});
