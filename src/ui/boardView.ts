import { beginGesture, moveGesture, type Gesture } from "../core/board/gesture";
import {
  COLS,
  MOVE_TIME_MS,
  ROWS,
  findMatchedMask,
  generateOpeningBoard,
  getOrb,
  resolveBoard,
  type Board,
  type Cell,
  type OrbKind,
  type ResolveWave,
} from "../core/board";
import { createMulberry32 } from "../core/rng";
import { drawOrbShape } from "../orbs/drawOrb";

const GAME_W = 390;
const GAME_H = 844;
const CELL = 60;
const BOARD_LEFT = (GAME_W - COLS * CELL) / 2;
const BOARD_TOP = 428;
const SLIDE_MS = 110;
const PHASE_MS = {
  flash: 260,
  holes: 20,
  fallen: 200,
  filled: 180,
} as const;

type ResolvePhase = keyof typeof PHASE_MS;

type ResolvePlay = {
  waves: ResolveWave[];
  waveIndex: number;
  phase: ResolvePhase;
  phaseEndsAt: number;
  finalBoard: Board;
  totalCombo: number;
};

type Slide = {
  kind: OrbKind;
  fromCol: number;
  fromRow: number;
  toCol: number;
  toRow: number;
  startedAt: number;
};

type Runtime = {
  board: Board;
  seed: number;
  dragging: boolean;
  lastCell: Cell | null;
  swapped: boolean;
  moveEndsAt: number;
  locked: boolean;
  status: string;
  lastCombo: number;
  reducedMotion: boolean;
  pointerX: number;
  pointerY: number;
  slides: Slide[];
  resolvePlay: ResolvePlay | null;
  hint: string;
  hintUntil: number;
  gesture: Gesture | null;
  turn: number;
  paused: boolean;
  pausedAt: number;
  background: HTMLImageElement;
  reference: HTMLImageElement;
  expression: "idle" | "attack";
  attack: HTMLImageElement;
  boss: HTMLImageElement;
  face: HTMLImageElement;
};

export function mountBoardView(host: HTMLElement): void {
  const canvas = document.createElement("canvas");
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(GAME_W * dpr);
  canvas.height = Math.round(GAME_H * dpr);
  canvas.style.maxWidth = "100%";
  canvas.style.maxHeight = "100%";
  canvas.style.touchAction = "none";
  canvas.setAttribute("aria-label", "許小心戰鬥開發預覽，六乘五符石盤，按住拖曳交換，第一次交換後五秒結算");
  canvas.setAttribute("role", "img");
  host.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas unavailable");
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const runtime: Runtime = {
    board: generateOpeningBoard(createMulberry32(1)).board,
    seed: 1,
    dragging: false,
    lastCell: null,
    swapped: false,
    moveEndsAt: 0,
    locked: false,
    status: "拖曳符石",
    lastCombo: 0,
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    pointerX: 0,
    pointerY: 0,
    slides: [],
    resolvePlay: null,
    hint: "",
    hintUntil: 0,
    gesture: null,
    turn: 0,
    paused: false,
    pausedAt: 0,
    background: load("/draft/scenes/parliament-candidate-v1.png"),
    reference: load("/draft/scenes/hall.png"),
    expression: "idle",
    attack: load("/draft/xu-qiaoxin/attack-candidate-v1.png"),
    boss: load("/draft/xu-qiaoxin/idle.png"),
    face: load("/draft/xu-qiaoxin/face.png"),
  };
  deal(runtime);

  const toLocal = (event: PointerEvent): { x: number; y: number } => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * GAME_W,
      y: ((event.clientY - rect.top) / rect.height) * GAME_H,
    };
  };
  const cellAt = (x: number, y: number, clampToBoard = false): Cell | null => {
    const col = Math.floor((x - BOARD_LEFT) / CELL);
    const row = Math.floor((y - BOARD_TOP) / CELL);
    if (col >= 0 && col < COLS && row >= 0 && row < ROWS) {
      return { col, row };
    }
    if (!clampToBoard) return null;
    if (
      x < BOARD_LEFT - CELL ||
      x > BOARD_LEFT + COLS * CELL + CELL ||
      y < BOARD_TOP - CELL ||
      y > BOARD_TOP + ROWS * CELL + CELL
    ) {
      return null;
    }
    return {
      col: Math.min(COLS - 1, Math.max(0, col)),
      row: Math.min(ROWS - 1, Math.max(0, row)),
    };
  };

  const point = (x: number, y: number) => ({ x: (x - BOARD_LEFT) / CELL, y: (y - BOARD_TOP) / CELL });
  const togglePause = () => {
    const now = performance.now();
    if (!runtime.paused) { runtime.pausedAt = now; runtime.paused = true; }
    else {
      const elapsed = now - runtime.pausedAt;
      if (runtime.gesture?.deadline != null) runtime.gesture.deadline += elapsed;
      if (runtime.moveEndsAt) runtime.moveEndsAt += elapsed;
      if (runtime.resolvePlay) runtime.resolvePlay.phaseEndsAt += elapsed;
      runtime.slides.forEach(slide => { slide.startedAt += elapsed; });
      runtime.paused = false;
    }
  };
  canvas.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || runtime.gesture) return;
    event.preventDefault();
    const { x, y } = toLocal(event);
    if (hit(x, y, 336, 6, 46, 30)) { togglePause(); return; }
    if (runtime.paused || runtime.locked) return;
    if (hit(x,y,248,6,84,30)) { runtime.expression = runtime.expression === "idle" ? "attack" : "idle"; return; }
    if (hit(x, y, 86, 8, 44, 28)) { runtime.seed++; deal(runtime); return; }
    const cell = cellAt(x, y);
    if (!cell) return;
    canvas.setPointerCapture(event.pointerId);
    runtime.gesture = beginGesture(event.pointerId, point(x, y));
    runtime.dragging = true;
    runtime.lastCell = cell;
    runtime.swapped = false;
    runtime.pointerX = x;
    runtime.pointerY = y;
    runtime.slides = [];
    runtime.moveEndsAt = 0;
    runtime.status = "移動後開始計時";
  });

  const movePointer = (event: PointerEvent) => {
    const gesture = runtime.gesture;
    if (!gesture || gesture.pointerId !== event.pointerId || runtime.paused || runtime.locked) return;
    const { x, y } = toLocal(event);
    const now = performance.now();
    const result = moveGesture(runtime.board, gesture, point(x, y), now);
    if (result.expired) { finishMove(runtime, now); return; }
    let previous = gesture.cell;
    // Retire any old destination animation touched by this move, including reversals.
    for (const next of result.path) {
      runtime.slides = runtime.slides.filter(slide =>
        !(slide.toCol === next.col && slide.toRow === next.row) &&
        !(slide.toCol === previous.col && slide.toRow === previous.row));
      const displaced = getOrb(result.board, previous.col, previous.row);
      if (displaced && !runtime.reducedMotion && result.path.length === 1) {
        runtime.slides.push({kind: displaced, fromCol: next.col, fromRow: next.row,
          toCol: previous.col, toRow: previous.row, startedAt: now});
      }
      previous = next;
    }
    runtime.board = result.board;
    runtime.gesture = result.gesture;
    runtime.lastCell = result.gesture.cell;
    runtime.swapped = result.gesture.swaps > 0;
    runtime.moveEndsAt = result.gesture.deadline ?? 0;
    runtime.pointerX = BOARD_LEFT + result.gesture.point.x * CELL;
    runtime.pointerY = BOARD_TOP + result.gesture.point.y * CELL;
    runtime.status = runtime.swapped ? "轉珠中" : "移動後開始計時";
  };
  canvas.addEventListener("pointermove", event => {
    const samples = event.getCoalescedEvents?.() ?? [];
    for (const sample of samples) movePointer(sample);
    movePointer(event);
  });
  const endDrag = (event: PointerEvent): void => {
    if (runtime.gesture?.pointerId !== event.pointerId) return;
    if (!runtime.paused && event.type === "pointerup") movePointer(event);
    if (runtime.dragging) finishMove(runtime, runtime.paused ? runtime.pausedAt : performance.now());
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("lostpointercapture", endDrag);
  window.addEventListener("blur", () => { if (runtime.dragging) finishMove(runtime); });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && !runtime.paused) togglePause();
  });
  // Development-only snapshot for repeatable browser acceptance, never exposed in production.
  if (import.meta.env.DEV) Object.defineProperty(canvas, "__boardSnapshot", { value: () => ({
    cells: runtime.board.cells.map(row => row.slice()), turn: runtime.turn,
    dragging: runtime.dragging, deadline: runtime.moveEndsAt, locked: runtime.locked,
    paused: runtime.paused, combo: runtime.lastCombo, cell: runtime.lastCell,
  }) });

  const loop = (now: number): void => {
    if (!runtime.paused && runtime.dragging && !runtime.locked && runtime.moveEndsAt > 0 && now >= runtime.moveEndsAt) {
      finishMove(runtime, now);
    }
    if (!runtime.paused) tickResolve(runtime, now);
    paint(ctx, runtime, runtime.paused ? runtime.pausedAt : now);
    if (runtime.paused) {
      ctx.fillStyle = "rgba(7,3,18,.8)"; ctx.fillRect(0, 48, GAME_W, GAME_H - 48);
      ctx.fillStyle = "#ffe7a0"; ctx.font = "bold 26px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("已暫停", GAME_W / 2, GAME_H / 2);
      ctx.font = "14px sans-serif"; ctx.fillText("點右上角繼續", GAME_W / 2, GAME_H / 2 + 32);
      ctx.textAlign = "left";
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

function load(src: string): HTMLImageElement {
  const img = new Image();
  img.src = src;
  return img;
}

function deal(runtime: Runtime): void {
  const generated = generateOpeningBoard(createMulberry32(runtime.seed));
  runtime.board = generated.board;
  runtime.gesture = null;
  runtime.dragging = false;
  runtime.lastCell = null;
  runtime.swapped = false;
  runtime.moveEndsAt = 0;
  runtime.locked = false;
  runtime.turn = 0;
  runtime.lastCombo = 0;
  runtime.slides = [];
  runtime.resolvePlay = null;
  runtime.hint = "";
  runtime.hintUntil = 0;
  runtime.status = "拖曳符石";
}

function finishMove(runtime: Runtime, now = performance.now()): void {
  runtime.gesture = null;
  runtime.dragging = false;
  runtime.moveEndsAt = 0;
  runtime.slides = [];
  runtime.lastCell = null;
  if (!runtime.swapped) {
    runtime.status = "無移動，不消耗回合";
    runtime.hint = "沒有移動";
    runtime.hintUntil = now + 900;
    return;
  }
  runtime.swapped = false;
  runtime.turn++;
  const result = resolveBoard(
    runtime.board,
    createMulberry32(`r-${runtime.seed}-${runtime.turn}`),
  );
  runtime.lastCombo = result.totalCombo;
  if (result.waves.length === 0) {
    runtime.board = result.board;
    runtime.locked = false;
    runtime.status = "沒有消除";
    runtime.hint = "沒有消除（至少橫或直連 3 顆，越多越好）";
    runtime.hintUntil = now + 1600;
    return;
  }
  runtime.locked = true;
  runtime.status = `Combo ${result.totalCombo}`;
  runtime.board = result.waves[0]?.before ?? result.board;
  runtime.resolvePlay = {
    waves: result.waves,
    waveIndex: 0,
    phase: "flash",
    phaseEndsAt: now + phaseMs(runtime, "flash"),
    finalBoard: result.board,
    totalCombo: result.totalCombo,
  };
}

function summarizeCombos(waves: ResolveWave[], totalCombo: number): string {
  const orbs = waves.reduce(
    (sum, wave) => sum + wave.groups.reduce((n, group) => n + group.cells.length, 0),
    0,
  );
  const longest = waves.reduce(
    (max, wave) => Math.max(max, ...wave.groups.map((group) => group.cells.length)),
    0,
  );
  return `Combo ${totalCombo} · 最長 ${longest}連 · 共 ${orbs} 顆`;
}

function phaseMs(runtime: Runtime, phase: ResolvePhase): number {
  return runtime.reducedMotion ? Math.min(80, PHASE_MS[phase]) : PHASE_MS[phase];
}

function tickResolve(runtime: Runtime, now: number): void {
  const play = runtime.resolvePlay;
  if (!play || now < play.phaseEndsAt) return;
  const wave = play.waves[play.waveIndex];
  if (!wave) {
    runtime.board = play.finalBoard;
    runtime.resolvePlay = null;
    runtime.locked = false;
    runtime.hint = summarizeCombos(play.waves, play.totalCombo);
    runtime.hintUntil = now + 1400;
    return;
  }
  if (play.phase === "flash") {
    runtime.board = wave.cleared;
    play.phase = "holes";
    play.phaseEndsAt = now + phaseMs(runtime, "holes");
    return;
  }
  if (play.phase === "holes") {
    runtime.board = wave.fallen;
    play.phase = "fallen";
    play.phaseEndsAt = now + phaseMs(runtime, "fallen");
    return;
  }
  if (play.phase === "fallen") {
    runtime.board = wave.filled;
    play.phase = "filled";
    play.phaseEndsAt = now + phaseMs(runtime, "filled");
    return;
  }
  const nextIndex = play.waveIndex + 1;
  const nextWave = play.waves[nextIndex];
  if (!nextWave) {
    runtime.board = play.finalBoard;
    runtime.resolvePlay = null;
    runtime.locked = false;
    runtime.hint = summarizeCombos(play.waves, play.totalCombo);
    runtime.hintUntil = now + 1400;
    return;
  }
  play.waveIndex = nextIndex;
  play.phase = "flash";
  play.phaseEndsAt = now + phaseMs(runtime, "flash");
  runtime.board = nextWave.before;
}

function hit(x: number, y: number, bx: number, by: number, bw: number, bh: number): boolean {
  return x >= bx && x <= bx + bw && y >= by && y <= by + bh;
}

function paint(ctx: CanvasRenderingContext2D, runtime: Runtime, now: number): void {
  paintStage(ctx, runtime);
  paintTopBar(ctx, runtime);
  paintSpeech(ctx);
  paintTitleAndHp(ctx);
  paintTeam(ctx, runtime);
  paintPlayerHp(ctx);
  paintBoard(ctx, runtime, now);
  paintBanner(ctx, runtime);
}

function paintMics(ctx: CanvasRenderingContext2D): void {
  const mics = [
    { x: 92, y: 236, label: "新聞" },
    { x: 138, y: 248, label: "TV" },
    { x: 186, y: 244, label: "NEWS" },
  ];
  for (const mic of mics) {
    ctx.save();
    ctx.translate(mic.x, mic.y);
    ctx.rotate(-0.35);
    ctx.fillStyle = "#1a1024";
    ctx.fillRect(-3, 8, 6, 28);
    ctx.fillStyle = "#2a1a3a";
    round(ctx, -16, -14, 32, 24, 8);
    ctx.fill();
    ctx.strokeStyle = "#e8c45a";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#ffe38a";
    ctx.font = "bold 8px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(mic.label, 0, 2);
    ctx.restore();
  }
}

const stageCache = new Map<string, HTMLCanvasElement>();
function paintStage(ctx: CanvasRenderingContext2D, runtime: Runtime): void {
  const key = [runtime.expression, ready(runtime.background), ready(runtime.boss), ready(runtime.attack)].join(":");
  let surface = stageCache.get(key);
  if (!surface) {
    surface = document.createElement("canvas"); surface.width = GAME_W * 2; surface.height = GAME_H * 2;
    const painter = surface.getContext("2d");
    if (!painter) return;
    painter.scale(2, 2); paintStageContent(painter, runtime);
    stageCache.clear(); stageCache.set(key, surface);
  }
  ctx.drawImage(surface, 0, 0, GAME_W, GAME_H);
}

function paintStageContent(ctx: CanvasRenderingContext2D, runtime: Runtime): void {
  ctx.fillStyle = "#12051a";
  ctx.fillRect(0, 0, GAME_W, GAME_H);

  const sky = ctx.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, "#6a2bb8");
  sky.addColorStop(0.45, "#3a1478");
  sky.addColorStop(1, "#14061c");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, GAME_W, 340);

  const glow = ctx.createRadialGradient(230, 150, 20, 230, 160, 220);
  glow.addColorStop(0, "rgba(255,210,120,0.35)");
  glow.addColorStop(0.45, "rgba(180,70,255,0.18)");
  glow.addColorStop(1, "rgba(20,6,28,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, GAME_W, 340);

  if (ready(runtime.background)) {
    ctx.drawImage(runtime.background, 0, 0, runtime.background.naturalWidth,
      runtime.background.naturalHeight * .68, 0, 0, GAME_W, 340);
    const shade = ctx.createLinearGradient(0, 0, 0, 340);
    shade.addColorStop(0, "rgba(31,5,60,.12)"); shade.addColorStop(1, "rgba(28,4,40,.55)");
    ctx.fillStyle = shade; ctx.fillRect(0, 0, GAME_W, 340);
  }

  const boss = runtime.expression === "attack" ? runtime.attack : runtime.boss;
  if (ready(boss)) {
    const srcH = boss.naturalHeight * 0.55;
    const destH = 340;
    const scale = destH / srcH;
    const destW = boss.naturalWidth * scale;
    ctx.drawImage(boss, 0, 0, boss.naturalWidth, srcH, 30, 26, destW, destH);
  }

  paintMics(ctx);

  const fade = ctx.createLinearGradient(0, 250, 0, 348);
  fade.addColorStop(0, "rgba(18,5,26,0)");
  fade.addColorStop(1, "#12051a");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 250, GAME_W, 98);
}

function paintTopBar(ctx: CanvasRenderingContext2D, runtime: Runtime): void {
  pill(ctx, 8, 8, 72, 36, "rgba(12,6,24,0.78)", "");
  ctx.fillStyle = "#ffe38a";
  ctx.font = "bold 13px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("關卡 1-1", 16, 23);
  ctx.fillStyle = "#ff8b9a";
  ctx.font = "11px sans-serif";
  ctx.fillText("戰鬥議場", 16, 37);
  pill(ctx, 86, 8, 40, 24, "#5b2d9a", "新盤");
  pill(ctx, 248, 8, 84, 24, "rgba(20,12,40,0.85)", runtime.expression === "idle" ? "表情：待機" : "表情：出招");
  pill(ctx, 336, 8, 46, 24, "rgba(20,12,40,0.72)", runtime.paused ? "▶" : "❚❚");
}

function paintSpeech(ctx: CanvasRenderingContext2D): void {
  ctx.textAlign = "left";
  ctx.save();
  ctx.translate(319, 58);
  ctx.fillStyle = "rgba(12,8,28,0.72)";
  round(ctx, -56, 0, 112, 57, 8);
  ctx.fill();
  ctx.strokeStyle = "#e8c45a";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#ffe38a";
  ctx.font = "bold 18px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("許小心", 0, 28);
  ctx.font = "10px sans-serif";
  ctx.fillText("立法戰將  ★★★★★", 0, 46);
  ctx.restore();

  ctx.fillStyle = "rgba(10,6,24,0.72)";
  round(ctx, 8, 174, 106, 64, 8);
  ctx.fill();
  ctx.fillStyle = "#d8ecff";
  ctx.font = "11px sans-serif";
  ctx.fillText("剩餘回合", 22, 192);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("∞", 80, 196);
  ctx.fillStyle = "#ffd36a";
  ctx.font = "11px sans-serif";
  ctx.fillText("首換起計 5 秒", 16, 214);
  ctx.fillStyle = "#b8ffc4";
  ctx.fillText("轉珠練習 · 預覽", 16, 232);
}

function paintTitleAndHp(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = "rgba(18,8,32,0.9)";
  round(ctx, 58, 252, 274, 40, 20);
  ctx.fill();
  ctx.strokeStyle = "#e4c056";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#ffe9a6";
  ctx.font = "bold 18px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("★  戰鬥議場  ★", GAME_W / 2, 278);
  ctx.textAlign = "left";

  drawHp(ctx, 24, 300, 342, 18, 1, "#e23b48", "1,250,000 / 1,250,000");
}

function paintTeam(ctx: CanvasRenderingContext2D, runtime: Runtime): void {
  // Existing quality-reference artwork is sampled only in this explicitly marked draft preview.
  const crops = [38, 214, 392, 572, 754];
  for (let i = 0; i < 5; i++) {
    const x = 22 + i * 70;
    ctx.save();
    round(ctx, x, 328, 65, 62, 7);
    ctx.fillStyle = "#21102d"; ctx.fill(); ctx.clip();
    if (ready(runtime.reference)) ctx.drawImage(runtime.reference, crops[i]!, 788, 149, 137, x, 328, 65, 60);
    ctx.restore();
    const gold = ctx.createLinearGradient(x, 328, x + 65, 390);
    gold.addColorStop(0, "#fff4c0"); gold.addColorStop(.25, "#edab29");
    gold.addColorStop(.55, "#754012"); gold.addColorStop(.8, "#ffd96a"); gold.addColorStop(1, "#fff2af");
    ctx.strokeStyle = gold; ctx.lineWidth = 2; round(ctx,x,328,65,62,7);ctx.stroke();
    ctx.fillStyle = "#3c2211"; round(ctx,x+4,392,57,3,2);ctx.fill();
    ctx.fillStyle = "#ffda66"; round(ctx,x+4,392,57,2,1);ctx.fill();
  }
}

function paintPlayerHp(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = "#ff6b9d";
  ctx.font = "16px sans-serif";
  ctx.fillText("♥", 16, 414);
  drawHp(ctx, 40, 400, 334, 16, 1, "#ff338f", "238,560 / 238,560");
}

function cellCenter(col: number, row: number): { x: number; y: number } {
  return {
    x: BOARD_LEFT + col * CELL + CELL / 2,
    y: BOARD_TOP + row * CELL + CELL / 2,
  };
}

function arcPoint(
  fromCol: number,
  fromRow: number,
  toCol: number,
  toRow: number,
  t: number,
): { x: number; y: number } {
  const a = cellCenter(fromCol, fromRow);
  const b = cellCenter(toCol, toRow);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const bulge = 0.38 * len * Math.sin(Math.PI * t);
  return {
    x: a.x + dx * t + (-dy / len) * bulge,
    y: a.y + dy * t + (dx / len) * bulge,
  };
}

function paintBoard(ctx: CanvasRenderingContext2D, runtime: Runtime, now: number): void {
  const pad = 7;
  ctx.save();
  ctx.fillStyle = "#3a220c";
  round(ctx, BOARD_LEFT - pad, BOARD_TOP - pad, COLS * CELL + pad * 2, ROWS * CELL + pad * 2, 10);
  ctx.fill();
  ctx.strokeStyle = "#e8c45a";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = "#8a5a18";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  runtime.slides = runtime.slides.filter((slide) => now - slide.startedAt < SLIDE_MS);
  const slidingTo = new Set(
    runtime.slides.map((slide) => `${slide.toCol},${slide.toRow}`),
  );
  const held = runtime.dragging ? runtime.lastCell : null;
  const heldKind = held ? getOrb(runtime.board, held.col, held.row) : null;
  const matchMask =
    runtime.resolvePlay?.phase === "flash"
      ? findMatchedMask(runtime.board)
      : null;
  const flashGroups = runtime.resolvePlay?.phase === "flash"
    ? runtime.resolvePlay.waves[runtime.resolvePlay.waveIndex]?.groups
    : null;
  const flashCells = new Set(
    flashGroups?.flatMap((group) => group.cells.map((cell) => `${cell.col},${cell.row}`)) ?? [],
  );

  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const cx = BOARD_LEFT + col * CELL;
      const cy = BOARD_TOP + row * CELL;
      ctx.fillStyle = (col + row) % 2 === 0 ? "#24140c" : "#1a0e08";
      ctx.fillRect(cx + 1, cy + 1, CELL - 2, CELL - 2);
      const matched = Boolean(matchMask?.[row]?.[col]);
      if (matched) {
        ctx.fillStyle = "rgba(255, 220, 90, 0.22)";
        ctx.fillRect(cx + 1, cy + 1, CELL - 2, CELL - 2);
      }
      if (held && col === held.col && row === held.row) {
        if (heldKind) {
          ctx.globalAlpha = 0.32;
          drawOrbShape(ctx, heldKind, cx + CELL / 2, cy + CELL / 2, 27);
          ctx.globalAlpha = 1;
        }
        continue;
      }
      if (slidingTo.has(`${col},${row}`)) continue;
      const phase = runtime.resolvePlay?.phase;
      if (phase === "fallen" || phase === "filled") continue;
      const kind = getOrb(runtime.board, col, row);
      if (!kind) continue;
      const flashing = flashCells.has(`${col},${row}`);
      const radius = flashing ? 25 + Math.sin(now / 45) * 3 : 27;
      if (flashing) ctx.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(now / 70));
      drawOrbShape(ctx, kind, cx + CELL / 2, cy + CELL / 2, radius);
      ctx.globalAlpha = 1;
    }
  }

  const animation = runtime.resolvePlay;
  const wave = animation?.waves[animation.waveIndex];
  if (animation && wave && (animation.phase === "fallen" || animation.phase === "filled")) {
    const duration = phaseMs(runtime, animation.phase);
    const progress = Math.max(0, Math.min(1, 1 - (animation.phaseEndsAt - now) / duration));
    const eased = runtime.reducedMotion ? 1 : 1 - (1 - progress) ** 3;
    ctx.save();
    ctx.beginPath(); ctx.rect(BOARD_LEFT, BOARD_TOP, COLS * CELL, ROWS * CELL); ctx.clip();
    for (let col = 0; col < COLS; col++) {
      const survivors: {kind: OrbKind; row: number}[] = [];
      for (let row = 0; row < ROWS; row++) {
        const kind = getOrb(wave.cleared, col, row);
        if (kind) survivors.push({kind, row});
      }
      const empty = ROWS - survivors.length;
      survivors.forEach((orb, i) => {
        const target = empty + i;
        const row = animation.phase === "fallen" ? orb.row + (target - orb.row) * eased : target;
        const center = cellCenter(col, row); drawOrbShape(ctx, orb.kind, center.x, center.y, 27);
      });
      if (animation.phase === "filled") for (let row = 0; row < empty; row++) {
        const kind = getOrb(wave.filled, col, row);
        if (!kind) continue;
        const center = cellCenter(col, row - empty * (1 - eased));
        drawOrbShape(ctx, kind, center.x, center.y, 27);
      }
    }
    ctx.restore();
  }

  for (const slide of runtime.slides) {
    const t = Math.min(1, (now - slide.startedAt) / SLIDE_MS);
    const p = arcPoint(slide.fromCol, slide.fromRow, slide.toCol, slide.toRow, t);
    drawOrbShape(ctx, slide.kind, p.x, p.y, 25);
  }

  if (held && heldKind) {
    drawOrbShape(ctx, heldKind, runtime.pointerX, runtime.pointerY, 28);
  }

  if (flashGroups) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const group of flashGroups) {
      const avgCol =
        group.cells.reduce((sum, cell) => sum + cell.col, 0) / group.cells.length;
      const avgRow =
        group.cells.reduce((sum, cell) => sum + cell.row, 0) / group.cells.length;
      const x = BOARD_LEFT + (avgCol + 0.5) * CELL;
      const y = BOARD_TOP + (avgRow + 0.5) * CELL;
      ctx.font = "bold 22px sans-serif";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(40,10,0,0.85)";
      ctx.fillStyle = "#fff4c8";
      const label = `${group.cells.length}`;
      ctx.strokeText(label, x, y);
      ctx.fillText(label, x, y);
    }
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }

  if (runtime.dragging && runtime.moveEndsAt > now) {
    const remain = Math.max(0, runtime.moveEndsAt - now) / MOVE_TIME_MS;
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(BOARD_LEFT, BOARD_TOP - 18, COLS * CELL, 14);
    ctx.fillStyle = "#ffd24a";
    ctx.fillRect(BOARD_LEFT, BOARD_TOP - 18, COLS * CELL * remain, 14);
  }

  const play = runtime.resolvePlay;
  if (play) {
    const wave = play.waves[play.waveIndex];
    const orbs = wave?.groups.reduce((n, group) => n + group.cells.length, 0) ?? 0;
    const longest = wave?.groups.reduce((n, group) => Math.max(n, group.cells.length), 0) ?? 0;
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(BOARD_LEFT, BOARD_TOP, COLS * CELL, 48);
    ctx.fillStyle = "#ffe38a";
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      `Combo ${wave?.comboAfter ?? play.totalCombo}`,
      BOARD_LEFT + (COLS * CELL) / 2,
      BOARD_TOP + 20,
    );
    ctx.fillStyle = "#fff";
    ctx.font = "bold 13px sans-serif";
    ctx.fillText(
      `最長 ${longest}連 · 本波 ${orbs} 顆`,
      BOARD_LEFT + (COLS * CELL) / 2,
      BOARD_TOP + 40,
    );
    ctx.textAlign = "left";
  } else if (runtime.hint && now < runtime.hintUntil) {
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    round(ctx, BOARD_LEFT + 16, BOARD_TOP + ROWS * CELL * 0.38, COLS * CELL - 32, 44, 8);
    ctx.fill();
    ctx.fillStyle = "#fff4cc";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(runtime.hint, BOARD_LEFT + (COLS * CELL) / 2, BOARD_TOP + ROWS * CELL * 0.38 + 28);
    ctx.textAlign = "left";
  }
}

function paintBanner(ctx: CanvasRenderingContext2D, runtime: Runtime): void {
  ctx.fillStyle = "rgba(16,6,28,0.94)";
  round(ctx, 8, 736, GAME_W - 16, 96, 8);
  ctx.fill();
  ctx.strokeStyle = "#c9a24a";
  ctx.lineWidth = 2;
  ctx.stroke();
  if (ready(runtime.face)) {
    ctx.save();
    round(ctx, 16, 748, 72, 72, 8);
    ctx.clip();
    ctx.drawImage(runtime.face, 16, 748, 72, 72);
    ctx.restore();
    ctx.strokeStyle = "#e6c25a";
    round(ctx, 16, 748, 72, 72, 8);
    ctx.stroke();
  }
  ctx.fillStyle = "#ffe9a6";
  ctx.font = "bold 15px sans-serif";
  ctx.fillText(runtime.expression === "attack" ? "言語攻擊 · 出招預覽" : "許小心 · 待機預覽", 100, 776);
  ctx.fillStyle = "#d7c9f2";
  ctx.font = "13px sans-serif";
  const line =
    runtime.lastCombo > 0
      ? `上一回合 Combo ${runtime.lastCombo}`
      : "對全場放話，造成示意傷害";
  ctx.fillText(line, 100, 798);
  ctx.fillStyle = "#9a86b8";
  ctx.font = "11px sans-serif";
  ctx.fillText("美術預覽 · 轉珠練習，非完整戰鬥", 100, 818);
}

function drawHp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  ratio: number,
  fill: string,
  label: string,
): void {
  ctx.fillStyle = "#3a1218";
  round(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.save();
  round(ctx, x, y, w, h, 8);
  ctx.clip();
  const gloss = ctx.createLinearGradient(0, y, 0, y + h);
  gloss.addColorStop(0, "#fff0df"); gloss.addColorStop(.18, fill);
  gloss.addColorStop(.52, fill); gloss.addColorStop(1, "#620d2e");
  ctx.fillStyle = gloss;
  ctx.fillRect(x, y, w * ratio, h);
  ctx.restore();
  ctx.strokeStyle = "#f0d78a";
  ctx.lineWidth = 1.5;
  round(ctx, x, y, w, h, 8);
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(label, x + w / 2, y + h - 4);
  ctx.textAlign = "left";
}

function pill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  label: string,
): void {
  ctx.fillStyle = fill;
  round(ctx, x, y, w, h, 11);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

function round(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function ready(img: HTMLImageElement): boolean {
  return img.complete && img.naturalWidth > 0;
}
