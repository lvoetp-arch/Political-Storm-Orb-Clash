import { describe, expect, it } from "vitest";
import { createMulberry32 } from "../../../src/core/rng";
import {
  COLS,
  ROWS,
  applyGravity,
  createEmptyBoard,
  forEachCell,
  hasMatch,
  resolveBoard,
  setOrb,
  type OrbKind,
} from "../../../src/core/board";

function fill(rows: (OrbKind | null)[][]) {
  const board = createEmptyBoard();
  rows.forEach((row, r) => {
    row.forEach((kind, c) => setOrb(board, c, r, kind));
  });
  return board;
}

describe("resolve", () => {
  it("drops orbs downward and keeps order", () => {
    const board = fill([
      ["FIRE", "WATER", "WOOD", "LIGHT", "DARK", "HEART"],
      [null, "WATER", "WOOD", "LIGHT", "DARK", "HEART"],
      ["FIRE", "WATER", "WOOD", "LIGHT", "DARK", "HEART"],
      [null, "WATER", "WOOD", "LIGHT", "DARK", "HEART"],
      ["FIRE", "WATER", "WOOD", "LIGHT", "DARK", "HEART"],
    ]);
    const fallen = applyGravity(board);
    expect(fallen.cells.map((row) => row[0])).toEqual([
      null,
      null,
      "FIRE",
      "FIRE",
      "FIRE",
    ]);
  });

  it("records empty cells on the first wave so UI can play vanish", () => {
    const board = fill([
      ["WATER", "WOOD", "LIGHT", "DARK", "HEART", "WATER"],
      ["WOOD", "LIGHT", "DARK", "HEART", "WATER", "WOOD"],
      ["LIGHT", "DARK", "HEART", "WATER", "WOOD", "LIGHT"],
      ["DARK", "HEART", "WATER", "WOOD", "LIGHT", "DARK"],
      ["FIRE", "FIRE", "FIRE", "WATER", "WOOD", "LIGHT"],
    ]);
    const result = resolveBoard(board, createMulberry32(7), "7");
    const wave = result.waves[0];
    expect(wave).toBeDefined();
    expect(wave?.cleared.cells[4]?.slice(0, 3)).toEqual([null, null, null]);
    expect(wave?.before.cells[4]?.slice(0, 3)).toEqual(["FIRE", "FIRE", "FIRE"]);
  });

  it("clears a three and counts one combo", () => {
    const board = fill([
      ["WATER", "WOOD", "LIGHT", "DARK", "HEART", "WATER"],
      ["WOOD", "LIGHT", "DARK", "HEART", "WATER", "WOOD"],
      ["LIGHT", "DARK", "HEART", "WATER", "WOOD", "LIGHT"],
      ["DARK", "HEART", "WATER", "WOOD", "LIGHT", "DARK"],
      ["FIRE", "FIRE", "FIRE", "WATER", "WOOD", "LIGHT"],
    ]);
    const rng = createMulberry32(7);
    const result = resolveBoard(board, rng, "7");
    expect(result.waves[0]?.groups).toHaveLength(1);
    expect(result.waves[0]?.groups[0]?.cells).toHaveLength(3);
    expect(result.totalCombo).toBeGreaterThanOrEqual(1);
  });

  it("replays the same seed to the same resolved board", () => {
    const board = fill([
      ["WATER", "WOOD", "LIGHT", "DARK", "HEART", "WATER"],
      ["WOOD", "LIGHT", "DARK", "HEART", "WATER", "WOOD"],
      ["LIGHT", "DARK", "HEART", "WATER", "WOOD", "LIGHT"],
      ["DARK", "HEART", "WATER", "WOOD", "LIGHT", "DARK"],
      ["FIRE", "FIRE", "FIRE", "WATER", "WOOD", "LIGHT"],
    ]);
    const a = resolveBoard(board, createMulberry32(99), "99");
    const b = resolveBoard(board, createMulberry32(99), "99");
    expect(a.board.cells).toEqual(b.board.cells);
    expect(a.totalCombo).toBe(b.totalCombo);
  });

  it("clears all 30 orbs when the whole board is one color", () => {
    const board = createEmptyBoard();
    forEachCell((col, row) => setOrb(board, col, row, "WATER"));
    const result = resolveBoard(board, createMulberry32(1), "full");
    const first = result.waves[0];
    expect(first?.groups).toHaveLength(1);
    expect(first?.groups[0]?.cells).toHaveLength(COLS * ROWS);
    expect(first?.cleared.cells.every((row) => row.every((cell) => cell === null))).toBe(
      true,
    );
  });

  it("eventually has no matches after resolve unless refill chains", () => {
    const board = fill([
      ["WATER", "WOOD", "LIGHT", "DARK", "HEART", "WATER"],
      ["WOOD", "LIGHT", "DARK", "HEART", "WATER", "WOOD"],
      ["LIGHT", "DARK", "HEART", "WATER", "WOOD", "LIGHT"],
      ["DARK", "HEART", "WATER", "WOOD", "LIGHT", "DARK"],
      ["FIRE", "FIRE", "FIRE", "WATER", "WOOD", "LIGHT"],
    ]);
    const result = resolveBoard(board, createMulberry32(3), "3");
    expect(hasMatch(result.board)).toBe(false);
  });
});
