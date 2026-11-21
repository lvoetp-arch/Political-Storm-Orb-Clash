import { chromium } from "playwright";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";

const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", "5188", "--strictPort"], { stdio: ["ignore", "pipe", "pipe"] });
let output = "";
server.stdout.on("data", (chunk) => { output += chunk; });
server.stderr.on("data", (chunk) => { output += chunk; });
const chrome = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
  || (existsSync("/usr/local/bin/google-chrome") ? "/usr/local/bin/google-chrome" : undefined);
let browser;
try {
  let ready = false;
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw new Error(output);
    try { if ((await fetch("http://127.0.0.1:5188")).ok) { ready = true; break; } } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  assert.ok(ready, "Vite startup");
  const html = await (await fetch("http://127.0.0.1:5188/")).text();
  assert.match(html, /<title>政治轉圈圈｜風向隨你轉，民調我來扛！<\/title>/);
  assert.match(html, /property="og:title" content="政治轉圈圈 — 台灣政壇五巨頭轉珠攻防戰"/);
  assert.match(html, /content="5 秒極限轉珠帶風向！挑戰政治人物，你能撐過幾回合？"/);
  assert.match(html, /property="og:image" content="\/og-image\.png"/);
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  const image = await fetch("http://127.0.0.1:5188/og-image.png");
  assert.equal(image.status, 200);
  assert.match(image.headers.get("content-type") || "", /image\/png/);
  const bytes = Buffer.from(await image.arrayBuffer());
  assert.equal(bytes.readUInt32BE(16), 1200);
  assert.equal(bytes.readUInt32BE(20), 630);

  browser = await chromium.launch({ headless: true, ...(chrome ? { executablePath: chrome } : {}) });
  const page = await browser.newPage({ viewport: { width: 430, height: 760 }, deviceScaleFactor: 2 });
  await page.setContent(`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><style>
    body{margin:0;background:#738595;font:16px "WenQuanYi Micro Hei","Droid Sans Fallback",sans-serif}
    .chat{padding:24px}
    .bubble{background:#fff;border-radius:16px;overflow:hidden;width:360px;box-shadow:0 8px 24px #0003}
    .bubble img{display:block;width:360px;height:189px;object-fit:cover}
    .meta{padding:12px 14px 16px}
    .meta strong{display:block;color:#111;font-size:16px}
    .meta p{margin:6px 0 0;color:#555;font-size:13px;line-height:1.45}
    .meta span{display:block;margin-top:8px;color:#888;font-size:12px;letter-spacing:.04em}
  </style></head><body><div class="chat"><article class="bubble">
    <img src="http://127.0.0.1:5188/og-image.png" alt="連結預覽圖">
    <div class="meta"><strong>政治轉圈圈</strong>
    <p>風向隨你轉，民調我來扛! 你的下一步，掀起下一場風暴。自由挑選對手 跟你喜歡的人物一起組隊吧</p>
    <span>127.0.0.1:5188</span></div></article></div></body></html>`);
  await page.waitForFunction(() => document.querySelector("img")?.naturalWidth > 0);
  await mkdir("docs/acceptance/link-preview", { recursive: true });
  await mkdir("test-results", { recursive: true });
  await page.screenshot({ path: "docs/acceptance/link-preview/line-card-mock.png" });
  await page.screenshot({ path: "test-results/link-preview-card.png" });
  console.log("PASS link preview meta, 1200x630 image, mock share card");
} finally {
  await browser?.close();
  server.kill("SIGTERM");
}
