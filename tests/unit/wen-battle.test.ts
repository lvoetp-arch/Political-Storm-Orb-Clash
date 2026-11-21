import {describe,it,expect} from 'vitest';
import {createBattle,playerRound,enemyAction,forecastAction,enemyDamageValue,spawnObstacles,packSuitcase,vowComboTarget,TUNING,type EnemyAction} from '../../src/core/battle/round';
import {generateOpeningBoard,resolveBoard,type ResolveWave} from '../../src/core/board';
import {createMulberry32} from '../../src/core/rng';
import {enemyForecast} from '../../src/core/battle/forecast';
import {enemyEvents,playerEvents} from '../../src/core/battle/events';
import {castPlayerSkill,skillUnavailable} from '../../src/core/battle/playerSkills';
import {normalizeTeam} from '../../src/content/playerRoster';
const wave=(combos:number)=>[{groups:Array.from({length:combos},()=>({kind:'FIRE',cells:[{col:0,row:0},{col:1,row:0},{col:2,row:0}]}))}] as ResolveWave[];
describe('C004 five-skill playable encounter',()=>{
 for(const difficulty of ['easy','normal','hard'] as const)it(`${difficulty}: promise is fulfilled before attack calculation, failed challenge expires fairly`,()=>{
  const base=createBattle('wen',difficulty),vow=enemyAction(base,'vow').battle,target=vowComboTarget(base);
  expect(vow.vowTarget).toBe(target);expect(vow.shield).toBe(true);
  const success=playerRound(vow,wave(target)),unshielded=playerRound(base,wave(target));
  expect(success.damage).toBe(unshielded.damage);expect(success.battle.vowResult).toBe('met');expect(success.battle.shield).toBe(false);expect(success.battle.vowTarget).toBeUndefined();
  expect(playerEvents(success,wave(target),vow).some(e=>e.source==='願賭服輸・履約撤盾')).toBe(true);
  const failed=playerRound(vow,wave(1));expect(failed.damage).toBe(Math.floor(playerRound(base,wave(1)).damage/2));expect(failed.battle.vowResult).toBe('missed');expect(failed.battle.shield).toBe(false);expect(failed.battle.vowTarget).toBeUndefined();
  expect(enemyForecast(vow).warnings.join('')).toContain(`${target} Combo`);
 });
 it('gift creates capped clearable obstacles, not suitcase recoloring',()=>{
  const board=generateOpeningBoard(createMulberry32(12)).board,original=structuredClone(board);
  const first=spawnObstacles(board,createMulberry32(4),4),second=spawnObstacles(first.board,createMulberry32(6),4);
  expect(first.placed).toBe(4);expect(second.placed).toBe(2);expect(board).toEqual(original);
  const b=enemyAction(createBattle('wen'),'gift');expect(b.damage).toBe(0);expect(b.battle.playerHp).toBe(TUNING.playerHp);expect(enemyEvents(createBattle('wen'),b.battle,'gift',0)[0]!.detail).toContain('虛構');
  const nearby=structuredClone(board);nearby.cells[0]![0]='OBSTACLE';nearby.cells[0]![1]='FIRE';nearby.cells[0]![2]='FIRE';nearby.cells[0]![3]='FIRE';
  const resolved=resolveBoard(nearby,createMulberry32(1));expect(resolved.waves[0]!.cleared.cells[0]![0]).toBeNull();
 });
 it('suitcase changes exactly six selected ordinary cells, preserves hearts and obstacles, deterministic and bounded',()=>{
  const board=generateOpeningBoard(createMulberry32(12)).board;board.cells[0]![0]='HEART';board.cells[0]![1]='OBSTACLE';const original=structuredClone(board);
  const first=packSuitcase(board,createMulberry32(91));expect(first).toEqual(packSuitcase(board,createMulberry32(91)));expect(first.cells).toHaveLength(6);expect(new Set(first.cells.map(c=>`${c.row},${c.col}`)).size).toBe(6);
  let changed=0;board.cells.forEach((line,row)=>line.forEach((kind,col)=>{if(first.board.cells[row]![col]!==kind)changed++;if(kind==='HEART'||kind==='OBSTACLE')expect(first.board.cells[row]![col]).toBe(kind);}));expect(changed).toBe(6);expect(board).toEqual(original);
  expect(packSuitcase({cells:Array.from({length:5},()=>Array(6).fill('HEART'))},createMulberry32(1)).cells).toEqual([]);
  const b=createBattle('wen');expect(enemyAction(b,'suitcase').battle.playerHp).toBe(b.playerHp);
 });
 it('all five skills occur in scripted play; ultimate warns then necessarily attacks, not a phantom third action',()=>{
  let b=createBattle('wen');const actions:EnemyAction[]=[];
  for(let i=0;i<8;i++){const planned=forecastAction(b),r=playerRound(b,[]);expect(r.action).toBe(planned);actions.push(planned);b=enemyAction(r.battle,r.action).battle;if(planned==='stand'){expect(b.charging).toBe(true);expect(forecastAction(b)).toBe('stand-hit');}if(planned==='stand-hit')expect(b.charging).toBe(false);}
  expect(actions).toEqual(['normal','vow','gift','normal','suitcase','stand','stand-hit','normal']);
  const idle=createBattle('wen');expect(enemyDamageValue(idle,'stand-hit')).toBe(0);expect(enemyAction(idle,'stand-hit').damage).toBe(0);expect(enemyEvents(idle,idle,'stand-hit',0)).toEqual([]);
 });
 it('hard mode forecast stays committed through redraws; charge followup cannot be replaced; seed replay matches',()=>{
  const sequence=(seed:number)=>{let b=createBattle('wen','hard',undefined,seed);const actions:EnemyAction[]=[];
   for(let i=0;i<40;i++){b={...b,playerHp:TUNING.playerHp};const announced=forecastAction(b);for(let j=0;j<10;j++)expect(enemyForecast(b).action).toBe(announced);const r=playerRound(b,[]);expect(r.action).toBe(announced);b=enemyAction(r.battle,r.action).battle;expect(enemyAction(b,r.action).battle).toBe(b);actions.push(r.action);if(r.action==='stand')expect(forecastAction(b)).toBe('stand-hit');}return actions;};
  const first=sequence(42);expect(sequence(42)).toEqual(first);const all=new Set([...first,...sequence(4),...sequence(7)]);for(const skill of ['normal','vow','gift','suitcase','stand','stand-hit'])expect(all.has(skill as EnemyAction)).toBe(true);
 });
 it('single-phase win preempts all retaliation and loss is terminal',()=>{
  const b={...createBattle('wen'),bossHp:1,charging:true},r=playerRound(b,wave(1));expect(r.battle.outcome).toBe('won');expect(r.battle.transitionPending).toBe(false);expect(r.action).toBe('none');expect(enemyAction(r.battle,'stand-hit').battle).toBe(r.battle);
  const lost=enemyAction({...createBattle('wen'),playerHp:1},'normal').battle;expect(lost.outcome).toBe('lost');expect(playerRound(lost,[]).battle).toBe(lost);
 });
 it('ally is independently selectable, has a real active skill and cooldown, preserves hearts and obstacles',()=>{
  expect(normalizeTeam(['promise','voice','knowledge'])).toEqual(['promise','voice','knowledge']);const b=createBattle('wen','normal',['promise','voice','knowledge']);const board=generateOpeningBoard(createMulberry32(9)).board,original=structuredClone(board);
  const cast=castPlayerSkill(b,board,'promise',createMulberry32(3));expect(cast.reason).toBe('');expect(cast.event!.source).toBe('承諾直球');expect(cast.battle.turn).toBe(0);expect(skillUnavailable(cast.battle,cast.board,'promise')).toContain('冷卻');
  let changed=0;board.cells.forEach((line,row)=>line.forEach((kind,col)=>{if(kind!==cast.board.cells[row]![col]){changed++;expect(cast.board.cells[row]![col]).toBe('LIGHT');expect(kind).not.toBe('HEART');expect(kind).not.toBe('OBSTACLE');}}));expect(changed).toBe(4);expect(board).toEqual(original);
 });
});
