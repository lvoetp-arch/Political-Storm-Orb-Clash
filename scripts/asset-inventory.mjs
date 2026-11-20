import {readdir,readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
export const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export const hash=b=>createHash('sha256').update(b).digest('hex');
export async function walk(root,dir){
 try{const items=await readdir(path.join(root,dir),{withFileTypes:true});return (await Promise.all(items.sort((a,b)=>a.name.localeCompare(b.name,'en')).filter(e=>!e.isSymbolicLink()).map(e=>e.isDirectory()?walk(root,`${dir}/${e.name}`):[`${dir}/${e.name}`]))).flat();}catch(e){if(e.code==='ENOENT')return [];throw e;}
}
export async function references(root){
 const refs=new Map();
 for(const f of await walk(root,'src')){
  if(!/\.(ts|css)$/.test(f))continue;
  const text=await readFile(path.join(root,f),'utf8');
  // Literal public URLs and relative imported image paths. Dynamic URLs are registered separately.
  for(const m of text.matchAll(/["'`](\/(?:draft|assets)\/[^"'`$]+?\.(?:png|svg|webp|jpg|jpeg|woff2)|(?:\.\.\/)+art\/[^"'`]+?\.(?:png|svg|webp|jpg|jpeg))["'`]/g)){
   const p=m[1].startsWith('/')?`public${m[1]}`:path.posix.normalize(path.posix.join(path.posix.dirname(f),m[1]));
   if(!refs.has(p))refs.set(p,[]);if(!refs.get(p).includes(f))refs.get(p).push(f);
  }
 }
 // Orb URLs are generated from a kind mapping; the versioned manifest is the source.
 const manifest=JSON.parse(await readFile(path.join(root,'public/assets/orbs/civic-v2/manifest.json'),'utf8'));
 for(const a of manifest.assets)for(const p of [a.path,a.png].filter(Boolean)){if(!refs.has(p))refs.set(p,[]);refs.get(p).push('src/orbs/civicDesign.ts');}
 return refs;
}
const owner=p=>p.includes('xu-qiaoxin')?'C001':p.includes('chiang-wanan')?'C002':p.includes('shen-boyang')?'C003':p.includes('wen-shijian')?'C004':p.includes('cai-yingwen')?'C006':'shared';
export async function build(root=ROOT){
 const refs=await references(root), files=[...new Set([...(await walk(root,'art')), ...(await walk(root,'public'))])].filter(p=>/\.(png|jpg|jpeg|webp|svg|woff2|mp3|wav|ogg)$/i.test(p));
 for(const p of refs.keys())if(!files.includes(p))throw Error(`Referenced asset missing: ${p}`);
 const procedural=['src/audio/music.ts','src/audio/bufferedLoop.ts','src/audio/heroMusic.ts','src/audio/appAudio.ts','src/audio/mix.ts','src/audio/battleAudio.ts','src/ui/skillEffects.ts','src/ui/citySkillEffects.ts','src/ui/shenPresentation.ts','src/ui/wenPresentation.ts','src/ui/caiPresentation.ts','src/ui/xuPresentation.ts','src/ui/portraitRig.ts','src/ui/keyedSprite.ts','src/orbs/civicDesign.ts'];
 const sourceFiles=await walk(root,'src');files.push(...procedural.filter(p=>sourceFiles.includes(p)));
 const assets=[];
 for(const p of files.sort()){
  const bytes=await readFile(path.join(root,p));const used=refs.get(p)??(procedural.includes(p)?['programmatic-runtime-source']:[]);
  const category=p.startsWith('src/audio/')?'audio-source':procedural.includes(p)?'compositor-or-effect-source':p.includes('/orbs/')?'orb':/scene|background|chamber|plaza|press-storm/.test(p)?'scene':/fx_|ocean/.test(p)?'effect':/\/ui\/|atlas|plaque/.test(p)?'ui':p.includes('/home/')?'home':/\.(mp3|wav|ogg)$/.test(p)?'audio':'character';
  const a={id:`asset-${hash(Buffer.from(p)).slice(0,16)}`,owner:owner(p),category,path:p,sha256:hash(bytes),bytes:bytes.length,usage:used,status:used.length?'runtime-preview':p.includes('/archives/')?'historical':p.includes('/approved/')?'approved-directory-unverified':'reference-or-candidate',releaseApproval:null,licenseStatus:'unverified',bakedText:'not-audited'};
  if(bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))a.dimensions=[bytes.readUInt32BE(16),bytes.readUInt32BE(20)];
  assets.push(a);
 }
 return {schemaVersion:1,policy:'Inventory is not release approval. Never infer latest image text from directory or filename.',assets};
}
export async function validate(root=ROOT){
 const catalog=JSON.parse(await readFile(path.join(root,'art-production/catalog/inventory.json'),'utf8'));
 if(!catalog.assets?.length)throw Error('Inventory must not be empty');
 const actual=await build(root), saved=new Map(catalog.assets.map(a=>[a.path,a]));
 if(saved.size!==catalog.assets.length)throw Error('Duplicate asset paths');
 if(new Set(catalog.assets.map(a=>a.id)).size!==catalog.assets.length)throw Error('Duplicate asset IDs');
 if(saved.size!==actual.assets.length)throw Error('Inventory file count drift; run npm run assets:index and review diff');
 for(const a of actual.assets){const s=saved.get(a.path);if(!s||s.sha256!==a.sha256||s.bytes!==a.bytes||JSON.stringify(s.usage)!==JSON.stringify(a.usage))throw Error(`Asset drift or missing registration: ${a.path}`);}
 return catalog;
}
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const catalog=await build();await mkdir(path.join(ROOT,'art-production/catalog'),{recursive:true});
 await writeFile(path.join(ROOT,'art-production/catalog/inventory.json'),JSON.stringify(catalog,null,2)+'\n');
 const rows=catalog.assets.map(a=>`<article data-search="${escape(`${a.path} ${a.owner} ${a.category} ${a.status}`)}"><h3>${escape(a.path)}</h3>${/\.(png|jpg|jpeg|webp|svg)$/.test(a.path)?`<img loading="lazy" src="../../${encodeURI(a.path)}" alt="${escape(a.path)}">`:''}<p>${escape(a.owner)} · ${escape(a.category)} · ${escape(a.status)} · ${a.dimensions?.join('×')??'尺寸未登錄'}</p><p>遊戲引用：${escape(a.usage.join(', ')||'未找到直接引用／可能為拆件來源')}</p><small>${escape(a.sha256)}</small></article>`).join('\n');
 // root-relative preview paths resolve when opening the HTML locally, no server required.
 await writeFile(path.join(ROOT,'art-production/catalog/gallery.html'),`<!doctype html><meta charset="utf-8"><title>素材總覽</title><style>body{font:16px system-ui;background:#f6f5f1;color:#243243;margin:24px}input{padding:12px;width:90%;position:sticky;top:8px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px}article{background:white;padding:12px;overflow-wrap:anywhere}img{width:100%;height:240px;object-fit:contain;background:#ddd}h3,small{font-size:12px}</style><h1>素材總覽：${catalog.assets.length} 檔</h1><p>圖片中的名字／台詞可能過時。runtime-preview 代表程式引用，不代表正式核准。現行畫面請看 handoff-current 實機截圖及 composition.json。</p><input placeholder="搜尋 C001 / scene / runtime-preview / 檔名" aria-label="搜尋素材"><main>${rows}</main><script>document.querySelector('input').oninput=e=>document.querySelectorAll('article').forEach(a=>a.hidden=!a.dataset.search.toLowerCase().includes(e.target.value.toLowerCase()));</script>`);
 console.log(`Indexed ${catalog.assets.length} assets, ${catalog.assets.filter(a=>a.usage.length).length} runtime assets (images and procedural sources)`);
}
