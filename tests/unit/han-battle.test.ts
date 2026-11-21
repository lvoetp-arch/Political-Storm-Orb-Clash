import {describe,it,expect} from 'vitest';
import {createBattle,playerRound,enemyAction,forecastAction,enemyDamageValue,counterDamageValue,enterNextPhase,moonGlow,dropIngots,sealInk,moveDuration,actionName,HAN_TUNING,TUNING,type EnemyAction} from '../../src/core/battle/round';
import {findOneMatchingMove} from '../../src/core/board/drag';
import {generateOpeningBoard,type ResolveWave,type Board} from '../../src/core/board';
import {createMulberry32} from '../../src/core/rng';
import {castPlayerSkill,skillUnavailable} from '../../src/core/battle/playerSkills';
import {enemyEvents} from '../../src/core/battle/events';
import {normalizeTeam} from '../../src/content/playerRoster';
const wave=(combos:number,kind:'FIRE'|'HEART'='FIRE')=>[{groups:Array.from({length:combos},()=>({kind,cells:[{col:0,row:0},{col:1,row:0},{col:2,row:0}]}))}] as ResolveWave[];
describe('C008 two-phase rally encounter',()=>{
 it('scripts four phase-one skills, then four phase-two skills after transition',()=>{
  let b=createBattle('han');const actions:EnemyAction[]=[];
  for(let i=0;i<8;i++){const planned=forecastAction(b),r=playerRound(b,[]);expect(r.action).toBe(planned);actions.push(planned);b=enemyAction(r.battle,r.action).battle;}
  expect(actions).toEqual(['normal','moon','knee','normal','fortune','moon','knee','normal']);
  const phase2=enterNextPhase({...createBattle('han'),bossHp:0,transitionPending:true});
  expect(phase2.phase).toBe(2);expect(phase2.bossMaxHp).toBe(HAN_TUNING.hallHp);expect(phase2.seals).toEqual([]);expect(forecastAction(phase2)).toBe('normal');
  const second:EnemyAction[]=[];let live=phase2;
  for(let i=0;i<8;i++){const planned=forecastAction(live);second.push(planned);live=enemyAction(playerRound(live,[]).battle,planned).battle;}
  expect(second).toEqual(['normal','ambush','ink','normal','bull','normal','ambush','ink']);
 });
 it('bottle heals, knee counters only a connecting hit, and gavel boosts the next normal',()=>{
  const start={...createBattle('han'),bossHp:100_000};
  const bottle=enemyAction(start,'normal');
  expect(bottle.damage).toBe(HAN_TUNING.bottleDamage);
  expect(bottle.battle.bossHp).toBe(100_000+HAN_TUNING.bottleHeal);
  expect(enemyEvents(start,bottle.battle,'normal',bottle.damage).some(event=>event.effect==='heal')).toBe(true);
  const knee=enemyAction(start,'knee').battle;expect(knee.counterReady).toBe(true);expect(enemyDamageValue(knee,'knee')).toBe(0);
  const hit=playerRound({...knee,bossHp:500_000},wave(1));expect(hit.counterDamage).toBe(counterDamageValue(knee));expect(hit.battle.counterReady).toBe(false);
  const miss=playerRound(knee,[]);expect(miss.counterDamage).toBe(0);expect(miss.battle.counterReady).toBe(true);
  const hall={...createBattle('han'),phase:2 as const,bossHp:HAN_TUNING.hallHp,bossMaxHp:HAN_TUNING.hallHp};
  const gavel=enemyAction(hall,'normal');expect(gavel.damage).toBe(HAN_TUNING.gavelDamage);expect(gavel.battle.boosted).toBe(true);
  expect(enemyDamageValue(gavel.battle,'normal')).toBe(Math.floor(HAN_TUNING.gavelDamage*1.5));
 });
 it('fortune heals on cast and again while ingots remain, without reviving a killing blow',()=>{
  const start={...createBattle('han'),bossHp:100_000};
  const fortune=enemyAction(start,'fortune');
  expect(fortune.damage).toBe(0);expect(fortune.battle.bossHp).toBe(100_000+HAN_TUNING.fortuneHeal);
  const board=generateOpeningBoard(createMulberry32(2)).board;
  const dropped=dropIngots(board,createMulberry32(2));
  expect(dropped.cells).toHaveLength(8);
  const healed=playerRound({...start,bossHp:100_000},wave(1),dropped.board);
  expect(healed.battle.bossHp).toBe(100_000-healed.damage+HAN_TUNING.fortuneHeal);
  const lethal=playerRound({...start,bossHp:1},wave(1),dropped.board);
  expect(lethal.battle.bossHp).toBe(0);expect(lethal.battle.transitionPending).toBe(true);
 });
 it('moon clears obstacles and shortens the next move, ink seals every cell, bull shuffles without resolving',()=>{
  const board=generateOpeningBoard(createMulberry32(5)).board;
  const blocked:Board={...board,cells:board.cells.map((row,r)=>row.map((kind,c)=>r===0&&c<3?'OBSTACLE':kind))};
  const glow=moonGlow(blocked,createMulberry32(5));
  expect(glow.board.cells.flat().includes('OBSTACLE')).toBe(false);
  expect(glow.cells).toHaveLength(8);
  const trimmed=enemyAction(createBattle('han'),'moon').battle;expect(moveDuration(trimmed)).toBe(4000);
  const ink=sealInk(board,createMulberry32(8));
  expect(ink).toHaveLength(6);
  const move=findOneMatchingMove(board);
  expect(move).not.toBeNull();
  expect(ink.some(cell=>(cell.col===move!.a.col&&cell.row===move!.a.row)||(cell.col===move!.b.col&&cell.row===move!.b.row))).toBe(false);
  expect(enemyDamageValue(createBattle('han'),'ink')).toBe(0);
  expect(actionName(createBattle('han'),'convert' as EnemyAction)).toBe('韓小魚');
  expect(actionName(createBattle('han'),'ink')).toBe('君子務本');
  const hall={...createBattle('han'),phase:2 as const};
  expect(enemyAction(hall,'bull').damage).toBe(HAN_TUNING.bullDamage);
  expect(enemyAction(hall,'ambush').battle.counterReady).toBe(true);
 });
 it('wins only after the hall phase and keeps the rally transition guarded',()=>{
  const ending=playerRound({...createBattle('han'),bossHp:1},wave(1));
  expect(ending.battle.outcome).toBe('playing');expect(ending.battle.transitionPending).toBe(true);
  expect(enterNextPhase(createBattle('han'))).toEqual(createBattle('han'));
  const hall=enterNextPhase(ending.battle);
  expect(playerRound({...hall,bossHp:1},wave(1)).battle.outcome).toBe('won');
 });
 it('allies convert ingots to light with a heal buff, and clear locks for a full move',()=>{
  expect(normalizeTeam(['cores','mind','voice'])).toEqual(['cores','mind','voice']);
  const b=createBattle('han','normal',['cores','mind','voice']);
  const board=generateOpeningBoard(createMulberry32(9)).board;
  const blocked:Board={...board,cells:board.cells.map((row,r)=>row.map(kind=>r===4?'OBSTACLE':kind))};
  const cast=castPlayerSkill(b,blocked,'cores',createMulberry32(3));
  expect(cast.reason).toBe('');expect(cast.event!.source).toBe('黃芯世上苦人多');
  expect(cast.board.cells.flat().includes('OBSTACLE')).toBe(false);
  expect(cast.board.cells[4]!.every(kind=>kind==='LIGHT')).toBe(true);
  expect(cast.battle.recoverTurns).toBe(2);
  const hearts=playerRound({...cast.battle,playerHp:10_000},wave(1,'HEART'),cast.board);
  expect(hearts.healing).toBeGreaterThan(0);
  const wounded={...b,playerHp:10_000,seals:[{row:0,col:0}],sealTurns:1,trimTurns:1};
  const mind=castPlayerSkill(wounded,board,'mind',createMulberry32(1));
  expect(mind.reason).toBe('');expect(mind.battle.playerHp).toBe(10_000+Math.floor(TUNING.playerHp*.2));
  expect(mind.battle.sealTurns).toBe(0);expect(moveDuration(mind.battle)).toBe(5000);
  expect(skillUnavailable(mind.battle,mind.board,'mind')).toContain('冷卻');
 });
});
