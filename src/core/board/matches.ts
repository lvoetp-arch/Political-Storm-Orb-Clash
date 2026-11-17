import {
  COLS,
  MATCH_MIN,
  ROWS,
  type Board,
  type Cell,
  type MatchGroup,
  type OrbKind,
  getOrb,
} from "./types";

export function findMatchedMask(board: Board): boolean[][] {
  const marked = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => false),
  );

  for (let row = 0; row < ROWS; row += 1) {
    let col = 0;
    while (col < COLS) {
      const kind = getOrb(board, col, row);
      if (!kind || kind === 'OBSTACLE') {
        col += 1;
        continue;
      }
      let run = 1;
      while (col + run < COLS && getOrb(board, col + run, row) === kind) {
        run += 1;
      }
      if (run >= MATCH_MIN) {
        for (let i = 0; i < run; i += 1) {
          const markRow = marked[row];
          if (markRow) {
            markRow[col + i] = true;
          }
        }
      }
      col += run;
    }
  }

  for (let col = 0; col < COLS; col += 1) {
    let row = 0;
    while (row < ROWS) {
      const kind = getOrb(board, col, row);
      if (!kind || kind === 'OBSTACLE') {
        row += 1;
        continue;
      }
      let run = 1;
      while (row + run < ROWS && getOrb(board, col, row + run) === kind) {
        run += 1;
      }
      if (run >= MATCH_MIN) {
        for (let i = 0; i < run; i += 1) {
          const markRow = marked[row + i];
          if (markRow) {
            markRow[col] = true;
          }
        }
      }
      row += run;
    }
  }

  return marked;
}

export function hasMatch(board: Board): boolean {
  const mask = findMatchedMask(board);
  return mask.some((row) => row.some(Boolean));
}

export function findMatchGroups(board: Board): MatchGroup[] {
  const mask = findMatchedMask(board);
  const visited = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => false),
  );
  const groups: MatchGroup[] = [];

  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      if (!mask[row]?.[col] || visited[row]?.[col]) {
        continue;
      }
      const kind = getOrb(board, col, row);
      if (!kind || kind === 'OBSTACLE') {
        continue;
      }
      const cells = flood(board, mask, visited, col, row, kind);
      groups.push({ kind, cells });
    }
  }

  return groups;
}

function flood(
  board: Board,
  mask: boolean[][],
  visited: boolean[][],
  startCol: number,
  startRow: number,
  kind: OrbKind,
): Cell[] {
  const cells: Cell[] = [];
  const stack: Cell[] = [{ col: startCol, row: startRow }];

  while (stack.length > 0) {
    const cur = stack.pop();
    if (!cur) {
      break;
    }
    const { col, row } = cur;
    if (!mask[row]?.[col] || visited[row]?.[col]) {
      continue;
    }
    if (getOrb(board, col, row) !== kind) {
      continue;
    }
    const visitedRow = visited[row];
    if (visitedRow) {
      visitedRow[col] = true;
    }
    cells.push({ col, row });
    stack.push(
      { col: col + 1, row },
      { col: col - 1, row },
      { col, row: row + 1 },
      { col, row: row - 1 },
    );
  }

  cells.sort((a, b) => a.row - b.row || a.col - b.col);
  return cells;
}
