import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {ROOT,validate,hash} from './asset-inventory.mjs';
const catalog=await validate();
const manifest=JSON.parse(await readFile(path.join(ROOT,'art-production/07_asset_registry/asset-manifest.json'),'utf8'));
if(!Array.isArray(manifest.assets))throw Error('Release manifest requires assets array');
for(const a of manifest.assets){
 if(!a.approval_id||a.license_status!=='cleared'||!['approved','exported','released'].includes(a.status))throw Error(`Uncleared release asset: ${a.path}`);
 const record=catalog.assets.find(item=>item.path===a.path);if(!record||record.sha256!==a.sha256)throw Error(`Release hash mismatch: ${a.path}`);
}
if(process.argv.includes('--release')&&!manifest.assets.length)throw Error('Release blocked: no release-approved assets registered');
console.log(`Inventory verified: ${catalog.assets.length} files; ${manifest.assets.length} release assets (not release-ready).`);
