import { readdir, readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { deflateRawSync } from 'node:zlib';
import { spawnSync } from 'node:child_process';

// Built-ins only: one-character source + remake + runtime ZIP. Does not move other bosses.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'downloads/character-kits');
const digest = data => createHash('sha256').update(data).digest('hex');
const git = args => {
  const result = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  if (result.status !== 0) throw Error(`git ${args.join(' ')} failed: ${result.stderr}`);
  return result.stdout.trim();
};
const revision = git(['rev-parse', 'HEAD']);
const dirty = git(['status', '--porcelain']) !== '';
const generatedAt = new Date().toISOString();

const kits = [
  {
    id: 'C006',
    code: 'cai',
    slug: 'cai-yingwen',
    name: '辣台妹',
    layers: {
      '1_你提供的原圖': 'art/references/bosses/cai-yingwen',
      '2_遊戲實際載入的圖': 'public/draft/cai-yingwen',
      '3_重製紀錄': 'art/working/bosses/cai-yingwen',
      '4_規格': [
        'docs/bosses/C006-cai-yingwen.md',
        'docs/decisions/ADR-010-cai-playable.md',
        'art/README.md',
      ],
      '5_實機畫面': 'docs/acceptance/cai-yingwen',
    },
    startHere: `# C006 辣台妹｜人物封裝包

來源 commit：${revision}
打包時間：${generatedAt}
工作樹有未提交變更：${dirty}

這包只收這個人物的原圖、重製紀錄、遊戲預覽 PNG、規格與實機截圖。不收其他角色、不代表已正式發行。

## 先看這五層

1. \`1_你提供的原圖/\` — 你交給製作端的四張技能設定表＋三姿勢半身。遊戲不載入。
2. \`2_遊戲實際載入的圖/\` — \`public/draft/cai-yingwen\` 的去 UI PNG。
3. \`3_重製紀錄/\` — 先開 \`KIT.md\`，再對 \`bundle.json\`／Prompt。
4. \`4_規格/\` — C006 與 ADR-010。
5. \`5_實機畫面/\` — 選關／隊伍／戰鬥／招式截圖。

對照表：\`3_重製紀錄/KIT.md\`。圖內國旗、姓名、假 UI 不作玩家可見內容。預覽授權 ≠ released。
`,
  },
];

const requested = process.argv.find(a => a.startsWith('--character='))?.split('=')[1];
if (!requested) {
  throw Error('請指定角色，例如：npm run package:character-kit -- --character=cai\n可用：' + kits.map(k => k.code).join(', '));
}
const kit = kits.find(k => k.code === requested);
if (!kit) throw Error('Unknown character ' + requested + '；可用：' + kits.map(k => k.code).join(', '));

async function walk(relative, required = false) {
  let info;
  try { info = await stat(path.join(root, relative)); }
  catch (error) { if (error.code !== 'ENOENT' || required) throw error; return []; }
  if (info.isFile()) return [relative];
  if (!info.isDirectory()) return [];
  const entries = await readdir(path.join(root, relative), { withFileTypes: true });
  const lists = await Promise.all(entries.filter(e => !e.isSymbolicLink()).sort((a, b) => a.name.localeCompare(b.name, 'en')).map(e => walk(`${relative}/${e.name}`)));
  return lists.flat();
}

const crcTable = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = (n & 1) ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function crc32(data) { let c = 0xffffffff; for (const byte of data) c = crcTable[(c ^ byte) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function zip(entries) {
  const local = [], central = []; let offset = 0;
  for (const [name, data] of entries) {
    if (name.startsWith('/') || name.split('/').includes('..') || name.includes('\\')) throw Error(`Unsafe ZIP name: ${name}`);
    const filename = Buffer.from(name, 'utf8'), compressed = deflateRawSync(data, { level: 6 }), crc = crc32(data);
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x800, 6); h.writeUInt16LE(8, 8); h.writeUInt16LE(0x21, 12); h.writeUInt32LE(crc, 14); h.writeUInt32LE(compressed.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(filename.length, 26);
    local.push(h, filename, compressed);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x800, 8); c.writeUInt16LE(8, 10); c.writeUInt16LE(0x21, 14); c.writeUInt32LE(crc, 16); c.writeUInt32LE(compressed.length, 20); c.writeUInt32LE(data.length, 24); c.writeUInt16LE(filename.length, 28); c.writeUInt32LE(offset, 42);
    central.push(c, filename); offset += h.length + filename.length + compressed.length;
  }
  const center = Buffer.concat(central), end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10); end.writeUInt32LE(center.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, center, end]);
}

await mkdir(output, { recursive: true });
const prefix = `${kit.id}_${kit.name}_character-kit/`;
const entries = [];
const assets = [];
for (const [folder, source] of Object.entries(kit.layers)) {
  const paths = Array.isArray(source) ? source : [source];
  for (const item of paths) {
    const files = await walk(item, true);
    for (const file of files) {
      const bytes = await readFile(path.join(root, file));
      const packagedPath = file === 'art/README.md' ? `${folder}/美術資料夾怎麼放.md` : `${folder}/${path.basename(file)}`;
      entries.push([prefix + packagedPath, bytes]);
      assets.push({ packagedPath, sourcePath: file, sha256: digest(bytes), bytes: bytes.length });
    }
  }
}
entries.unshift([prefix + '00_從這裡開始.md', Buffer.from(kit.startHere, 'utf8')]);
entries.push([prefix + 'MANIFEST.json', Buffer.from(JSON.stringify({
  version: 1,
  character: kit.id,
  name: kit.name,
  slug: kit.slug,
  sourceRevision: revision,
  sourceHasUncommittedChanges: dirty,
  generatedAt,
  releaseApprovalGrantedByPackaging: false,
  assets,
}, null, 2) + '\n', 'utf8')]);

const bytes = zip(entries);
const filename = `${kit.id}_${kit.name}_character-kit.zip`;
await writeFile(path.join(output, filename), bytes);
await writeFile(path.join(output, filename + '.sha256'), `${digest(bytes)}  ${filename}\n`);
await writeFile(path.join(output, 'PACKAGES.json'), JSON.stringify({
  revision, generatedAt, packages: [{ character: kit.name, filename, files: entries.length, bytes: bytes.length, sha256: digest(bytes) }],
}, null, 2) + '\n');
console.log(`${kit.name}: ${filename} (${(bytes.length / 1024 / 1024).toFixed(1)} MiB, ${entries.length} files)`);
console.log(`完成：${output}\n先開 ZIP 內 00_從這裡開始.md`);
