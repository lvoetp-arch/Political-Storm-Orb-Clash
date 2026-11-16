import type { OrbKind } from "../core/board";

type Gem = {
  hi: string;
  mid: string;
  lo: string;
  rim: string;
  core: string;
};

const GEMS: Record<Exclude<OrbKind,'OBSTACLE'>, Gem> = {
  FIRE: { hi: "#ffd0a0", mid: "#ff4e2a", lo: "#7a0d0c", rim: "#5a2208", core: "#fff3c8" },
  WATER: { hi: "#c4f0ff", mid: "#2b86ff", lo: "#083a92", rim: "#082a5a", core: "#eef9ff" },
  WOOD: { hi: "#d8ff8a", mid: "#48c01c", lo: "#14580c", rim: "#1a3a08", core: "#f4ffd4" },
  LIGHT: { hi: "#fff6b0", mid: "#f0c218", lo: "#8a5400", rim: "#5a3a00", core: "#fffce8" },
  DARK: { hi: "#e4c8ff", mid: "#7a40ee", lo: "#2a0c72", rim: "#1a0840", core: "#f6eeff" },
  HEART: { hi: "#ffd0e8", mid: "#ff4a96", lo: "#8e104e", rim: "#4a0828", core: "#fff0f6" },
};

const cache = new Map<OrbKind, HTMLCanvasElement>();
let atlas: HTMLImageElement | null = null;

/** The current atlas is existing reference art, restricted to the labelled development preview. */
function referenceOrb(kind: OrbKind): HTMLCanvasElement | null {
  if (kind === "OBSTACLE") return null;
  if (typeof document === "undefined") return null;
  if (!atlas) { atlas = new Image(); atlas.src = "/draft/scenes/hall.png"; }
  if (!atlas.complete || !atlas.naturalWidth) return null;
  const existing = cache.get(kind);
  if (existing) return existing;
  const centers: Record<Exclude<OrbKind,'OBSTACLE'>, number> = { FIRE: 117, WATER: 260, WOOD: 400, LIGHT: 540, DARK: 682, HEART: 828 };
  const sprite = document.createElement("canvas"); sprite.width = sprite.height = 128;
  const painter = sprite.getContext("2d");
  if (!painter) return null;
  painter.beginPath(); painter.arc(64, 64, 62, 0, Math.PI * 2); painter.clip();
  painter.drawImage(atlas, centers[kind] - 56, 998, 112, 92, 0, 0, 128, 128);
  cache.set(kind, sprite);
  return sprite;
}

export function drawOrbShape(
  ctx: CanvasRenderingContext2D,
  kind: OrbKind,
  x: number,
  y: number,
  radius: number,
): void {
  if(kind==='OBSTACLE') {
    ctx.save();
    const g=ctx.createLinearGradient(x-radius,y-radius,x+radius,y+radius);
    g.addColorStop(0,'#d0d9e4');g.addColorStop(.4,'#657588');g.addColorStop(1,'#202536');
    polygon(ctx,x,y,radius*.92,6,Math.PI/6);ctx.fillStyle=g;ctx.fill();
    ctx.strokeStyle='#f4ac5b';ctx.lineWidth=2;ctx.stroke();
    ctx.strokeStyle='#17202d';ctx.lineWidth=3;ctx.beginPath();
    ctx.moveTo(x-10,y-13);ctx.lineTo(x+3,y-4);ctx.lineTo(x-3,y+5);ctx.lineTo(x+11,y+13);ctx.stroke();
    ctx.textAlign='center';ctx.font=`900 ${radius*.55}px sans-serif`;ctx.fillStyle='#fff0ce';ctx.fillText('障',x,y+radius*.25);ctx.restore();return;
  }
  const sprite = referenceOrb(kind);
  if (sprite) { ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2); return; }
  const g = GEMS[kind];
  ctx.save();

  ctx.beginPath();
  ctx.arc(x, y + 2, radius * 0.98, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  const well = ctx.createRadialGradient(x, y, radius * 0.55, x, y, radius);
  well.addColorStop(0, g.rim);
  well.addColorStop(1, "#1a0c04");
  ctx.fillStyle = well;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x, y, radius * 0.9, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(232,196,90,0.55)";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.save();
  polygon(ctx, x, y, radius * 0.82, 8, Math.PI / 8);
  ctx.clip();
  const body = ctx.createLinearGradient(x - radius, y - radius, x + radius, y + radius);
  body.addColorStop(0, g.hi);
  body.addColorStop(0.42, g.mid);
  body.addColorStop(1, g.lo);
  ctx.fillStyle = body;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);

  for (let i = 0; i < 8; i += 1) {
    const a0 = Math.PI / 8 + (Math.PI / 4) * i;
    const a1 = a0 + Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a0) * radius, y + Math.sin(a0) * radius);
    ctx.lineTo(x + Math.cos(a1) * radius, y + Math.sin(a1) * radius);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.16)";
    ctx.fill();
  }
  ctx.restore();

  polygon(ctx, x, y, radius * 0.82, 8, Math.PI / 8);
  ctx.strokeStyle = "rgba(255,236,180,0.7)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = g.core;
  ctx.strokeStyle = "rgba(30,8,0,0.4)";
  ctx.lineWidth = 1.1;
  drawGlyph(ctx, kind, x, y + 0.5, radius * 0.4);

  ctx.beginPath();
  ctx.ellipse(x - radius * 0.28, y - radius * 0.32, radius * 0.2, radius * 0.1, -0.6, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.62)";
  ctx.fill();
  ctx.restore();
}

function polygon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  sides: number,
  rot: number,
): void {
  ctx.beginPath();
  for (let i = 0; i < sides; i += 1) {
    const a = rot + (Math.PI * 2 * i) / sides;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawGlyph(
  ctx: CanvasRenderingContext2D,
  kind: OrbKind,
  x: number,
  y: number,
  r: number,
): void {
  ctx.beginPath();
  switch (kind) {
    case "FIRE":
      ctx.moveTo(x, y - r);
      ctx.bezierCurveTo(x + r * 0.95, y - r * 0.05, x + r * 0.4, y + r * 0.15, x, y + r);
      ctx.bezierCurveTo(x - r * 0.25, y + r * 0.05, x - r * 0.9, y - r * 0.1, x, y - r);
      break;
    case "WATER":
      ctx.moveTo(x, y - r * 0.12);
      ctx.bezierCurveTo(x + r, y - r, x + r, y + r * 0.45, x, y + r * 0.12);
      ctx.bezierCurveTo(x - r, y + r * 0.45, x - r, y - r, x, y - r * 0.12);
      break;
    case "WOOD":
      ctx.ellipse(x, y, r * 0.55, r * 0.95, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - r * 0.08, y + r);
      ctx.lineTo(x + r * 0.02, y - r * 0.15);
      ctx.lineTo(x + r * 0.18, y + r);
      break;
    case "LIGHT":
      for (let i = 0; i < 8; i += 1) {
        const rr = i % 2 === 0 ? r : r * 0.38;
        const a = -Math.PI / 2 + (i * Math.PI) / 4;
        const px = x + rr * Math.cos(a);
        const py = y + rr * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
    case "DARK":
      ctx.arc(x - r * 0.08, y, r * 0.88, 0.35, Math.PI * 1.82);
      ctx.arc(x + r * 0.3, y - r * 0.06, r * 0.64, Math.PI * 1.12, Math.PI * 0.55, true);
      break;
    case "HEART": {
      const s = r / 11;
      ctx.moveTo(x, y + 8 * s);
      ctx.bezierCurveTo(x - 11 * s, y - 2 * s, x - 7 * s, y - 11 * s, x, y - 5 * s);
      ctx.bezierCurveTo(x + 7 * s, y - 11 * s, x + 11 * s, y - 2 * s, x, y + 8 * s);
      ctx.closePath();
      break;
    }
  }
  ctx.fill();
  ctx.stroke();
}
