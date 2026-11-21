import {describe,it,expect} from 'vitest';
import {createBattle,playerRound,enemyAction,forecastAction,shuffleCrowdBoard,enterRallyPhase,moveDuration,actionName,TUNING} from '../../src/core/battle/round';
import {MOVE_TIME_MS} from '../../src/core/board';
import {ENEMY_SKILL_POOLS} from '../../src/content/enemySkills';
import {shenFrameCoversBoard,shenSkillFrame,shenAllyFrame} from '../../src/ui/shenPresentation';
import {SHEN_LINES} from '../../src/content/shenArt';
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

it('restores the attached skill names, phase-2 counter, and the hard-only meme penalty',()=>{
 expect(actionName(createBattle('shen'),'english')).toBe('博士學霸・英文通');
 expect(actionName(createBattle('shen'),'normal')).toBe('學霸論述');
 expect(actionName({...createBattle('shen'),phase:2},'normal')).toBe('學霸論述（群眾演說版）');
 expect(SHEN_LINES[1].normal).toContain('法條跟邏輯定義清楚');
 expect(SHEN_LINES[2].ocean).toContain('台北大洋流啟動');
 expect(SHEN_LINES.transition).toContain('不是以外表取勝');
 const armed=enemyAction({...createBattle('shen'),phase:2,bossHp:750000,bossMaxHp:750000},'counter');
 const lived=playerRound(armed.battle,hit);
 expect(lived.counterDamage).toBe(18000);expect(lived.battle.counterReady).toBe(true);expect(lived.battle.bossHp).toBeGreaterThan(0);
 expect(playerRound({...armed.battle,bossHp:1},hit).counterDamage).toBe(0);
 const meme=enemyAction(createBattle('shen'),'meme');
 expect(meme.damage).toBe(0);expect(moveDuration(meme.battle)).toBe(MOVE_TIME_MS-1500);
 expect(moveDuration(playerRound(meme.battle,[]).battle)).toBe(MOVE_TIME_MS);
 expect(ENEMY_SKILL_POOLS.shen[1].some(skill=>skill.action==='meme')).toBe(true);
 expect(ENEMY_SKILL_POOLS.shen[2].some(skill=>skill.action==='meme')).toBe(false);
 expect(shenFrameCoversBoard(shenSkillFrame('ocean','impact',.55,false))).toBe(true);
 expect(shenFrameCoversBoard(shenSkillFrame('ocean','windup',.2,false))).toBe(false);
 expect(shenFrameCoversBoard(shenSkillFrame('normal','impact',1,false))).toBe(true);
 expect(shenFrameCoversBoard(shenSkillFrame('english','impact',.4,false))).toBe(true);
 expect(shenFrameCoversBoard(shenAllyFrame('participation',1,false))).toBe(true);
 expect(shenFrameCoversBoard(shenAllyFrame('knowledge',1,false))).toBe(true);
});
