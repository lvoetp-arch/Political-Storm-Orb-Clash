import { describe, expect, it } from "vitest";
import {
  applyDragPath,
  applyDragStep,
  isAdjacent,
  swapOrbs,
  walkAdjacentPath,
} from "../../../src/core/board";
import { createEmptyBoard, getOrb, setOrb } from "../../../src/core/board";

describe("drag", () => {
  it("treats all eight neighbors as adjacent", () => {
    const origin = { col: 2, row: 2 };
    expect(isAdjacent(origin, { col: 3, row: 3 })).toBe(true);
    expect(isAdjacent(origin, { col: 1, row: 1 })).toBe(true);
    expect(isAdjacent(origin, { col: 2, row: 3 })).toBe(true);
    expect(isAdjacent(origin, { col: 4, row: 2 })).toBe(false);
  });

  it("swaps two orbs", () => {
    const board = createEmptyBoard();
    setOrb(board, 0, 0, "FIRE");
    setOrb(board, 1, 0, "WATER");
    const swapped = swapOrbs(board, { col: 0, row: 0 }, { col: 1, row: 0 });
    expect(getOrb(swapped, 0, 0)).toBe("WATER");
    expect(getOrb(swapped, 1, 0)).toBe("FIRE");
    expect(getOrb(board, 0, 0)).toBe("FIRE");
  });

  it("ignores a jump of two cells", () => {
    const board = createEmptyBoard();
    setOrb(board, 0, 0, "FIRE");
    setOrb(board, 2, 0, "WATER");
    const step = applyDragStep(board, { col: 0, row: 0 }, { col: 2, row: 0 });
    expect(step.swapped).toBe(false);
  });

  it("walks a jumped pointer through adjacent cells, including diagonal", () => {
    expect(walkAdjacentPath({ col: 0, row: 0 }, { col: 3, row: 0 })).toEqual([
      { col: 1, row: 0 },
      { col: 2, row: 0 },
      { col: 3, row: 0 },
    ]);
    expect(walkAdjacentPath({ col: 0, row: 0 }, { col: 2, row: 2 })).toEqual([
      { col: 1, row: 1 },
      { col: 2, row: 2 },
    ]);
  });

  it("applies a path including a reverse", () => {
    const board = createEmptyBoard();
    setOrb(board, 0, 0, "FIRE");
    setOrb(board, 1, 0, "WATER");
    setOrb(board, 2, 0, "WOOD");
    const moved = applyDragPath(board, [
      { col: 0, row: 0 },
      { col: 1, row: 0 },
      { col: 2, row: 0 },
      { col: 1, row: 0 },
    ]);
    expect(getOrb(moved, 0, 0)).toBe("WATER");
    expect(getOrb(moved, 1, 0)).toBe("FIRE");
    expect(getOrb(moved, 2, 0)).toBe("WOOD");
  });
});
