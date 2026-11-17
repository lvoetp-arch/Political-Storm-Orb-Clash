import { describe, expect, it } from 'vitest';
import { actionForTurn, createBattle, enemyAction, moveDuration, playerRound, spawnObstacles } from '../../src/core/battle/round';
import { applyDragStep, applyGravity, clearGroups, createEmptyBoard, findMatchGroups, generateOpeningBoard, refillBoard, resolveBoard, type Board, type ResolveWave } from '../../src/core/board';
import { beginGesture, moveGesture } from '../../src/core/board/gesture';
import { createMulberry32 } from '../../src/core/rng';
const opening=()=>generateOpeningBoard(createMulberry32(1)).board;
const obstacles=(board:Board)=>board.cells.flat().filter(k=>k==='OBSTACLE').length;
describe('remaining Xu skills',()=>{
  it('telegraphs a repeatable eight-turn sequence containing all three skills',()=>{
    expect(Array.from({length:8},(_,i)=>actionForTurn(i+1))).toEqual(['normal','normal','defense','normal','shock','normal','ultimate','normal']);
    expect(actionForTurn(13)).toBe('shock');expect(actionForTurn(15)).toBe('ultimate');
  });
  it('seeds three distinct obstacles, preserves input and caps accumulation at six',()=>{
    const original=opening();const copy=structuredClone(original);
    const a=spawnObstacles(original,createMulberry32('skill-1-5'));
    expect(a.placed).toBe(3);expect(obstacles(a.board)).toBe(3);expect(original).toEqual(copy);
    expect(spawnObstacles(original,createMulberry32('skill-1-5'))).toEqual(a);
    const b=spawnObstacles(a.board,createMulberry32('skill-1-13'));
    expect(obstacles(b.board)).toBe(6);expect(spawnObstacles(b.board,createMulberry32(42)).placed).toBe(0);
  });
  it('obstacles never match, and ordinary refill never spawns them',()=>{
    const board=createEmptyBoard();board.cells[4]=Array(6).fill('OBSTACLE');
    expect(findMatchGroups(board)).toEqual([]);
    const refilled=refillBoard(board,createMulberry32(5));expect(obstacles(refilled)).toBe(6);
    expect(refilled.cells.flat().every(Boolean)).toBe(true);
    expect(resolveBoard(board,createMulberry32(5)).totalCombo).toBe(0);
  });
  it('adjacent clears remove obstacles once without chaining or adding a combo',()=>{
    const board=createEmptyBoard();board.cells[4]=['FIRE','FIRE','FIRE','OBSTACLE','OBSTACLE','WATER'];
    board.cells[3]![3]='OBSTACLE';
    const groups=findMatchGroups(board);expect(groups).toHaveLength(1);
    const cleared=clearGroups(board,groups);
    expect(cleared.cells[4]![3]).toBeNull();expect(cleared.cells[4]![4]).toBe('OBSTACLE');
    expect(cleared.cells[3]![3]).toBe('OBSTACLE'); // diagonal does not clear
    const damage=playerRound(createBattle(),[{groups} as ResolveWave]).damage;
    expect(damage).toBe(33000);
    expect(board.cells[4]![3]).toBe('OBSTACLE');
  });
  it('obstacles remain movable and fall with surviving orbs',()=>{
    const board=createEmptyBoard();board.cells[0]![0]='OBSTACLE';board.cells[0]![1]='WATER';
    const step=applyDragStep(board,{col:0,row:0},{col:1,row:0});expect(step.swapped).toBe(true);
    expect(step.board.cells[0]![1]).toBe('OBSTACLE');
    expect(applyGravity(step.board).cells[4]![1]).toBe('OBSTACLE');
  });
  it('ultimate shortens only the next effective move and does not consume attack boost',()=>{
    const hit=enemyAction({...createBattle(),boosted:true},'ultimate');
    expect(hit.damage).toBe(32000);expect(hit.battle.boosted).toBe(true);
    expect(moveDuration(hit.battle)).toBe(3000);
    const consumed=playerRound(hit.battle,[]);expect(consumed.battle.shortMoveTurns).toBe(0);
    expect(moveDuration(consumed.battle)).toBe(5000);
    expect(enemyAction(hit.battle,'shock').damage).toBe(28000);
  });
  it('shortened gesture still waits for first exchange, then expires exactly once',()=>{
    const battle=enemyAction(createBattle(),'ultimate').battle;
    const gesture=beginGesture(1,{x:.5,y:.5},moveDuration(battle));
    const held=moveGesture(opening(),gesture,{x:.6,y:.6},80000);expect(held.gesture.deadline).toBeNull();
    const moved=moveGesture(held.board,held.gesture,{x:1.5,y:.5},90000);
    expect(moved.gesture.deadline).toBe(93000);
    const expired=moveGesture(moved.board,moved.gesture,{x:2.5,y:.5},93000);
    expect(expired.expired).toBe(true);expect(expired.board).toBe(moved.board);
    expect(moveDuration(battle)).toBe(3000); // no state mutation just by holding
  });
  it('lethal skills clamp HP; terminal battles ignore subsequent skills',()=>{
    const death=enemyAction({...createBattle(),playerHp:1},'ultimate');
    expect(death.damage).toBe(1);expect(death.battle.outcome).toBe('lost');
    expect(enemyAction(death.battle,'shock').damage).toBe(0);
    const won={...createBattle(),outcome:'won' as const};
    expect(enemyAction(won,'ultimate').battle).toBe(won);
  });
});
