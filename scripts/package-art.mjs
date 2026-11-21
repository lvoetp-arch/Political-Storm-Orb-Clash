import { readdir, readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { deflateRawSync } from 'node:zlib';
import { spawnSync } from 'node:child_process';

// Built-ins only: works on Windows with Node, without npm ci, Python or zip tools.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'downloads/art-handoff');
const digest = data => createHash('sha256').update(data).digest('hex');
const git = args => {
  const result = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  if (result.status !== 0) throw Error(`git ${args.join(' ')} failed: ${result.stderr}`);
  return result.stdout.trim();
};
const revision = git(['rev-parse', 'HEAD']);
const dirty = git(['status', '--porcelain']) !== '';
const generatedAt = new Date().toISOString();
const {validate}=await import('./asset-inventory.mjs');
const inventory=await validate();
const people = [
  { id: 'C001', slug: 'xu-qiaoxin', name: '小心心', code: 'xu',
    forms: '議場風暴（單階段）',
    quotes: ['不服就幹！', '衛生紙護住！', '緊咬不放！', '問題都好爛？', '空戰突襲！'],
    skills: ['追擊指控', '空戰突襲（強化普攻）', '衛生紙神盾', '蜜獾突擊', '走音直笛'],
    friendly: '議場風暴：最多 4 顆其他攻擊珠轉宣傳珠，保留回復與障礙；CD 4（試玩值）。',
    notes: '維持來源的挑眉、嘴角、臉部痣與原始手勢，不套通用動漫臉。照片牌／傳照風暴意象使用空白底片，不使用無來源人物照片或紅圈。舊圖「請別再傳這張照片！我才沒有…」已廢止；衣服／名牌的徐巧芯、許小心、徐小心都不是現行玩家名稱。idle／attack／forceful 三張表情母圖與全身原圖分開使用，不能把低畫質動作拆件放大當精修。',
    extra: ['art/references/style', 'public/draft/scenes', 'public/draft/xu-qiaoxin/actions-v1.png', 'public/draft/xu-qiaoxin/props-v1.png', 'src/content/xuArt.ts', 'src/ui/xuPresentation.ts', 'src/ui/portraitRig.ts', 'src/ui/skillEffects.ts'],
    screenshots: ['xu-integrated-forceful.png','xu-integrated-attack.png','xu-polish-recorder.png','xu-polish-shock.png','xu-ending-defeat.png'],
  },
  { id: 'C002', slug: 'chiang-wanan', name: '小灣灣', code: 'chiang',
    forms: '第一階段：市政西裝 → 第二階段：王冠主場；同一場戰鬥。兩造型亦可獨立選作隊友。',
    quotes: ['臺北隊！全力以赴！', '問 A 答 B？這是整體考量！你們要有更高的視野！'],
    skills: ['市長發言', '生生有鮮乳', '問 A 答 B', '萬安警報・蓄力', '萬安警報・全城戒備'],
    friendly: '市政西裝＝市政防線：下次敵方行動結束前減傷 30%，CD 5。王冠主場＝王冠整備：清除縮時／英文遮蔽，最多 3 障礙轉監督珠，CD 4（均為試玩值）。',
    notes: '保留神態與兩套服裝差異；西裝市政發布、皇冠王座／茶杯／神秘幕僚，都是本角色敘事，不能套給小洋洋。皇冠經典「問 A 答 B」台詞不可刪。神秘幕僚需保留，屬虛構戲仿，不能暗示未證實的真實人物秘密操控。標示 has_watermark 的素材表僅供歷史參考，不能直接當無浮水印成品。舊圖的蔣萬安、講灣灣、講彎彎均非現行玩家名。',
    extra: ['src/ui/citySkillEffects.ts', 'src/ui/cityAdvisor.ts'],
    screenshots: ['chiang-suit-preview.png','chiang-transition-preview.png','chiang-crown-classic-dialogue.png','chiang-victory-preview.png','chiang-advisor'],
  },
  { id: 'C003', slug: 'shen-boyang', name: '小洋洋', code: 'shen',
    forms: '第一階段：立院西裝／學霸質詢 → 第二階段：群眾便服／洋流廣場；同一場戰鬥。兩造型亦可獨立選作隊友。',
    quotes: ['這不是單一事件！而是系統性的認知作戰威脅！'],
    skills: ['學霸論述', '問 A 答 A+', '博士學霸・英文通', '台北大洋流', '阿宅迷因補課・嘟嘟嘟'],
    friendly: '立院西裝＝論述整理：最多 4 顆其他攻擊珠轉論述珠，CD 4。群眾便服＝群眾應援：回復共享 HP 上限 20%，滿血不消耗，CD 5（均為試玩值）。',
    notes: '第一階段是專業問政形象，保留原型的捲髮、眼鏡、五官與神韻，不另畫成泛用帥哥。現行來源是 legislature-professional-closeup-v2.png；speaker-v1 是舊候選。第二階段便服＋現有群眾擁戴背景；台北大洋流要有群眾接力、波浪到海嘯的辨識度，不能只一片藍色海流。禁止挪用小灣灣神秘幕僚。選隊卡縮放只改獨立取樣，不連動關卡人物或覆寫原圖；避免只剩脖子或拉成遠景。舊圖沈伯洋、沉波羊不是現行玩家名。',
    extra: ['src/ui/shenPresentation.ts'],
    screenshots: ['shen','shen-two-phase-local','shen-professional-v2','selection-card-scale','names-ocean-v2/ocean-sequence.png'],
  },
  {id:'C004',slug:'wen-shijian',name:'問世間',code:'wen',forms:'議場・承諾攻防（單階段）；直接可選隊友',
    quotes:['敢問，也敢認帳。','行李箱準備好了，這盤珠子打包帶走！','喔，這個問到我的死穴。','Over My Dead Body!!'],
    skills:['議場直球','願賭服輸','禮到，問題也到','行李箱・打包走人','Over My Dead Body!!（蓄勢→強攻）'],
    friendly:'承諾直球：最多4顆其他攻擊珠轉法務珠；保留回復與障礙，CD4，法務專長+25%（試玩值）。',
    notes:'以本輪文字需求優先於參考圖內效果。禮盒是虛構遊戲占位，非已查核歷史道具。引述候選仍待複核。人物／道具／背景／特效獨立，手臂仍在各人物姿勢內，不假稱PSD或骨架拆件。512格圖集座標與SHA256見bundle.json。',
    extra:['art/working/bosses/wen-shijian','docs/bosses/C004-wen-shijian.md','src/content/wenArt.ts','src/ui/wenPresentation.ts'],screenshots:['wen-shijian']},
  {id:'C006',slug:'cai-yingwen',name:'辣台妹',code:'cai',forms:'隊長指揮廳（單階段）；直接可選隊友',
    quotes:['冷靜布局，團結向前。','我們很好，別亂造謠。','先吃碗粉圓冰，再把節奏找回來。','山會告訴我們答案。','台灣隊，出發！'],
    skills:['冷靜論述','爬山大絕梗','貓奴召喚','社群海巡・吃粉圓冰','台灣隊長・四重戰略（蓄勢→強攻）'],
    friendly:'隊長應援：最多4顆其他攻擊珠轉動員珠；保留回復與障礙，CD4，木屬專長+25%（試玩值）。',
    notes:'以本輪文字需求優先於參考圖內效果。粉圓冰與貓奴是虛構遊戲機制。不使用現實國旗或政黨徽記。人物／道具／背景／特效獨立，手臂仍在各人物姿勢內，不假稱PSD或骨架拆件。512格圖集座標與SHA256見bundle.json。C005仍保留給魯彥彥。',
    extra:['art/working/bosses/cai-yingwen','art/references/bosses/cai-yingwen','docs/bosses/C006-cai-yingwen.md','src/content/caiArt.ts','src/ui/caiPresentation.ts'],screenshots:['cai-yingwen']},
];
const requested=process.argv.find(a=>a.startsWith('--character='))?.split('=')[1];
if(requested&&!people.some(p=>p.code===requested))throw Error('Unknown character '+requested);
const common = [
  'AGENTS.md', 'docs/art-handoff.md', 'scripts/package-art.mjs', 'docs/north-star.md', 'docs/art-bible.md', 'docs/asset-pipeline.md',
  'docs/G0-03-A0-Art-Governance-and-Unfreeze-Gate-v1.0.md', 'docs/G0-03-Fictional-Names-v1.0.md',
  'docs/bosses/G0-03-Boss-Art-Production-Spec-v1.2.md', 'docs/character-system.md',
  'docs/gameplay-spec.md', 'docs/development-roadmap.md', 'docs/decisions',
  'art-production/00_style_master', 'art-production/01_prompt_library', 'art-production/07_asset_registry',
  'art/reviews/approvals.csv', 'art/reviews/rejection-log.md',
  'src/content/characterNames.ts', 'src/content/encounters.ts', 'src/content/playerRoster.ts',
  'src/content/playerAbilities.ts', 'src/content/enemySkills.ts', 'src/core/battle/enemySelection.ts', 'src/core/battle/forecast.ts', 'src/core/battle/round.ts', 'src/ui/battlePresentation.ts',
  'src/ui/battleEnding.ts', 'src/ui/playerPortrait.ts', 'src/ui/keyedSprite.ts',
  'src/ui/boardView.ts', 'src/audio', 'src/orbs', 'public/assets/orbs',
];
async function walk(relative, required = false) {
  let info;
  try { info = await stat(path.join(root, relative)); }
  catch (error) { if (error.code !== 'ENOENT' || required) throw error; return []; }
  if (info.isFile()) return [relative];
  if (!info.isDirectory()) return [];
  const entries = await readdir(path.join(root, relative), { withFileTypes: true });
  const lists = await Promise.all(entries.filter(e => !e.isSymbolicLink()).sort((a,b) => a.name.localeCompare(b.name, 'en')).map(e => walk(`${relative}/${e.name}`)));
  return lists.flat();
}
function classification(file) {
  if (file.includes('has_watermark')) return '歷史參考／有浮水印，不作成品';
  if (file.includes('/approved/')) return 'approved 目錄表情母圖；不等於 released';
  if (file.startsWith('public/draft/')) return file.endsWith('legislature-speaker-v1.png') ? '已被 v2 取代的舊候選' : '遊戲預覽素材；正式發行狀態另核';
  if (file.includes('/concepts/')) return '候選／概念，非獨立核准證明';
  if (/\/(green-key|suit|crown|casual)\//.test(file) || file.includes('3x/')) return '早期拆件／動作／表情／特效；品質及去背逐張檢查，3x 不等於新增細節';
  if (file.includes('/references/')) return '參考圖／來源；圖中文字不作現行設定';
  if (file.includes('/acceptance/')) return '歷史驗收截圖／證據，非可拆層母版';
  if (file.startsWith('src/')) return '現行程式快照／台詞與程式特效依據，不修改';
  if (file.includes('/working/')) return '工作素材／可能含已取代版本，對照現行素材';
  return '規格／製作與審核紀錄；以北極星及最新決策優先';
}
// Classic ZIP writer: UTF-8 filenames, deflate, CRC32. No executable or external tools.
const crcTable = Array.from({length:256}, (_, n) => { for(let k=0;k<8;k++) n = (n&1) ? 0xedb88320^(n>>>1) : n>>>1; return n>>>0; });
function crc32(data) { let c=0xffffffff; for(const byte of data) c=crcTable[(c^byte)&255]^(c>>>8); return (c^0xffffffff)>>>0; }
function zip(entries) {
  const local=[], central=[]; let offset=0;
  for(const [name, data] of entries) {
    if(name.startsWith('/') || name.split('/').includes('..') || name.includes('\\')) throw Error(`Unsafe ZIP name: ${name}`);
    const filename=Buffer.from(name,'utf8'), compressed=deflateRawSync(data,{level:6}), crc=crc32(data);
    const h=Buffer.alloc(30); h.writeUInt32LE(0x04034b50,0); h.writeUInt16LE(20,4); h.writeUInt16LE(0x800,6); h.writeUInt16LE(8,8); h.writeUInt16LE(0x21,12); h.writeUInt32LE(crc,14); h.writeUInt32LE(compressed.length,18); h.writeUInt32LE(data.length,22); h.writeUInt16LE(filename.length,26);
    local.push(h,filename,compressed);
    const c=Buffer.alloc(46); c.writeUInt32LE(0x02014b50,0); c.writeUInt16LE(20,4); c.writeUInt16LE(20,6); c.writeUInt16LE(0x800,8); c.writeUInt16LE(8,10); c.writeUInt16LE(0x21,14); c.writeUInt32LE(crc,16); c.writeUInt32LE(compressed.length,20); c.writeUInt32LE(data.length,24); c.writeUInt16LE(filename.length,28); c.writeUInt32LE(offset,42);
    central.push(c,filename); offset+=h.length+filename.length+compressed.length;
  }
  const center=Buffer.concat(central), end=Buffer.alloc(22); end.writeUInt32LE(0x06054b50,0); end.writeUInt16LE(entries.length,8); end.writeUInt16LE(entries.length,10); end.writeUInt32LE(center.length,12); end.writeUInt32LE(offset,16);
  return Buffer.concat([...local,center,end]);
}
await mkdir(output,{recursive:true});
const summary=[];
for(const person of people.filter(p=>!requested||p.code===requested)) {
  const required = [`public/draft/${person.slug}`, `art/working/bosses/${person.slug}`, `art/references/bosses/${person.slug}`];
  const choices=[...common, 'art-production/catalog', 'art-production/templates', 'docs/asset-management.md', 'docs/acceptance/handoff-current', ...inventory.assets.filter(a=>a.usage.length&&(a.owner===person.id||a.owner==='shared')).map(a=>a.path), ...required, `art/approved/bosses/${person.slug}`, `art/concepts/bosses/${person.slug}`, ...person.extra,
    ...person.screenshots.map(f=>`docs/acceptance/${f}`),
    ...(await readdir(path.join(root,'art/reviews'))).filter(n=>n.startsWith(person.id)||n.startsWith(`${person.code}-`)).map(n=>`art/reviews/${n}`)];
  for(const item of required) await walk(item,true);
  const files=[...new Set((await Promise.all(choices.map(p=>walk(p)))).flat())].filter(p=>p!=='art-production/catalog/gallery.html');
  // Prioritize current previews and expression masters when identical bytes exist elsewhere.
  files.sort((a,b)=>Number(b.startsWith('public/draft/'))-Number(a.startsWith('public/draft/')) || a.localeCompare(b,'en'));
  const entries=[], assets=[], byHash=new Map();
  const prefix=`${person.id}_art/`;
  for(const file of files) {
    const bytes=await readFile(path.join(root,file)), hash=digest(bytes);
    if(byHash.has(hash)) { byHash.get(hash).sources.push({path:file,status:classification(file)}); continue; }
    const packagedPath=`files/${file}`;
    const record={packagedPath,sha256:hash,bytes:bytes.length,sources:[{path:file,status:classification(file)}]};
    if(bytes.length>=24 && bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) record.dimensions=[bytes.readUInt32BE(16),bytes.readUInt32BE(20)];
    entries.push([prefix+packagedPath,bytes]); assets.push(record); byHash.set(hash,record);
  }
  const add=(name,text)=>entries.push([prefix+name,Buffer.from(text,'utf8')]);
  add('CURRENT_FIRST.md',`# 現行畫面先看這裡\n\n先看 ${person.code==='cai'?'files/docs/acceptance/cai-yingwen':person.code==='wen'?'files/docs/acceptance/wen-shijian':'files/docs/acceptance/handoff-current'} 的實機截圖，再看 files/art-production/catalog/composition.json。原圖可能有舊姓名，遊戲另有裁切／覆字／虛構徽章；原圖不是完整最新版。完整規範見 files/docs/asset-management.md。\n`);
  const links=assets.filter(a=>a.sources.some(s=>s.path.startsWith(`public/draft/${person.slug}`)||s.path.startsWith(`art/approved/bosses/${person.slug}`))).map(a=>`- [${path.basename(a.packagedPath)}](<${a.packagedPath}>) — ${a.sources[0].status}`).join('\n');
  add('00_START_HERE.md',`# ${person.id} ${person.name}｜美術交接包\n\n來源 commit：${revision}\n打包時間：${generatedAt}；工作樹有未提交變更：${dirty}\n\n這是專案素材與製作脈絡的交接快照，包含各檔生成／版本來源，不代表全部素材已獲正式發行核准。\n\n0. 先讀 [現行畫面與合成方式](CURRENT_FIRST.md)。\n1. 先讀 [給新 session 的指令](01_NEW_SESSION.md)。\n2. 再讀 [人物、造型、技能與台詞](02_CHARACTER.md) 與 [缺口／版本](03_GAPS_AND_VERSIONS.md)。\n3. [完整圖檔索引](ASSET_INDEX.md) 有每張圖的用途、像素、原路徑、SHA256；同位元組檔案只保存一份，所有原路徑列在 manifest.json。\n4. 共用規格在 files/docs/north-star.md、art-bible.md；Prompt 在 files/art-production/01_prompt_library；問世間本輪實際指令在 files/art/working/bosses/wen-shijian/prompts-v1.json；辣台妹本輪實際指令在 files/art/working/bosses/cai-yingwen/prompts-v1.json。\n\n## 當前預覽／表情入口\n\n${links}\n\n目前圖片各有來源與狀態，public/draft 不代表定稿；approved 資料夾也不等於 released。完整遊戲概念圖不是 PSD／分層母版，請勿直接切整張假 UI 當正式素材。\n`);
  add('01_NEW_SESSION.md',`# 複製下文給新美術 session\n\n你在協助《政壇風暴：轉珠攻防戰》的 ${person.id}「${person.name}」美術初稿。本 ZIP 是具體素材與規格，不要只憑聊天記憶猜設定。先開 00_START_HERE.md、02_CHARACTER.md、03_GAPS_AND_VERSIONS.md、ASSET_INDEX.md，再查看列出的當前圖檔；讀 files/docs/north-star.md 與 art-bible.md，遇舊文件矛盾以最新北極星和本包明示更正為準。\n\n- 只處理本角色，未獲指示不要批次重畫所有造型、修改遊戲程式或發布。\n- 美術採 B2-R：精緻日系圓潤搞笑漫畫，輪廓乾淨、五官神韻準確、材質細緻、華麗而分層清楚。不要黑金沉重或通用動漫換臉；既有主圖是臉與造型依據，不擅改人物韻味。\n- 玩家可見名稱只能「${person.name}」；原檔名與舊圖文字僅供內部追溯。台詞依 02_CHARACTER.md；沒有來源的政治指控不要當事實，遊戲創作台詞不冒充本人原話。\n- 角色、背景、表情、道具、VFX、UI、字樣要獨立；主立繪不烘焙姓名／血條／珠盤／按鈕。需要中文文字時先提供可核對的獨立文字稿。\n- 既有低畫質拆件及浮水印素材只作參考；3x 放大不等於新細節。不要冒稱有 PSD、全套高畫質動作或任意角度圖。不要用 AI 大圖的舊符石或《神魔之塔》符石輪廓作重繪底稿；現行六珠見原創 civicDesign 及 public/assets/orbs。\n- 現有技能清單不是數量上限；可擴充技能庫已接入困難模式的 seeded 選招試玩，簡單／一般仍固定；每場技能子集抽取尚未實作。不要自行把初版縮成固定 1＋3。\n- 先簡短回報你看到的當前主圖、兩階段（若有）、缺口與你建議先做的一個初稿；等使用者指定本輪範圍再生成。每輪最多 3 張，同角色連續兩輪不合格停止盲抽，額外付費 API 預算 0。\n- 新稿另存 candidate 版本，保留完整 prompt、參考來源、改動範圍與製作紀錄；不能自行標成 approved/released。\n\n本角色重點：${person.notes}\n`);
  add('02_CHARACTER.md',`# ${person.name}｜造型、台詞與演出\n\n${person.forms}\n\n## 當前戰鬥氣泡文字（遊戲創作台詞，非本人發言認證）\n\n${person.quotes.map(q=>`- 「${q}」`).join('\n')}\n\n來源：src/ui/battlePresentation.ts 的 stage／phase 分支。以該檔完整上下文核對，不從舊概念圖 OCR 還原台詞。\n\n## 既有敵方招式清單\n\n${person.skills.map(q=>`- ${q}`).join('\n')}\n\n實際名稱／數值／觸發見 src/core/battle/round.ts；畫面與背景／特效有程式呈現，並非每招都有完整獨立 PNG 動畫。小心心早期參考圖的「傳照風暴」是歷史參考意象，不代表目前 ACTION_NAMES 的招式。\n\n## 我方造型與技能\n\n${person.friendly}\n\n五種攻擊珠皆能造成傷害、專長提供加成；三人共用 HP，不做屬性相剋。此處試玩數值不是最終平衡。詳 files/src/content/playerRoster.ts、playerAbilities.ts。\n\n## 人物不可混用重點\n\n${person.notes}\n\n勝敗文案以 files/src/ui/battleEnding.ts 為準；不得用「敵方勝利」誤寫成玩家勝利。來源 ID 及公開影像狀態見各來源與 review JSON，缺少的證據不要補造。\n`);
  add('03_GAPS_AND_VERSIONS.md',`# 缺口與版本優先序\n\n- 收錄的是倉庫實際存在的素材；全身／動作／表情常見於 working 拆件，但不保證有每造型高解析獨立全身母版。像素請看索引；透明 PNG 不保證去背品質，棋盤格原圖可能已烘焙。\n- 沒有確認可編輯 PSD／AI 分層母版、完整三視圖、每招逐幀動畫或每狀態高畫質差分，不宣稱這些已存在。\n- public/draft 是遊戲本地預覽來源；working／concepts 含歷史候選，不能只依目錄名判定新版。角色圖與背景常由程式裁切、合成、加名字與效果，獨立素材看起來不一定等同遊戲畫面。\n- approved 目錄與 review 是歷史審核證據，正式發行仍看 asset-manifest；本包不更動核准狀態。\n- 舊概念圖可能含真名、許小心／沉波羊／講彎彎等舊名、舊台詞、舊符石、紅圈照片或浮水印；一律不是現行玩家文字來源。小心心 style 中「修正版」仍可能寫許小心，現行必須改為小心心；最新台詞與空白底片方向保留。\n- 原文件少數歷史段落仍有 1＋3 或單階段舊描述；最新 north-star v1.8 的可擴充技能庫、兩位雙階段與三人隊規則優先。\n- 驗收截圖反映該次提交，可能含後來被替換的 UI／舊隊友，不能當成所有畫面目前都一樣。\n- 同檔雜湊去重，manifest 每項 sources 列出原始位置與各自分類；開 ASSET_INDEX 的連結找實體。原文件裡相對連結可能指向已去重別名或未收錄檔案，請由 ASSET_INDEX 依原路徑搜尋。\n- 這是內部美術交接包，既有來源與授權紀錄原樣保存；不是可公開販售／印成紀念貼的授權證明。\n`);
  add('ASSET_INDEX.md',`# ${person.name}｜檔案索引\n\n共 ${assets.length} 個獨立檔案；同內容原路徑已合併。PNG 像素來自檔頭，其他格式未偽填尺寸。\n\n${assets.map(a=>`## [${path.basename(a.packagedPath)}](<${a.packagedPath}>)\n\n${a.dimensions?a.dimensions.join(' × ')+' px；':''}${a.bytes} bytes；SHA256 \`${a.sha256}\`\n\n${a.sources.map(s=>`- \`${s.path}\` — ${s.status}`).join('\n')}`).join('\n\n')}\n`);
  add('dialogue-and-skills.json',JSON.stringify({...person,extra:undefined,screenshots:undefined,sourceRevision:revision,quotesAre:person.code==='cai'?'開場、粉圓冰與隊長為遊戲創作；貓奴與爬山短句為設定圖改編，精確原文／語境待複核':person.code==='wen'?'行李箱與開場為遊戲創作；死穴與必殺為使用者指定引述候選，精確原文／語境待複核':'遊戲創作台詞，不代表本人原話',runtimeSource:'files/src/ui/battlePresentation.ts',balanceStatus:'local-playtest',skillLibraryStatus:'hard-seeded-preview; easy-normal-scripted; no random encounter subsets'},null,2)+'\n');
  add('manifest.json',JSON.stringify({version:1,character:person.id,name:person.name,sourceRevision:revision,sourceHasUncommittedChanges:dirty,generatedAt,releaseApprovalGrantedByPackaging:false,assets},null,2)+'\n');
  const bytes=zip(entries), filename=`${person.id}_${person.name}_art-handoff.zip`;
  await writeFile(path.join(output,filename),bytes);
  await writeFile(path.join(output,filename+'.sha256'),`${digest(bytes)}  ${filename}\n`);
  summary.push({character:person.name,filename,files:entries.length,bytes:bytes.length,sha256:digest(bytes)});
  console.log(`${person.name}: ${filename} (${(bytes.length/1024/1024).toFixed(1)} MiB, ${entries.length} files)`);
}
await writeFile(path.join(output,'PACKAGES.json'),JSON.stringify({revision,generatedAt,packages:summary},null,2)+'\n');
console.log(`\n完成：${output}\n每包先開 00_START_HERE.md；給新 session 上傳對應 ZIP，貼入 01_NEW_SESSION.md。`);
