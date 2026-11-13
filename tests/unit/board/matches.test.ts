import { describe, expect, it } from "vitest";
import {
  COLS,
  ROWS,
  createEmptyBoard,
  findMatchGroups,
  forEachCell,
  hasMatch,
  setOrb,
  type OrbKind,
} from "../../../src/core/board";

function fill(rows: OrbKind[][]) {
  const board = createEmptyBoard();
  rows.forEach((row, r) => {
    row.forEach((kind, c) => setOrb(board, c, r, kind));
  });
  return board;
}

describe("matches", () => {
  it("detects a horizontal three", () => {
    const board = fill([
      ["FIRE", "FIRE", "FIRE", "WATER", "WOOD", "LIGHT"],
      ["DARK", "HEART", "WATER", "WOOD", "LIGHT", "DARK"],
      ["HEART", "WATER", "WOOD", "LIGHT", "DARK", "HEART"],
      ["WATER", "WOOD", "LIGHT", "DARK", "HEART", "WATER"],
      ["WOOD", "LIGHT", "DARK", "HEART", "WATER", "WOOD"],
    ]);
    expect(hasMatch(board)).toBe(true);
    const groups = findMatchGroups(board);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.cells).toHaveLength(3);
  });

  it("detects four and five in a row as one group", () => {
    const board = fill([
      ["FIRE", "FIRE", "FIRE", "FIRE", "FIRE", "WATER"],
      ["DARK", "HEART", "WATER", "WOOD", "LIGHT", "DARK"],
      ["HEART", "WATER", "WOOD", "LIGHT", "DARK", "HEART"],
      ["WATER", "WOOD", "LIGHT", "DARK", "HEART", "WATER"],
      ["WOOD", "LIGHT", "DARK", "HEART", "WATER", "WOOD"],
    ]);
    const groups = findMatchGroups(board);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.cells).toHaveLength(5);
  });

  it("merges a cross of the same color into one group", () => {
    const board = fill([
      ["WATER", "FIRE", "WOOD", "LIGHT", "DARK", "HEART"],
      ["FIRE", "FIRE", "FIRE", "WOOD", "LIGHT", "DARK"],
      ["WATER", "FIRE", "WOOD", "LIGHT", "DARK", "HEART"],
      ["HEART", "WATER", "WOOD", "LIGHT", "DARK", "HEART"],
      ["WATER", "WOOD", "LIGHT", "DARK", "HEART", "WATER"],
    ]);
    const groups = findMatchGroups(board);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.kind).toBe("FIRE");
    expect(groups[0]?.cells).toHaveLength(5);
  });

  it("treats two disconnected same-color threes as two groups", () => {
    const board = fill([
      ["FIRE", "FIRE", "FIRE", "WATER", "WOOD", "LIGHT"],
      ["DARK", "HEART", "WATER", "WOOD", "LIGHT", "DARK"],
      ["HEART", "WATER", "WOOD", "LIGHT", "DARK", "HEART"],
      ["WATER", "WOOD", "LIGHT", "FIRE", "FIRE", "FIRE"],
      ["WOOD", "LIGHT", "DARK", "HEART", "WATER", "WOOD"],
    ]);
    const groups = findMatchGroups(board);
    expect(groups).toHaveLength(2);
    expect(groups.every((g) => g.kind === "FIRE")).toBe(true);
  });

  it("clears a full row of six as one group", () => {
    const board = fill([
      ["FIRE", "FIRE", "FIRE", "FIRE", "FIRE", "FIRE"],
      ["DARK", "HEART", "WATER", "WOOD", "LIGHT", "DARK"],
      ["HEART", "WATER", "WOOD", "LIGHT", "DARK", "HEART"],
      ["WATER", "WOOD", "LIGHT", "DARK", "HEART", "WATER"],
      ["WOOD", "LIGHT", "DARK", "HEART", "WATER", "WOOD"],
    ]);
    const groups = findMatchGroups(board);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.cells).toHaveLength(6);
  });

  it("clears a 3x3 block as nine, not three", () => {
    const board = fill([
      ["FIRE", "FIRE", "FIRE", "WATER", "WOOD", "LIGHT"],
      ["FIRE", "FIRE", "FIRE", "WOOD", "LIGHT", "DARK"],
      ["FIRE", "FIRE", "FIRE", "LIGHT", "DARK", "HEART"],
      ["WATER", "WOOD", "LIGHT", "DARK", "HEART", "WATER"],
      ["WOOD", "LIGHT", "DARK", "HEART", "WATER", "WOOD"],
    ]);
    const groups = findMatchGroups(board);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.cells).toHaveLength(9);
  });

  it("clears an entire 6x5 board of one color as 30, not 3", () => {
    const board = createEmptyBoard();
    forEachCell((col, row) => setOrb(board, col, row, "FIRE"));
    const groups = findMatchGroups(board);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.cells).toHaveLength(COLS * ROWS);
  });

  it("clears every cell when each row is a six-match of a different color", () => {
    const kinds: OrbKind[] = ["FIRE", "WATER", "WOOD", "LIGHT", "DARK"];
    const board = fill(kinds.map((kind) => Array.from({ length: COLS }, () => kind)));
    const groups = findMatchGroups(board);
    expect(groups).toHaveLength(5);
    expect(groups.reduce((n, group) => n + group.cells.length, 0)).toBe(COLS * ROWS);
  });

  it("does not match only two in a row", () => {
    const board = fill([
      ["FIRE", "FIRE", "WATER", "WOOD", "LIGHT", "DARK"],
      ["HEART", "WATER", "WOOD", "LIGHT", "DARK", "HEART"],
      ["WATER", "WOOD", "LIGHT", "DARK", "HEART", "WATER"],
      ["WOOD", "LIGHT", "DARK", "HEART", "WATER", "WOOD"],
      ["LIGHT", "DARK", "HEART", "WATER", "WOOD", "LIGHT"],
    ]);
    expect(hasMatch(board)).toBe(false);
  });
});
