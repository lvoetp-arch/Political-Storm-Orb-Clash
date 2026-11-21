import { chromium } from "playwright";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import path from "node:path";

const chrome = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
  || (existsSync("/usr/local/bin/google-chrome") ? "/usr/local/bin/google-chrome" : undefined)
  || (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined);

const browser = await chromium.launch({
  headless: true,
  ...(chrome ? { executablePath: chrome } : {}),
});

const toFile = async (page, html, file, size) => {
  await page.setViewportSize(size);
  await page.setContent(html, { waitUntil: "load" });
  await page.waitForFunction(() => [...document.images].every((image) => image.complete && image.naturalWidth > 0));
  const buffer = await page.screenshot({ type: "png", clip: { x: 0, y: 0, width: size.width, height: size.height } });
  await writeFile(file, buffer);
  return buffer;
};

const cover = (await readFile("art/concepts/home/ensemble-cover-five-v3.jpg")).toString("base64");
const card = (await readFile("scripts/og-card.html", "utf8"))
  .replace("../art/concepts/home/ensemble-cover-five-v3.jpg", `data:image/jpeg;base64,${cover}`);

const page = await browser.newPage({ deviceScaleFactor: 1 });
await mkdir("public", { recursive: true });
const og = await toFile(page, card, "public/og-image.png", { width: 1200, height: 630 });

const sealHtml = (size, border, radius, font) => `<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;width:${size}px;height:${size}px;overflow:hidden;background:#fffdf6}
.seal{width:${size}px;height:${size}px;display:grid;place-items:center;background:#fffdf6;border:${border}px solid #c87969;box-sizing:border-box;border-radius:${radius}px;color:#c65b4e;font:900 ${font}px Georgia,"WenQuanYi Micro Hei",serif}
</style></head><body><div class="seal">政</div></body></html>`;
const apple = await toFile(page, sealHtml(180, 10, 36, 108), "public/apple-touch-icon.png", { width: 180, height: 180 });
const favicon = await toFile(page, sealHtml(32, 2, 7, 20), "public/favicon.png", { width: 32, height: 32 });
await browser.close();

const receipt = {
  asset_id: "HOME-link-preview-og-v003",
  method: "Composite of the five-person ensemble home cover into a 1200x630 Open Graph card; larger left-column title uses the empty cream panel; no new character generation",
  source: "art/concepts/home/ensemble-cover-five-v3.jpg",
  title: "政治轉圈圈",
  outputs: {
    "public/og-image.png": { bytes: og.length, sha256: createHash("sha256").update(og).digest("hex"), width: 1200, height: 630 },
    "public/apple-touch-icon.png": { bytes: apple.length, sha256: createHash("sha256").update(apple).digest("hex"), width: 180, height: 180 },
    "public/favicon.png": { bytes: favicon.length, sha256: createHash("sha256").update(favicon).digest("hex"), width: 32, height: 32 },
  },
};
await mkdir("art/reviews", { recursive: true });
await writeFile("art/reviews/link-preview-og-v003.json", `${JSON.stringify(receipt, null, 2)}\n`);
console.log(`Wrote ${path.resolve("public/og-image.png")} (${og.length} bytes)`);
