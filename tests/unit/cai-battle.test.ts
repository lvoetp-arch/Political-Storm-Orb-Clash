import {describe,it,expect} from 'vitest';
import {createBattle,playerRound,enemyAction,forecastAction,enemyDamageValue,lureHearts,lureHeartCount,TUNING,type EnemyAction} from '../../src/core/battle/round';
import {generateOpeningBoard,type ResolveWave} from '../../src/core/board';
import {createMulberry32} from '../../src/core/rng';
import {enemyForecast} from '../../src/core/battle/forecast';
import {enemyEvents} from '../../src/core/battle/events';
import {castPlayerSkill,skillUnavailable} from '../../src/core/battle/playerSkills';
import {normalizeTeam} from '../../src/content/playerRoster';
const wave=(combos:number)=>[{groups:Array.from({length:combos},()=>({kind:'FIRE',cells:[{col:0,row:0},{col:1,row:0},{col:2,row:0}]}))}] as ResolveWave[];
describe('C006 five-skill playable encounter',()=>{
 it('hike grants a fair one-turn shield and next-normal boost',()=>{
  const hike=enemyAction(createBattle('cai'),'hike');expect(hike.damage).toBe(0);expect(hike.battle.shield).toBe(true);expect(hike.battle.boosted).toBe(true);
  const halved=playerRound(hike.battle,wave(1));expect(halved.damage).toBe(Math.floor(playerRound(createBattle('cai'),wave(1)).damage/2));
  const boosted=enemyDamageValue({...halved.battle,boosted:true,shield:false},'normal');
  expect(boosted).toBe(Math.floor(enemyDamageValue(createBattle('cai'),'normal')*1.5));
 });
 it('cat heals without a lasting shield and is distinct from milk defense',()=>{
  const wounded={...createBattle('cai'),bossHp:1_000_000};const healed=enemyAction(wounded,'cat');
  expect(healed.damage).toBe(0);expect(healed.battle.bossHp).toBe(1_000_000+Math.floor(TUNING.bossHp*.08));expect(healed.battle.shield).toBe(false);
  expect(enemyEvents(wounded,healed.battle,'cat',0)[0]!.detail).toContain('貓奴');
 });
 it('ice converts a bounded set of attack orbs into hearts, preserving obstacles and existing hearts',()=>{
  const board=generateOpeningBoard(createMulberry32(12)).board;board.cells[0]![0]='HEART';board.cells[0]![1]='OBSTACLE';const original=structuredClone(board);
  const first=lureHearts(board,createMulberry32(91),4);expect(first).toEqual(lureHearts(board,createMulberry32(91),4));expect(first.cells).toHaveLength(4);
  let changed=0;board.cells.forEach((line,row)=>line.forEach((kind,col)=>{if(first.board.cells[row]![col]!==kind){changed++;expect(first.board.cells[row]![col]).toBe('HEART');expect(kind).not.toBe('HEART');expect(kind).not.toBe('OBSTACLE');}if(kind==='HEART'||kind==='OBSTACLE')expect(first.board.cells[row]![col]).toBe(kind);}));
  expect(changed).toBe(4);expect(board).toEqual(original);
  expect(lureHeartCount(createBattle('cai','easy'))).toBe(3);expect(lureHeartCount(createBattle('cai','hard'))).toBe(5);
  expect(enemyAction(createBattle('cai'),'ice').battle.playerHp).toBe(TUNING.playerHp);
 });
 it('all five skills occur in scripted play; ultimate warns then necessarily attacks',()=>{
  let b=createBattle('cai');const actions:EnemyAction[]=[];
  for(let i=0;i<8;i++){const planned=forecastAction(b),r=playerRound(b,[]);expect(r.action).toBe(planned);actions.push(planned);b=enemyAction(r.battle,r.action).battle;if(planned==='captain'){expect(b.charging).toBe(true);expect(forecastAction(b)).toBe('captain-hit');}if(planned==='captain-hit')expect(b.charging).toBe(false);}
  expect(actions).toEqual(['normal','hike','cat','normal','ice','captain','captain-hit','normal']);
  const idle=createBattle('cai');expect(enemyDamageValue(idle,'captain-hit')).toBe(0);expect(enemyAction(idle,'captain-hit').damage).toBe(0);expect(enemyEvents(idle,idle,'captain-hit',0)).toEqual([]);
 });
 it('hard mode forecast stays committed through redraws; charge followup cannot be replaced; seed replay matches',()=>{
  const sequence=(seed:number)=>{let b=createBattle('cai','hard',undefined,seed);const actions:EnemyAction[]=[];
   for(let i=0;i<40;i++){b={...b,playerHp:TUNING.playerHp};const announced=forecastAction(b);for(let j=0;j<10;j++)expect(enemyForecast(b).action).toBe(announced);const r=playerRound(b,[]);expect(r.action).toBe(announced);b=enemyAction(r.battle,r.action).battle;actions.push(r.action);if(r.action==='captain')expect(forecastAction(b)).toBe('captain-hit');}return actions;};
  const first=sequence(42);expect(sequence(42)).toEqual(first);const all=new Set([...first,...sequence(4),...sequence(7)]);for(const skill of ['normal','hike','cat','ice','captain','captain-hit'])expect(all.has(skill as EnemyAction)).toBe(true);
 });
 it('single-phase win preempts all retaliation and loss is terminal',()=>{
  const b={...createBattle('cai'),bossHp:1,charging:true},r=playerRound(b,wave(1));expect(r.battle.outcome).toBe('won');expect(r.battle.transitionPending).toBe(false);expect(r.action).toBe('none');expect(enemyAction(r.battle,'captain-hit').battle).toBe(r.battle);
  const lost=enemyAction({...createBattle('cai'),playerHp:1},'normal').battle;expect(lost.outcome).toBe('lost');expect(playerRound(lost,[]).battle).toBe(lost);
 });
 it('ally is independently selectable, has a real active skill and cooldown, preserves hearts and obstacles',()=>{
  expect(normalizeTeam(['rally','voice','knowledge'])).toEqual(['rally','voice','knowledge']);const b=createBattle('cai','normal',['rally','voice','knowledge']);const board=generateOpeningBoard(createMulberry32(9)).board,original=structuredClone(board);
  const cast=castPlayerSkill(b,board,'rally',createMulberry32(3));expect(cast.reason).toBe('');expect(cast.event!.source).toBe('隊長應援');expect(cast.battle.turn).toBe(0);expect(skillUnavailable(cast.battle,cast.board,'rally')).toContain('冷卻');
  let changed=0;board.cells.forEach((line,row)=>line.forEach((kind,col)=>{if(kind!==cast.board.cells[row]![col]){changed++;expect(cast.board.cells[row]![col]).toBe('WOOD');expect(kind).not.toBe('HEART');expect(kind).not.toBe('OBSTACLE');}}));expect(changed).toBe(4);expect(board).toEqual(original);
 });
});
