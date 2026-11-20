import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = name => process.argv.find(a => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=');
const id = arg('id');
const slug = arg('slug');
const name = arg('name');
const stage = arg('stage');
if (!id || !slug || !name || !stage) {
  throw Error('用法：npm run scaffold:character-kit -- --id=C00X --slug=folder-name --name=顯示名 --stage=code\n未獲使用者授權不要開新角色夾。');
}
if (!/^C\d{3}$/.test(id)) throw Error('id 必須是 C00X');
if (!/^[a-z][a-z0-9-]+$/.test(slug)) throw Error('slug 必須小寫英數與連字號');
if (!/^[a-z][a-z0-9-]*$/.test(stage)) throw Error('stage 必須小寫英數與連字號');

const registryPath = path.join(root, 'art/registry.json');
const registry = JSON.parse(await readFile(registryPath, 'utf8'));
const clash = registry.characters.find(c => c.id === id || c.slug === slug || c.stage === stage);
if (clash) throw Error(`已有角色 ${clash.id} ${clash.name}；禁止覆寫。C005 僅命名，未授權不得開夾。`);

const reserved = ['xu-qiaoxin', 'chiang-wanan', 'shen-boyang', 'wen-shijian', 'cai-yingwen'];
if (reserved.includes(slug)) throw Error('不可占用既有 slug');

async function exists(relative) {
  try { await stat(path.join(root, relative)); return true; }
  catch (error) { if (error.code === 'ENOENT') return false; throw error; }
}
const targets = [
  `art/references/bosses/${slug}`,
  `art/working/bosses/${slug}`,
  `public/draft/${slug}`,
  `docs/acceptance/${slug}`,
];
for (const dir of targets) {
  if (await exists(dir)) throw Error(`已存在 ${dir}，停止以免覆寫`);
}

const templateDir = path.join(root, 'art-production/templates/character-kit');
const fill = text => text.replaceAll('<ID>', id).replaceAll('<顯示名>', name).replaceAll('<slug>', slug).replaceAll('<stage>', stage);
const kit = fill(await readFile(path.join(templateDir, 'KIT.md'), 'utf8'));
const refReadme = fill(await readFile(path.join(templateDir, 'references-README.md'), 'utf8'));
const sources = fill(await readFile(path.join(templateDir, 'sources.json'), 'utf8'));
const draftReadme = fill(await readFile(path.join(templateDir, 'draft-README.md'), 'utf8'));

for (const dir of targets) await mkdir(path.join(root, dir), { recursive: true });
await writeFile(path.join(root, `art/working/bosses/${slug}/KIT.md`), kit);
await writeFile(path.join(root, `art/references/bosses/${slug}/README.md`), refReadme);
await writeFile(path.join(root, `art/references/bosses/${slug}/sources.json`), sources);
await writeFile(path.join(root, `public/draft/${slug}/README.md`), draftReadme);

registry.characters.push({
  id, name, slug, stage,
  kit: `art/working/bosses/${slug}/KIT.md`,
  status: 'scaffolded',
  notes: '空殼已建立；尚未授權生成或接入遊戲。',
});
await writeFile(registryPath, JSON.stringify(registry, null, 2) + '\n');
console.log(`已建立 ${id} ${name} 四層空殼。下一步：把使用者原圖放入 art/references/bosses/${slug}/，更新 KIT.md 與 sources.json。不要搬其他角色的檔。`);
