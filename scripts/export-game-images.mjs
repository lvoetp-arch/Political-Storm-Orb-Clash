import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import sharp from "sharp";

/** Masters are read-only. This script never writes into art/ or public/draft/. */
const ENTRIES = [
  { id: "home-cover", master: "art/concepts/home/ensemble-cover-five-v3.jpg", dest: "public/assets/game/home/ensemble-cover.webp", maxEdge: 1024, quality: 78 },
  { id: "xu-idle", master: "art/approved/bosses/xu-qiaoxin/C001-expression-idle-master-v001.png", dest: "public/assets/game/xu/expression-idle.webp", maxEdge: 1400, quality: 80 },
  { id: "xu-attack", master: "art/approved/bosses/xu-qiaoxin/C001-expression-attack-master-v001.png", dest: "public/assets/game/xu/expression-attack.webp", maxEdge: 1400, quality: 80 },
  { id: "xu-forceful", master: "art/approved/bosses/xu-qiaoxin/C001-expression-forceful-master-v001.png", dest: "public/assets/game/xu/expression-forceful.webp", maxEdge: 1400, quality: 80 },
  { id: "xu-body", master: "public/draft/xu-qiaoxin/idle.png", dest: "public/assets/game/xu/idle-body.webp", maxEdge: 1600, quality: 80 },
  { id: "xu-bg", master: "public/draft/scenes/press-storm-candidate-v3.png", dest: "public/assets/game/xu/press-storm.webp", maxEdge: 1400, quality: 78 },
  { id: "xu-actions", master: "public/draft/xu-qiaoxin/actions-v1.png", dest: "public/assets/game/xu/actions.webp", maxEdge: 1600, quality: 80 },
  { id: "xu-props", master: "public/draft/xu-qiaoxin/props-v1.png", dest: "public/assets/game/xu/props.webp", maxEdge: 1400, quality: 80 },
  { id: "chiang-suit", master: "public/draft/chiang-wanan/suit-upper-preview.png", dest: "public/assets/game/chiang/suit.webp", maxEdge: 1400, quality: 80 },
  { id: "chiang-crown", master: "public/draft/chiang-wanan/crown-upper-preview.png", dest: "public/assets/game/chiang/crown.webp", maxEdge: 1400, quality: 80 },
  { id: "chiang-bg", master: "public/draft/chiang-wanan/civic-press-preview.png", dest: "public/assets/game/chiang/civic-press.webp", maxEdge: 1400, quality: 78 },
  { id: "chiang-advisor", master: "public/draft/chiang-wanan/mysterious-advisor-v1.png", dest: "public/assets/game/chiang/advisor.webp", maxEdge: 1400, quality: 80 },
  { id: "shen-closeup", master: "public/draft/shen-boyang/legislature-professional-closeup-v2.png", dest: "public/assets/game/shen/legislature-closeup.webp", maxEdge: 1400, quality: 80 },
  { id: "shen-chamber", master: "public/draft/shen-boyang/legislature-chamber-v1.png", dest: "public/assets/game/shen/legislature-chamber.webp", maxEdge: 1400, quality: 78 },
  { id: "shen-rally", master: "public/draft/shen-boyang/rally-speaker-v1.png", dest: "public/assets/game/shen/rally-speaker.webp", maxEdge: 1400, quality: 80 },
  { id: "shen-plaza", master: "public/draft/shen-boyang/rally-plaza-v1.png", dest: "public/assets/game/shen/rally-plaza.webp", maxEdge: 1400, quality: 78 },
  { id: "shen-ocean", master: "public/draft/shen-boyang/civic-ocean-v2.png", dest: "public/assets/game/shen/civic-ocean.webp", maxEdge: 1400, quality: 80 },
  { id: "wen-question", master: "public/draft/wen-shijian/question-v1.png", dest: "public/assets/game/wen/question.webp", maxEdge: 1400, quality: 80 },
  { id: "wen-actions", master: "public/draft/wen-shijian/actions-v1.png", dest: "public/assets/game/wen/actions.webp", maxEdge: 1600, quality: 80 },
  { id: "wen-expressions", master: "public/draft/wen-shijian/expressions-v1.png", dest: "public/assets/game/wen/expressions.webp", maxEdge: 1600, quality: 80 },
  { id: "wen-props", master: "public/draft/wen-shijian/props-v1.png", dest: "public/assets/game/wen/props.webp", maxEdge: 1600, quality: 80 },
  { id: "wen-chamber", master: "public/draft/wen-shijian/chamber-v1.png", dest: "public/assets/game/wen/chamber.webp", maxEdge: 1400, quality: 78 },
  { id: "han-actions", master: "public/draft/han-xiaoyu/actions-v2.png", dest: "public/assets/game/han/actions.webp", maxEdge: 1600, quality: 80 },
  { id: "han-expressions", master: "public/draft/han-xiaoyu/expressions-v1.png", dest: "public/assets/game/han/expressions.webp", maxEdge: 1600, quality: 80 },
  { id: "han-props", master: "public/draft/han-xiaoyu/props-v2.png", dest: "public/assets/game/han/props.webp", maxEdge: 1600, quality: 80 },
  { id: "han-chamber", master: "public/draft/han-xiaoyu/chamber-v1.png", dest: "public/assets/game/han/chamber.webp", maxEdge: 1400, quality: 78 },
  { id: "han-rally", master: "public/draft/han-xiaoyu/rally-v1.png", dest: "public/assets/game/han/rally.webp", maxEdge: 1400, quality: 80 },
  { id: "han-hall", master: "public/draft/han-xiaoyu/hall-v1.png", dest: "public/assets/game/han/hall.webp", maxEdge: 1400, quality: 80 },
  { id: "han-plaza", master: "public/draft/han-xiaoyu/plaza-v1.png", dest: "public/assets/game/han/plaza.webp", maxEdge: 1400, quality: 78 },
  { id: "miao-inquiry", master: "public/draft/miao-yaya/inquiry-v3.png", dest: "public/assets/game/miao/inquiry.webp", maxEdge: 1400, quality: 80 },
  { id: "miao-stream", master: "public/draft/miao-yaya/stream-v3.png", dest: "public/assets/game/miao/stream.webp", maxEdge: 1400, quality: 80 },
  { id: "miao-actions", master: "public/draft/miao-yaya/actions-v2.png", dest: "public/assets/game/miao/actions.webp", maxEdge: 1600, quality: 80 },
  { id: "miao-props", master: "public/draft/miao-yaya/props-v1.png", dest: "public/assets/game/miao/props.webp", maxEdge: 1400, quality: 80 },
  { id: "miao-chamber", master: "public/draft/miao-yaya/chamber-v2.png", dest: "public/assets/game/miao/chamber.webp", maxEdge: 1400, quality: 78 },
  { id: "miao-stream-room", master: "public/draft/miao-yaya/stream-room-v1.png", dest: "public/assets/game/miao/stream-room.webp", maxEdge: 1400, quality: 78 },
  { id: "cai-pointing", master: "public/draft/cai-yingwen/pointing-v1.png", dest: "public/assets/game/cai/pointing.webp", maxEdge: 1400, quality: 80 },
  { id: "cai-actions", master: "public/draft/cai-yingwen/actions-v1.png", dest: "public/assets/game/cai/actions.webp", maxEdge: 1600, quality: 80 },
  { id: "cai-expressions", master: "public/draft/cai-yingwen/expressions-v1.png", dest: "public/assets/game/cai/expressions.webp", maxEdge: 1600, quality: 80 },
  { id: "cai-props", master: "public/draft/cai-yingwen/props-v1.png", dest: "public/assets/game/cai/props.webp", maxEdge: 1600, quality: 80 },
  { id: "cai-office", master: "public/draft/cai-yingwen/office-v1.png", dest: "public/assets/game/cai/office.webp", maxEdge: 1400, quality: 78 },
  { id: "cai-mountain", master: "public/draft/cai-yingwen/mountain-v1.png", dest: "public/assets/game/cai/mountain.webp", maxEdge: 1400, quality: 80 },
  { id: "cai-crowd", master: "public/draft/cai-yingwen/crowd-v1.png", dest: "public/assets/game/cai/crowd.webp", maxEdge: 1400, quality: 80 },
  { id: "cai-arrows", master: "public/draft/cai-yingwen/arrows-v1.png", dest: "public/assets/game/cai/arrows.webp", maxEdge: 1400, quality: 80 },
  { id: "plaque", master: "public/draft/ui/laurel-plaque-candidate-v3.png", dest: "public/assets/game/ui/plaque.webp", maxEdge: 1400, quality: 80 },
];

const forbidden = /^(art\/|public\/draft\/)/;
const assets = [];
for (const entry of ENTRIES) {
  if (forbidden.test(entry.dest)) throw new Error(`refusing to write master path ${entry.dest}`);
  const master = await readFile(entry.master);
  const image = sharp(master, { failOn: "none" }).rotate();
  const meta = await image.metadata();
  const width = meta.width || 1;
  const height = meta.height || 1;
  const longEdge = Math.max(width, height);
  const resized = longEdge > entry.maxEdge
    ? image.resize({ width: width >= height ? entry.maxEdge : undefined, height: height > width ? entry.maxEdge : undefined, withoutEnlargement: true })
    : image;
  const output = await resized.webp({ quality: entry.quality, alphaQuality: 80, effort: 4 }).toBuffer();
  await mkdir(dirname(entry.dest), { recursive: true });
  await writeFile(entry.dest, output);
  assets.push({
    id: entry.id,
    master: entry.master,
    dest: entry.dest,
    url: entry.dest.replace(/^public/, ""),
    master_sha256: createHash("sha256").update(master).digest("hex"),
    dest_sha256: createHash("sha256").update(output).digest("hex"),
    master_bytes: master.length,
    dest_bytes: output.length,
    master_size: [width, height],
    max_edge: entry.maxEdge,
    format: "webp",
    quality: entry.quality,
  });
  console.log(`${entry.id}: ${(master.length / 1024).toFixed(0)}KB → ${(output.length / 1024).toFixed(0)}KB`);
}
const manifest = {
  generated_at: "2026-11-21",
  rule: "Masters are read-only; game copies are independent WebP exports",
  assets,
};
await writeFile("public/assets/game/manifest.json", `${JSON.stringify(manifest, null, 2)}\n`);
const saved = assets.reduce((sum, item) => sum + item.master_bytes - item.dest_bytes, 0);
console.log(`Wrote ${assets.length} game exports, saved ${(saved / 1024 / 1024).toFixed(1)}MB vs masters`);
