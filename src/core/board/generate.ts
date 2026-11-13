import type { Rng } from "../rng/mulberry32";
import { findOneMatchingMove } from "./drag";
import { hasMatch } from "./matches";
import {
  COLS,
  ORB_KINDS,
  ROWS,
  type Board,
  createEmptyBoard,
  setOrb,
} from "./types";

const MAX_ATTEMPTS = 400;

export type GenerateResult = {
  board: Board;
  attempts: number;
  hasLegalMove: boolean;
};

export function fillRandomBoard(rng: Rng): Board {
  const board = createEmptyBoard();
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      setOrb(board, col, row, rng.pick(ORB_KINDS));
    }
  }
  return board;
}

export function generateOpeningBoard(rng: Rng): GenerateResult {
  let last = fillRandomBoard(rng);
  for (let attempts = 1; attempts <= MAX_ATTEMPTS; attempts += 1) {
    const board = fillRandomBoard(rng);
    last = board;
    if (hasMatch(board)) {
      continue;
    }
    const move = findOneMatchingMove(board);
    if (move) {
      return { board, attempts, hasLegalMove: true };
    }
  }
  return { board: last, attempts: MAX_ATTEMPTS, hasLegalMove: false };
}
