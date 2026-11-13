import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const manifestPath = resolve("art-production/07_asset_registry/asset-manifest.json");
if (!existsSync(manifestPath)) {
  console.error("missing asset-manifest.json");
  process.exit(1);
}
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
if (!Array.isArray(manifest.assets)) {
  console.error("asset-manifest.json must have an assets array");
  process.exit(1);
}
console.log(`asset-manifest ok: ${manifest.assets.length} released assets`);
