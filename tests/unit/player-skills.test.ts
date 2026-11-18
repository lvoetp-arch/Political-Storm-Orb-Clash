import {describe,it,expect} from 'vitest';
import {createBattle,playerRound,enemyAction,enemyDamageValue,counterDamageValue,enterNextPhase,TUNING} from '../../src/core/battle/round';
import {castPlayerSkill,skillUnavailable} from '../../src/core/battle/playerSkills';
import {specialtyMultiplier,skillRemaining} from '../../src/core/team/abilities';
import {summarizeBattle} from '../../src/core/battle/summary';
import {enemyForecast} from '../../src/core/battle/forecast';
import {createMulberry32} from '../../src/core/rng';
import {generateOpeningBoard,ORB_KINDS,type ResolveWave,type OrbKind} from '../../src/core/board';
const board=()=>generateOpeningBoard(createMulberry32(1)).board;
const cast=(battle:ReturnType<typeof createBattle>,id:Parameters<typeof castPlayerSkill>[2],b=board())=>castPlayerSkill(battle,b,id,createMulberry32('skill-test'));
const wave=(kind:OrbKind,size=3)=>[{groups:[{kind,cells:Array.from({length:size},(_,col)=>({col,row:0}))}]}] as ResolveWave[];
describe('functional orb specialties',()=>{
 it('all five attacking kinds share the same base without specialists and hearts only heal',()=>{
  for(const kind of ORB_KINDS.filter(k=>k!=='HEART'))expect(playerRound(createBattle(),wave(kind)).damage).toBe(33000);
  const battle=createBattle('xu','normal',['voice','knowledge','participation']);
  expect(playerRound(battle,wave('FIRE')).damage).toBe(41250);expect(playerRound(battle,wave('DARK')).damage).toBe(33000);expect(playerRound(battle,wave('LIGHT')).damage).toBe(33000);expect(playerRound(battle,wave('HEART')).damage).toBe(0);
 });
 it('applies specialty before combo and shield, clamps actual damage, never specializes obstacles or healing',()=>{
  const battle={...createBattle('xu','normal',['voice','knowledge','participation']),shield:true,bossHp:1000000};
  expect(playerRound(battle,[{groups:[...wave('FIRE')[0]!.groups,...wave('DARK')[0]!.groups]}] as ResolveWave[]).damage).toBe(44550);
  expect(playerRound({...battle,bossHp:5},wave('FIRE')).damage).toBe(5);expect(specialtyMultiplier(battle.party,'HEART')).toBe(1);expect(specialtyMultiplier(battle.party,'OBSTACLE')).toBe(1);
 });
});
describe('member active skills',()=>{
 for(const id of ['voice','knowledge'] as const)it(`${id}: seeded conversion preserves hearts/obstacles and does not spend a turn`,()=>{
  const battle=createBattle('xu','normal',['voice','knowledge','participation']),b=board();b.cells[0]![0]='HEART';b.cells[0]![1]='OBSTACLE';const before=structuredClone({battle,b});
  const a=cast(battle,id,b),again=cast(battle,id,b);expect(a.board).toEqual(again.board);expect({battle,b}).toEqual(before);expect(a.battle.turn).toBe(0);
  expect(a.board.cells.flat().filter((kind,i)=>kind!==b.cells.flat()[i])).toHaveLength(4);expect(a.board.cells[0]![0]).toBe('HEART');expect(a.board.cells[0]![1]).toBe('OBSTACLE');
  expect(skillRemaining(a.battle.party,id,0)).toBe(4);expect(cast(a.battle,id,a.board).event).toBeNull();
 });
 it('rejects no-target conversion, non-party, terminal and transition casts without consuming RNG or state',()=>{
  const battle=createBattle('xu','normal',['voice','knowledge','participation']),b={cells:Array.from({length:5},()=>Array<OrbKind>(6).fill('HEART'))};
  const rng={...createMulberry32(1),int:()=>{throw Error('unexpected rng');},next:()=>{throw Error('unexpected rng');}};
  expect(castPlayerSkill(battle,b,'voice',rng).battle).toBe(battle);expect(cast(battle,'oversight').event).toBeNull();expect(cast({...battle,outcome:'won'},'voice').event).toBeNull();expect(cast({...battle,transitionPending:true},'voice').event).toBeNull();
 });
 it('heals actual missing HP, rejects full HP, records skill recovery separately',()=>{
  const battle={...createBattle('xu','normal',['voice','knowledge','participation']),playerHp:100000};const a=cast(battle,'participation');expect(a.battle.playerHp).toBe(147712);expect(a.event?.amount).toBe(47712);
  expect(summarizeBattle([{...a.event!,id:1}]).skillHealing).toBe(47712);expect(summarizeBattle([{...a.event!,id:1}]).heartHealing).toBe(0);
  expect(cast({...battle,playerHp:TUNING.playerHp-100},'participation').event?.amount).toBe(100);expect(cast({...battle,playerHp:TUNING.playerHp},'participation').event).toBeNull();
 });
 it('ward reduces actual normal/skill/counter damage and forecasts, expires after status actions too',()=>{
  let battle=createBattle('shen','normal',['procedure','oversight','participation']);battle=cast(battle,'procedure').battle;
  expect(enemyDamageValue(battle,'normal')).toBe(12600);expect(counterDamageValue(battle)).toBe(12600);expect(enemyForecast(battle).damage).toBe(12600);
  const round=playerRound({...battle,counterReady:true},wave('FIRE'));expect(round.counterDamage).toBe(12600);expect(round.battle.party?.ward).toBe(true);
  const hit=enemyAction(round.battle,'normal');expect(hit.damage).toBe(12600);expect(hit.battle.party?.ward).toBe(false);expect(enemyDamageValue(hit.battle,'normal')).toBe(18000);
  expect(enemyAction(battle,'english').battle.party?.ward).toBe(false);expect(enemyAction(battle,'none').battle.party?.ward).toBe(true);expect(enemyAction(battle,'alarm').battle.party?.ward).toBe(true);
 });
 it('ward preserves difficulty scaling and lethal clamping',()=>{
  const battle=cast(createBattle('chiang','hard',['procedure','oversight','participation']),'procedure').battle;
  expect(enemyAction({...battle,charging:true},'alarm').damage).toBe(49140);expect(enemyAction({...battle,playerHp:2},'normal').damage).toBe(2);
 });
 it('cleanses time/English and at most three obstacles without erasing other negative or enemy mechanics',()=>{
  const battle={...createBattle('shen','normal',['procedure','oversight','participation']),shortMoveTurns:1,englishTurns:1,counterReady:true,shield:true},b=board();for(let i=0;i<5;i++)b.cells[0]![i]='OBSTACLE';const before=structuredClone(b);
  const a=cast(battle,'oversight',b);expect(a.battle.shortMoveTurns).toBe(0);expect(a.battle.englishTurns).toBe(0);expect(a.battle.counterReady).toBe(true);expect(a.battle.shield).toBe(true);expect(a.board.cells.flat().filter(k=>k==='OBSTACLE')).toHaveLength(2);expect(b).toEqual(before);
  expect(skillUnavailable(createBattle('xu','normal',['procedure','oversight','participation']),board(),'oversight')).toMatch(/沒有/);
 });
 it('cooldowns follow valid global turns and survive phase transitions; retry resets',()=>{
  let battle=cast(createBattle('chiang','normal',['voice','knowledge','procedure']),'voice').battle;
  for(let turn=1;turn<=4;turn++){battle=enemyAction(playerRound(battle,[]).battle,'normal').battle;expect(skillRemaining(battle.party,'voice',battle.turn)).toBe(4-turn);}
  const phase=enterNextPhase({...battle,phase:1,transitionPending:true});expect(phase.party).toEqual(battle.party);expect(phase.turn).toBe(battle.turn);expect(createBattle('chiang','normal',battle.party!.members).party?.readyAt).toEqual({});
 });
});
