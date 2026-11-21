import { applyDragStep } from './drag';
import { COLS, ROWS, MOVE_TIME_MS, type Board, type Cell } from './types';

export type Point = { x: number; y: number };
export type Gesture = {
  pointerId: number;
  cell: Cell;
  point: Point;
  deadline: number | null;
  swaps: number;
  durationMs: number;
};

/** Points are in board-cell units. Traverse actual grid intersections, not a guessed diagonal. */
export function traceSegment(a: Point, b: Point): Cell[] {
  let col = Math.floor(a.x);
  let row = Math.floor(a.y);
  const endCol = Math.floor(b.x);
  const endRow = Math.floor(b.y);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const sx = Math.sign(dx);
  const sy = Math.sign(dy);
  const stepX = sx ? Math.abs(1 / dx) : Infinity;
  const stepY = sy ? Math.abs(1 / dy) : Infinity;
  let tx = sx ? ((sx > 0 ? col + 1 : col) - a.x) / dx : Infinity;
  let ty = sy ? ((sy > 0 ? row + 1 : row) - a.y) / dy : Infinity;
  const result: Cell[] = [];
  for (let i = 0; i < COLS + ROWS + 2 && (col !== endCol || row !== endRow); i++) {
    const crossX = tx <= ty + 1e-9;
    const crossY = ty <= tx + 1e-9;
    if (crossX) { col += sx; tx += stepX; }
    if (crossY) { row += sy; ty += stepY; }
    if (col >= 0 && col < COLS && row >= 0 && row < ROWS) result.push({ col, row });
  }
  return result;
}

export function clampPoint(point: Point): Point {
  return { x: Math.max(0.001, Math.min(COLS - 0.001, point.x)), y: Math.max(0.001, Math.min(ROWS - 0.001, point.y)) };
}

export function beginGesture(pointerId: number, point: Point, durationMs = MOVE_TIME_MS): Gesture {
  const p = clampPoint(point);
  return { pointerId, cell: { col: Math.floor(p.x), row: Math.floor(p.y) }, point: p, deadline: null, swaps: 0, durationMs };
}

export function moveGesture(board: Board, gesture: Gesture, point: Point, now: number, blocked?: (cell: Cell) => boolean): {
  board: Board; gesture: Gesture; path: Cell[]; expired: boolean;
} {
  if (gesture.deadline !== null && now >= gesture.deadline) return { board, gesture, path: [], expired: true };
  const p = clampPoint(point);
  const path = traceSegment(gesture.point, p);
  let current = board;
  let cell = gesture.cell;
  let swaps = gesture.swaps;
  const applied: Cell[] = [];
  let stopped = false;
  for (const next of path) {
    if (blocked?.(cell) || blocked?.(next)) { stopped = true; break; }
    const step = applyDragStep(current, cell, next);
    if (step.swapped) { current = step.board; cell = next; swaps++; applied.push(next); }
  }
  const landed = stopped ? { x: cell.col + 0.5, y: cell.row + 0.5 } : p;
  return { board: current, gesture: { ...gesture, point: landed, cell, swaps, deadline: gesture.deadline ?? (swaps > 0 ? now + gesture.durationMs : null) }, path: applied, expired: false };
}
