import type { Rng } from "../rng/mulberry32";
import { findMatchGroups } from "./matches";
import {
  COLS,
  MAX_RESOLVE_WAVES,
  ORB_KINDS,
  ROWS,
  type Board,
  type MatchGroup,
  cloneBoard,
  getOrb,
  setOrb,
} from "./types";

export type ResolveWave = {
  groups: MatchGroup[];
  comboBefore: number;
  comboAfter: number;
  before: Board;
  cleared: Board;
  fallen: Board;
  filled: Board;
};

export type ResolveResult = {
  board: Board;
  waves: ResolveWave[];
  totalCombo: number;
};

export function applyGravity(board: Board): Board {
  const next = cloneBoard(board);
  for (let col = 0; col < COLS; col += 1) {
    const falling: NonNullable<ReturnType<typeof getOrb>>[] = [];
    for (let row = 0; row < ROWS; row += 1) {
      const kind = getOrb(next, col, row);
      if (kind) {
        falling.push(kind);
      }
    }
    const empties = ROWS - falling.length;
    for (let row = 0; row < ROWS; row += 1) {
      if (row < empties) {
        setOrb(next, col, row, null);
      } else {
        setOrb(next, col, row, falling[row - empties] ?? null);
      }
    }
  }
  return next;
}

export function refillBoard(board: Board, rng: Rng): Board {
  const next = cloneBoard(board);
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      if (!getOrb(next, col, row)) {
        setOrb(next, col, row, rng.pick(ORB_KINDS));
      }
    }
  }
  return next;
}

export function clearGroups(board: Board, groups: MatchGroup[]): Board {
  const next = cloneBoard(board);
  for (const group of groups) {
    for (const cell of group.cells) {
      setOrb(next, cell.col, cell.row, null);
      // Clear only orthogonally adjacent obstacles; they never add a Combo or damage.
      for(const [dc,dr] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const col=cell.col+dc!,row=cell.row+dr!;
        if(getOrb(board,col,row)==='OBSTACLE') setOrb(next,col,row,null);
      }
    }
  }
  return next;
}

export function resolveBoard(board: Board, rng: Rng, seedLabel = ""): ResolveResult {
  let current = cloneBoard(board);
  const waves: ResolveWave[] = [];
  let totalCombo = 0;

  for (let wave = 0; wave < MAX_RESOLVE_WAVES; wave += 1) {
    const groups = findMatchGroups(current);
    if (groups.length === 0) {
      return { board: current, waves, totalCombo };
    }
    const comboBefore = totalCombo;
    totalCombo += groups.length;
    const before = cloneBoard(current);
    const cleared = clearGroups(current, groups);
    const fallen = applyGravity(cleared);
    const filled = refillBoard(fallen, rng);
    waves.push({
      groups,
      comboBefore,
      comboAfter: totalCombo,
      before,
      cleared,
      fallen,
      filled,
    });
    current = filled;
  }

  throw new Error(
    `resolve exceeded ${MAX_RESOLVE_WAVES} waves${seedLabel ? ` seed=${seedLabel}` : ""}`,
  );
}
