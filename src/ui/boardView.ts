import {
  COLS,
  MOVE_TIME_MS,
  ROWS,
  applyDragStep,
  findMatchedMask,
  generateOpeningBoard,
  getOrb,
  resolveBoard,
  walkAdjacentPath,
  type Board,
  type Cell,
  type OrbKind,
  type ResolveWave,
} from "../core/board";
import { createMulberry32, hashSeed } from "../core/rng";
import { drawOrbShape } from "../orbs/drawOrb";

const GAME_W = 390;
const GAME_H = 844;
const CELL = 60;
const BOARD_LEFT = (GAME_W - COLS * CELL) / 2;
const BOARD_TOP = 428;
const SLIDE_MS = 110;
const PHASE_MS = {
  flash: 340,
  holes: 200,
  fallen: 240,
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
  muted: boolean;
  auto: boolean;
  status: string;
  lastCombo: number;
  reducedMotion: boolean;
  pointerX: number;
  pointerY: number;
  slides: Slide[];
  resolvePlay: ResolvePlay | null;
  hint: string;
  hintUntil: number;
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
    muted: false,
    auto: false,
    status: "拖曳符石",
    lastCombo: 0,
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    pointerX: 0,
    pointerY: 0,
    slides: [],
    resolvePlay: null,
    hint: "",
    hintUntil: 0,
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

  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      /* ignore */
    }
    if (runtime.locked || runtime.dragging) return;
    const { x, y } = toLocal(event);
    if (hit(x, y, 86, 8, 40, 24)) {
      runtime.seed += 1;
      deal(runtime);
      return;
    }
    if (hit(x, y, 248, 6, 46, 26)) {
      runtime.auto = !runtime.auto;
      return;
    }
    if (hit(x, y, 336, 6, 46, 26)) {
      runtime.muted = !runtime.muted;
      return;
    }
    const cell = cellAt(x, y);
    if (!cell) return;
    runtime.dragging = true;
    runtime.lastCell = cell;
    runtime.swapped = false;
    runtime.pointerX = x;
    runtime.pointerY = y;
    runtime.slides = [];
    runtime.moveEndsAt = performance.now() + MOVE_TIME_MS;
    runtime.status = "轉珠中";
  });

  canvas.addEventListener("pointermove", (event) => {
    if (!runtime.dragging || runtime.locked || !runtime.lastCell) return;
    const { x, y } = toLocal(event);
    runtime.pointerX = x;
    runtime.pointerY = y;
    const cell = cellAt(x, y, true);
    if (!cell || (cell.col === runtime.lastCell.col && cell.row === runtime.lastCell.row)) return;
    const path = walkAdjacentPath(runtime.lastCell, cell);
    const now = performance.now();
    for (const next of path) {
      const displaced = getOrb(runtime.board, next.col, next.row);
      const step = applyDragStep(runtime.board, runtime.lastCell, next);
      if (!step.swapped || !runtime.lastCell) break;
      if (displaced && !runtime.reducedMotion) {
        runtime.slides.push({
          kind: displaced,
          fromCol: next.col,
          fromRow: next.row,
          toCol: runtime.lastCell.col,
          toRow: runtime.lastCell.row,
          startedAt: now,
        });
      }
      runtime.board = step.board;
      runtime.lastCell = next;
      runtime.swapped = true;
    }
  });

  const endDrag = (): void => {
    if (!runtime.dragging || runtime.locked) return;
    finishMove(runtime);
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  const loop = (now: number): void => {
    if (runtime.dragging && !runtime.locked && runtime.moveEndsAt > 0 && now >= runtime.moveEndsAt) {
      finishMove(runtime, now);
    }
    tickResolve(runtime, now);
    paint(ctx, runtime, now);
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
  runtime.dragging = false;
  runtime.lastCell = null;
  runtime.swapped = false;
  runtime.moveEndsAt = 0;
  runtime.locked = false;
  runtime.lastCombo = 0;
  runtime.slides = [];
  runtime.resolvePlay = null;
  runtime.hint = "";
  runtime.hintUntil = 0;
  runtime.status = "拖曳符石";
}

function finishMove(runtime: Runtime, now = performance.now()): void {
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
  const result = resolveBoard(
    runtime.board,
    createMulberry32(`r-${runtime.seed}-${hashSeed(Math.floor(now))}`),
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
  paintTeam(ctx);
  paintPlayerHp(ctx);
  paintBoard(ctx, runtime, now);
  paintBanner(ctx, runtime);
}

function paintCapitol(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  ctx.fillStyle = "rgba(210,190,255,0.18)";
  ctx.beginPath();
  ctx.ellipse(78, 168, 72, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(236,220,255,0.55)";
  ctx.beginPath();
  ctx.arc(78, 118, 42, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(48, 118, 60, 58);
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(52 + i * 11, 126, 6, 48);
  }
  ctx.fillRect(40, 174, 76, 10);
  ctx.restore();
}

function paintLightning(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  ctx.strokeStyle = "rgba(220,190,255,0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(310, 8);
  ctx.lineTo(292, 48);
  ctx.lineTo(318, 52);
  ctx.lineTo(286, 118);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(40, 20);
  ctx.lineTo(62, 58);
  ctx.lineTo(44, 64);
  ctx.lineTo(78, 112);
  ctx.stroke();
  ctx.restore();
}

function paintCameras(ctx: CanvasRenderingContext2D): void {
  const cams = [
    { x: 318, y: 168, s: 0.9 },
    { x: 348, y: 196, s: 1.1 },
    { x: 300, y: 214, s: 0.8 },
  ];
  for (const cam of cams) {
    ctx.save();
    ctx.translate(cam.x, cam.y);
    ctx.scale(cam.s, cam.s);
    ctx.fillStyle = "rgba(18,12,28,0.85)";
    round(ctx, -18, -10, 36, 22, 4);
    ctx.fill();
    ctx.fillStyle = "#7ec8ff";
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0b1a2a";
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c9a24a";
    ctx.fillRect(-4, -18, 8, 8);
    ctx.restore();
  }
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

function paintStage(ctx: CanvasRenderingContext2D, runtime: Runtime): void {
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

  paintCapitol(ctx);
  paintLightning(ctx);
  paintCameras(ctx);

  const boss = runtime.boss;
  if (ready(boss)) {
    const srcH = boss.naturalHeight * 0.55;
    const destH = 318;
    const scale = destH / srcH;
    const destW = boss.naturalWidth * scale;
    ctx.drawImage(boss, 0, 0, boss.naturalWidth, srcH, 42, 8, destW, destH);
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
  pill(ctx, 248, 8, 46, 24, runtime.auto ? "#d4b24a" : "rgba(20,12,40,0.72)", "AUTO");
  pill(ctx, 298, 8, 34, 24, "rgba(20,12,40,0.72)", "x2");
  pill(ctx, 336, 8, 46, 24, "rgba(20,12,40,0.72)", runtime.muted ? "靜音" : "❚❚");
}

function paintSpeech(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = "rgba(255,255,255,0.94)";
  round(ctx, 12, 78, 158, 76, 10);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(138, 154);
  ctx.lineTo(162, 154);
  ctx.lineTo(186, 176);
  ctx.fill();
  ctx.fillStyle = "#4a1d86";
  ctx.font = "bold 15px sans-serif";
  ctx.fillText("請別再傳", 24, 104);
  ctx.fillText("這張照片！", 24, 124);
  ctx.fillText("我才沒有…！", 24, 144);

  ctx.save();
  ctx.translate(302, 58);
  ctx.fillStyle = "rgba(12,8,28,0.72)";
  round(ctx, -68, 0, 136, 70, 12);
  ctx.fill();
  ctx.strokeStyle = "#e8c45a";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#ffe38a";
  ctx.font = "bold 18px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("許小心", 0, 28);
  ctx.font = "12px sans-serif";
  ctx.fillText("立法戰將  ★★★★★", 0, 48);
  ctx.restore();

  ctx.fillStyle = "rgba(10,6,24,0.72)";
  round(ctx, 12, 172, 128, 72, 8);
  ctx.fill();
  ctx.fillStyle = "#d8ecff";
  ctx.font = "11px sans-serif";
  ctx.fillText("剩餘回合", 22, 192);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("10", 86, 196);
  ctx.fillStyle = "#ffd36a";
  ctx.font = "11px sans-serif";
  ctx.fillText("轉珠時間 5 秒", 22, 214);
  ctx.fillStyle = "#b8ffc4";
  ctx.fillText("示意狀態 · 草稿", 22, 232);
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

  drawHp(ctx, 24, 300, 342, 18, 0.92, "#e23b48", "1,250,000 / 1,250,000");
}

function paintTeam(ctx: CanvasRenderingContext2D): void {
  const pals = ["#c45c4a", "#7f8cff", "#c17a3a", "#6b3a2a", "#4aa0d8"];
  const hairs = ["#2b1a14", "#c9d4ff", "#5a2a18", "#1a0e0c", "#6ec7ff"];
  const size = 62;
  const gap = 6;
  const total = 5 * size + 4 * gap;
  let x = (GAME_W - total) / 2;
  for (let i = 0; i < 5; i += 1) {
    const y = 328;
    ctx.fillStyle = "#1a1028";
    round(ctx, x, y, size, size, 8);
    ctx.fill();
    ctx.save();
    round(ctx, x + 3, y + 3, size - 6, size - 18, 6);
    ctx.clip();
    ctx.fillStyle = pals[i] ?? "#444";
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = hairs[i] ?? "#222";
    ctx.beginPath();
    ctx.ellipse(x + size / 2, y + 16, 18, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f3d2b8";
    ctx.beginPath();
    ctx.ellipse(x + size / 2, y + 28, 13, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "#e6c25a";
    ctx.lineWidth = 2.5;
    round(ctx, x, y, size, size, 8);
    ctx.stroke();
    ctx.fillStyle = "#ffe38a";
    ctx.font = "9px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("★★★", x + size / 2, y + size - 5);
    ctx.textAlign = "left";
    x += size + gap;
  }
}

function paintPlayerHp(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = "#ff6b9d";
  ctx.font = "16px sans-serif";
  ctx.fillText("♥", 16, 414);
  drawHp(ctx, 40, 400, 334, 16, 0.86, "#3ad07a", "238,560 / 238,560");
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
    runtime.dragging || runtime.resolvePlay?.phase === "flash"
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
          drawOrbShape(ctx, heldKind, cx + CELL / 2, cy + CELL / 2, 25);
          ctx.globalAlpha = 1;
        }
        continue;
      }
      if (slidingTo.has(`${col},${row}`)) continue;
      const kind = getOrb(runtime.board, col, row);
      if (!kind) continue;
      const flashing = flashCells.has(`${col},${row}`);
      const radius = flashing ? 25 + Math.sin(now / 45) * 3 : 25;
      if (flashing) ctx.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(now / 70));
      drawOrbShape(ctx, kind, cx + CELL / 2, cy + CELL / 2, radius);
      ctx.globalAlpha = 1;
    }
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
  ctx.font = "bold 18px sans-serif";
  ctx.fillText("言語攻擊", 100, 776);
  ctx.fillStyle = "#d7c9f2";
  ctx.font = "13px sans-serif";
  const line =
    runtime.lastCombo > 0
      ? `上一回合 Combo ${runtime.lastCombo}`
      : "對全場放話，造成示意傷害";
  ctx.fillText(line, 100, 798);
  ctx.fillStyle = "#9a86b8";
  ctx.font = "11px sans-serif";
  ctx.fillText("草稿立繪 · 戰鬥數值尚未接上", 100, 818);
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
  ctx.fillStyle = fill;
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
