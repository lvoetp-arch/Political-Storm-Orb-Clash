import {
  COLS,
  ROWS,
  type Board,
  type Cell,
  cloneBoard,
  getOrb,
  inBounds,
  setOrb,
} from "./types";
import { hasMatch } from "./matches";

const NEIGHBOR_DELTAS: ReadonlyArray<readonly [number, number]> = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
];

export function isAdjacent(a: Cell, b: Cell): boolean {
  const dc = Math.abs(a.col - b.col);
  const dr = Math.abs(a.row - b.row);
  return dc <= 1 && dr <= 1 && !(dc === 0 && dr === 0);
}

export function swapOrbs(board: Board, a: Cell, b: Cell): Board {
  const next = cloneBoard(board);
  const kindA = getOrb(next, a.col, a.row);
  const kindB = getOrb(next, b.col, b.row);
  setOrb(next, a.col, a.row, kindB);
  setOrb(next, b.col, b.row, kindA);
  return next;
}

export function applyDragStep(
  board: Board,
  from: Cell,
  to: Cell,
): { board: Board; swapped: boolean } {
  if (!inBounds(to.col, to.row) || !isAdjacent(from, to)) {
    return { board, swapped: false };
  }
  if (from.col === to.col && from.row === to.row) {
    return { board, swapped: false };
  }
  return { board: swapOrbs(board, from, to), swapped: true };
}

export function adjacentStepToward(from: Cell, to: Cell): Cell | null {
  if (from.col === to.col && from.row === to.row) {
    return null;
  }
  const next: Cell = {
    col: from.col + Math.sign(to.col - from.col),
    row: from.row + Math.sign(to.row - from.row),
  };
  if (!inBounds(next.col, next.row) || !isAdjacent(from, next)) {
    return null;
  }
  return next;
}

export function walkAdjacentPath(from: Cell, to: Cell): Cell[] {
  const path: Cell[] = [];
  let current = from;
  for (let i = 0; i < COLS + ROWS; i += 1) {
    const next = adjacentStepToward(current, to);
    if (!next) {
      break;
    }
    path.push(next);
    current = next;
    if (current.col === to.col && current.row === to.row) {
      break;
    }
  }
  return path;
}

export function applyDragPath(board: Board, path: Cell[]): Board {
  if (path.length < 2) {
    return board;
  }
  let current = board;
  for (let i = 1; i < path.length; i += 1) {
    const from = path[i - 1];
    const to = path[i];
    if (!from || !to) {
      continue;
    }
    const step = applyDragStep(current, from, to);
    current = step.board;
  }
  return current;
}

export function findOneMatchingMove(
  board: Board,
): { a: Cell; b: Cell } | null {
  for (let row = 0; row < board.cells.length; row += 1) {
    for (let col = 0; col < (board.cells[row]?.length ?? 0); col += 1) {
      for (const [dc, dr] of NEIGHBOR_DELTAS) {
        const nCol = col + dc;
        const nRow = row + dr;
        if (!inBounds(nCol, nRow)) {
          continue;
        }
        if (nRow < row || (nRow === row && nCol <= col)) {
          continue;
        }
        const swapped = swapOrbs(
          board,
          { col, row },
          { col: nCol, row: nRow },
        );
        if (hasMatch(swapped)) {
          return { a: { col, row }, b: { col: nCol, row: nRow } };
        }
      }
    }
  }
  return null;
}
