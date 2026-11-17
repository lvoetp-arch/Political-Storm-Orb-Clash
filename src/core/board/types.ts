export const COLS = 6;
export const ROWS = 5;
export const MATCH_MIN = 3;
export const MOVE_TIME_MS = 5000;
export const MAX_RESOLVE_WAVES = 64;

export const ORB_KINDS = [
  "FIRE",
  "WATER",
  "WOOD",
  "LIGHT",
  "DARK",
  "HEART",
] as const;

export type OrbKind = (typeof ORB_KINDS)[number] | 'OBSTACLE';

export type Cell = {
  col: number;
  row: number;
};

export type Board = {
  cells: (OrbKind | null)[][];
};

export type MatchGroup = {
  kind: OrbKind;
  cells: Cell[];
};

export function createEmptyBoard(): Board {
  return {
    cells: Array.from({ length: ROWS }, () =>
      Array.from({ length: COLS }, () => null),
    ),
  };
}

export function cloneBoard(board: Board): Board {
  return {
    cells: board.cells.map((row) => row.slice()),
  };
}

export function inBounds(col: number, row: number): boolean {
  return col >= 0 && col < COLS && row >= 0 && row < ROWS;
}

export function getOrb(
  board: Board,
  col: number,
  row: number,
): OrbKind | null {
  if (!inBounds(col, row)) {
    return null;
  }
  return board.cells[row]?.[col] ?? null;
}

export function setOrb(
  board: Board,
  col: number,
  row: number,
  kind: OrbKind | null,
): void {
  const rowCells = board.cells[row];
  if (!rowCells || !inBounds(col, row)) {
    throw new Error(`setOrb out of bounds (${col},${row})`);
  }
  rowCells[col] = kind;
}

export function forEachCell(fn: (col: number, row: number) => void): void {
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      fn(col, row);
    }
  }
}

export function boardToKinds(board: Board): (OrbKind | null)[][] {
  return board.cells.map((row) => row.slice());
}
