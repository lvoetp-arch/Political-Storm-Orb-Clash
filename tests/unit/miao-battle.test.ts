import {describe,it,expect} from 'vitest';
import {createBattle,playerRound,enemyAction,forecastAction,enemyDamageValue,counterDamageValue,enterNextPhase,sealPriceTags,recolorFormula,shuffleLeopard,sortClassroom,moveDuration,actionName,MIAO_TUNING,TUNING,type EnemyAction} from '../../src/core/battle/round';
import {generateOpeningBoard,type ResolveWave} from '../../src/core/board';
import {createMulberry32} from '../../src/core/rng';
import {castPlayerSkill,skillUnavailable} from '../../src/core/battle/playerSkills';
import {enemyEvents} from '../../src/core/battle/events';
import {normalizeTeam} from '../../src/content/playerRoster';
import {moveGesture,beginGesture} from '../../src/core/board/gesture';
const wave=(combos:number,kind:'FIRE'|'WOOD'='FIRE')=>[{groups:Array.from({length:combos},()=>({kind,cells:[{col:0,row:0},{col:1,row:0},{col:2,row:0}]}))}] as ResolveWave[];
describe('C007 two-phase classroom encounter',()=>{
 it('keeps Miao skill names on her own moves',()=>{
  const battle=createBattle('miao');
  expect(actionName(battle,'counter')).toBe('退件反擊');
  expect(actionName(battle,'stamp')).toBe('複製貼上？當我瞎了？');
  expect(actionName(battle,'convert')).toBe('喵雅雅');
  expect(actionName({...battle,phase:2},'normal')).toBe('給我坐下聽 35 分鐘！');
 });
 it('scripts four phase-one skills, then four phase-two skills after transition',()=>{
  let b=createBattle('miao');const actions:EnemyAction[]=[];
  for(let i=0;i<8;i++){const planned=forecastAction(b),r=playerRound(b,[]);expect(r.action).toBe(planned);actions.push(planned);b=enemyAction(r.battle,r.action).battle;}
  expect(actions).toEqual(['normal','stamp','audit','normal','formula','stamp','audit','normal']);
  const phase2=enterNextPhase({...createBattle('miao'),bossHp:0,transitionPending:true});
  expect(phase2.phase).toBe(2);expect(phase2.bossMaxHp).toBe(MIAO_TUNING.streamHp);expect(phase2.seals).toEqual([]);expect(forecastAction(phase2)).toBe('normal');
  const second:EnemyAction[]=[];let live=phase2;
  for(let i=0;i<8;i++){const planned=forecastAction(live);second.push(planned);live=enemyAction(playerRound(live,[]).battle,planned).battle;}
  expect(second).toEqual(['normal','leopard','applause','normal','google','normal','leopard','applause']);
 });
 it('math hits through a ward, stamp strips it and counters only a connecting hit',()=>{
  const warded=createBattle('miao','normal',['procedure','voice','knowledge']);
  const armed=castPlayerSkill(warded,generateOpeningBoard(createMulberry32(1)).board,'procedure',createMulberry32(1)).battle;
  expect(enemyDamageValue(armed,'normal')).toBe(MIAO_TUNING.mathDamage);
  expect(enemyDamageValue({...armed,phase:2},'normal')).toBeLessThan(MIAO_TUNING.lectureDamage);
  const stamp=enemyAction(armed,'stamp').battle;expect(stamp.counterReady).toBe(true);expect(stamp.party?.ward).toBe(false);expect(stamp.shield).toBe(false);
  const hit=playerRound({...stamp,bossHp:500_000},wave(1));expect(hit.counterDamage).toBe(counterDamageValue(stamp));expect(hit.battle.counterReady).toBe(false);
  const miss=playerRound(stamp,[]);expect(miss.counterDamage).toBe(0);expect(miss.battle.counterReady).toBe(true);
 });
 it('lecture heals without exceeding max hp, google damages, and neither resolves the board',()=>{
  const wounded={...createBattle('miao'),phase:2 as const,bossHp:100_000,bossMaxHp:MIAO_TUNING.streamHp};
  const lecture=enemyAction(wounded,'normal');expect(lecture.damage).toBe(MIAO_TUNING.lectureDamage);expect(lecture.battle.bossHp).toBe(100_000+MIAO_TUNING.lectureHeal);
  const full=enemyAction({...wounded,bossHp:wounded.bossMaxHp},'normal');expect(full.battle.bossHp).toBe(wounded.bossMaxHp);
  expect(enemyEvents(wounded,lecture.battle,'normal',lecture.damage).some(event=>event.effect==='heal')).toBe(true);
  const google=enemyAction(wounded,'google');expect(google.damage).toBe(MIAO_TUNING.googleDamage);expect(google.battle.playerHp).toBeLessThan(TUNING.playerHp);
  const board=generateOpeningBoard(createMulberry32(3)).board,sorted=sortClassroom(board);
  expect(sorted.cells.flat().slice().sort()).toEqual(board.cells.flat().slice().sort());
  expect(sorted).toEqual(sortClassroom(board));
 });
 it('locks, recolors, shuffles and shortens without touching unrelated cells',()=>{
  const board=generateOpeningBoard(createMulberry32(8)).board;board.cells[0]![0]='HEART';board.cells[0]![1]='OBSTACLE';
  const seals=sealPriceTags(board,createMulberry32(4));expect(seals).toHaveLength(6);expect(board.cells[0]![0]).toBe('HEART');
  const gesture=moveGesture(board,beginGesture(1,{x:.5,y:.5}),{x:2.5,y:.5},0,cell=>seals.some(seal=>seal.col===cell.col&&seal.row===cell.row));
  expect(gesture.path.every(cell=>!seals.some(seal=>seal.col===cell.col&&seal.row===cell.row))).toBe(true);
  const colored=recolorFormula(board,createMulberry32(5),'LIGHT');
  expect(colored.cells.length).toBeLessThanOrEqual(8);
  colored.cells.forEach(cell=>expect(colored.board.cells[cell.row]![cell.col]).toBe('LIGHT'));
  expect(colored.board.cells[0]![0]).toBe('HEART');expect(colored.board.cells[0]![1]).toBe('OBSTACLE');
  const moved=shuffleLeopard(board,createMulberry32(6));expect(moved.cells).toHaveLength(8);
  const before=board.cells.flat().slice().sort().join(),after=moved.board.cells.flat().slice().sort().join();expect(after).toBe(before);
  const trimmed=enemyAction(createBattle('miao'),'leopard').battle;expect(moveDuration(trimmed)).toBe(4000);
  expect(moveDuration(playerRound(trimmed,[]).battle)).toBe(5000);
 });
 it('phase one ends in a transition and phase two knockout wins',()=>{
  const ending=playerRound({...createBattle('miao'),bossHp:1},wave(1));
  expect(ending.battle.outcome).toBe('playing');expect(ending.battle.transitionPending).toBe(true);expect(ending.action).toBe('none');
  const won=playerRound({...enterNextPhase(ending.battle),bossHp:1},wave(1));
  expect(won.battle.outcome).toBe('won');expect(won.battle.phase).toBe(2);
 });
 it('allies clear tags or heal and drop wood and hearts',()=>{
  expect(normalizeTeam(['pages','soccer','voice'])).toEqual(['pages','soccer','voice']);
  const board=generateOpeningBoard(createMulberry32(9)).board;board.cells[1]![1]='OBSTACLE';
  const b={...createBattle('miao','normal',['pages','soccer','voice']),seals:[{row:0,col:0}],sealTurns:1};
  const pages=castPlayerSkill(b,board,'pages',createMulberry32(2));
  expect(pages.reason).toBe('');expect(pages.battle.seals).toEqual([]);expect(pages.board.cells[1]![1]).toBe('WOOD');
  expect(skillUnavailable(pages.battle,pages.board,'pages')).toContain('冷卻');
  const wounded={...b,playerHp:1_000};
  const soccer=castPlayerSkill(wounded,board,'soccer',createMulberry32(3));
  expect(soccer.battle.playerHp).toBe(1_000+Math.floor(TUNING.playerHp*.2));
  const dropped=soccer.board.cells.flat().filter((kind,index)=>kind!==board.cells.flat()[index]);
  expect(dropped.length).toBeGreaterThan(0);expect(dropped.every(kind=>kind==='WOOD'||kind==='HEART')).toBe(true);
 });
});
