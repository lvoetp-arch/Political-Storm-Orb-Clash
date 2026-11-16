import { describe, expect, it } from 'vitest';
import { beginGesture, moveGesture, traceSegment } from '../../../src/core/board/gesture';
import { generateOpeningBoard } from '../../../src/core/board';
import { createMulberry32 } from '../../../src/core/rng';

const opening = () => generateOpeningBoard(createMulberry32(42)).board;
describe('pointer gesture', () => {
  it('keeps time unlimited before the first swap, including movement inside one cell', () => {
    const result = moveGesture(opening(), beginGesture(1, {x:.2,y:.2}), {x:.8,y:.8}, 90000);
    expect(result.gesture.deadline).toBeNull();
    expect(result.gesture.swaps).toBe(0);
  });
  it('starts once on the first swap and refuses moves at the deadline', () => {
    const first = moveGesture(opening(), beginGesture(1,{x:.5,y:.5}),{x:1.5,y:.5},100);
    expect(first.gesture.deadline).toBe(5100);
    const second = moveGesture(first.board,first.gesture,{x:2.5,y:.5},300);
    expect(second.gesture.deadline).toBe(5100);
    const expired = moveGesture(second.board,second.gesture,{x:4.5,y:.5},5100);
    expect(expired.expired).toBe(true);
    expect(expired.board).toBe(second.board);
  });
  it('traces shallow fast movement through the cells actually crossed', () => {
    expect(traceSegment({x:.5,y:.5},{x:5.5,y:1.5})).toEqual([
      {col:1,row:0},{col:2,row:0},{col:3,row:1},{col:4,row:1},{col:5,row:1},
    ]);
  });
  it('supports exact diagonals and reversing the whole path', () => {
    const board = opening();
    const first = moveGesture(board,beginGesture(2,{x:.5,y:.5}),{x:4.5,y:4.5},10);
    expect(first.path).toHaveLength(4);
    const back = moveGesture(first.board,first.gesture,{x:.5,y:.5},20);
    expect(back.board).toEqual(board);
    expect(back.gesture.swaps).toBe(8);
  });
  it('clamps a captured pointer outside the board and returns along its edge', () => {
    const first = moveGesture(opening(),beginGesture(1,{x:.5,y:.5}),{x:100,y:.5},10);
    expect(first.gesture.cell).toEqual({col:5,row:0});
    const next = moveGesture(first.board,first.gesture,{x:100,y:100},20);
    expect(next.gesture.cell).toEqual({col:5,row:4});
  });
});
