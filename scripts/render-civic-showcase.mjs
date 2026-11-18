import {CHARACTER_NAMES} from '../src/content/characterNames.ts';
import {chromium} from 'playwright';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {CIVIC_DESIGNS,CIVIC_KINDS,CIVIC_PALETTE_REVISION,civicSvg} from '../src/orbs/civicDesign.ts';
const dataUrl=async(path)=>`data:image/png;base64,${(await readFile(path)).toString('base64')}`;
const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
const publicRows=[
 {id:'xu',label:CHARACTER_NAMES.xu+'・議場版',source:'art/references/style/許小心-標準參考圖-修正版.png',board:[41,990,857,453],team:[38,785,850,145],heart:[22,942,72,53],boss:[300,652,73,73]},
 {id:'chiang-suit',label:CHARACTER_NAMES.chiang+'・西裝版',source:'art/references/bosses/chiang-wanan/臺北市政攻防戰.png',board:[40,973,855,478],team:[38,741,850,149],heart:[23,915,75,55],boss:[297,602,75,74]},
 {id:'chiang-crown',label:CHARACTER_NAMES.chiang+'・皇冠版',source:'art/references/bosses/chiang-wanan/紫晶王座與神秘幕僚之戰.png',board:[40,961,855,453],team:[38,737,850,153],heart:[24,909,72,53],boss:[274,612,75,75]},
 {id:'shen-suit',label:CHARACTER_NAMES.shen+'・西裝概念',source:'art/references/bosses/shen-boyang/資訊防衛戰：沈伯洋 Boss戰.png',board:[42,999,855,423],team:[45,789,842,145],heart:[24,950,72,50],boss:[318,683,75,75]},
 {id:'shen-casual',label:CHARACTER_NAMES.shen+'・休閒概念',source:'art/references/bosses/shen-boyang/沈伯洋：資訊攻防戰.png',board:[42,1034,855,401],team:[45,823,842,146],heart:[24,982,72,53],boss:[390,716,76,76]}
];
const svgList=CIVIC_KINDS.map(kind=>({kind,svg:civicSvg(kind),file:CIVIC_DESIGNS[kind].file}));
const receipt={palette_revision:CIVIC_PALETTE_REVISION,method:'Deterministic exact-asset compositing in Chromium Canvas; no image-model redraw',orb_geometry_sources:['src/orbs/civicDesign.ts'],character_scene_sources:[],replacements:'30 board tokens, 5 team element badges, player-care marker and boss element marker; old board pixels fully covered before drawing new assets',source_hashes:{},outputs:[]};
try {
 const page=await browser.newPage({viewport:{width:1500,height:1000}});
 await page.setContent('<html><body></body></html>');
 // Raster exports are made directly from each standalone SVG, not cut from a sheet.
 for(const entry of svgList){
  const png=await page.evaluate(async({svg})=>{const image=new Image();image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await image.decode();const c=document.createElement('canvas');c.width=c.height=512;c.getContext('2d').drawImage(image,0,0);return c.toDataURL('image/png').split(',')[1];},entry);
  await writeFile(`public/assets/orbs/civic-v2/${entry.file}.png`,Buffer.from(png,'base64'));
 }
 // Publish only the portrait panels and a clean rail sample. The full old rune atlas is archived.
 const atlas=await page.evaluate(async({source,svgs})=>{
  const image=new Image();image.src=source;await image.decode();const c=document.createElement('canvas');c.width=941;c.height=1671;const ctx=c.getContext('2d');
  const crops=[38,214,392,572,754];const images=await Promise.all(svgs.map(async svg=>{const i=new Image();i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await i.decode();return i;}));
  for(let i=0;i<5;i++){ctx.drawImage(image,crops[i],788,149,137,crops[i],788,149,137);ctx.fillStyle='#24162c';ctx.fillRect(crops[i],788,65,63);ctx.drawImage(images[i],crops[i]-3,784,70,70);}
  ctx.drawImage(image,25,1050,8,330,25,1050,8,330);
  return c.toDataURL('image/png').split(',')[1];
 },{source:await dataUrl('art/archives/legacy-runes/hall.png'),svgs:svgList.map(e=>e.svg)});
 await writeFile('public/assets/ui/team-and-rail-atlas-v2.png',Buffer.from(atlas,'base64'));
 receipt.ui_atlas={path:'public/assets/ui/team-and-rail-atlas-v2.png',sha256:createHash('sha256').update(Buffer.from(atlas,'base64')).digest('hex'),source:'art/archives/legacy-runes/hall.png',source_sha256:createHash('sha256').update(await readFile('art/archives/legacy-runes/hall.png')).digest('hex'),copied_regions:'five portrait panels at y788,137px high; corner symbols fully replaced; 8px rail at x25,y1050; all other pixels transparent'};
 for(const row of publicRows){
  const bytes=await readFile(row.source);receipt.source_hashes[row.source]=createHash('sha256').update(bytes).digest('hex');
  const output=await page.evaluate(async({row,source,svgs})=>{
    const image=new Image();image.src=source;await image.decode();
    const icons=await Promise.all(svgs.map(async svg=>{const i=new Image();i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await i.decode();return i;}));
    const c=document.createElement('canvas');c.width=image.naturalWidth;c.height=image.naturalHeight;const ctx=c.getContext('2d');ctx.drawImage(image,0,0);
    const [x,y,w,h]=row.board,cw=w/6,ch=h/5;
    // Rebuild the board interior; none of the prior token contours or patterns is reused.
    ctx.fillStyle='#171721';ctx.fillRect(x,y,w,h);
    const map=[[2,5,0,4,1,3],[1,2,3,0,5,4],[4,3,5,2,0,1],[0,4,1,5,3,2],[5,0,2,1,4,3]];
    for(let r=0;r<5;r++)for(let col=0;col<6;col++){
      ctx.fillStyle=(r+col)%2?'#111422':'#1c192b';ctx.fillRect(x+col*cw+2,y+r*ch+2,cw-4,ch-4);
      const size=Math.min(cw-10,ch-5)*1.11;
      ctx.drawImage(icons[map[r][col]],x+(col+.5)*cw-size/2,y+(r+.5)*ch-size/2,size,size);
    }
    const [tx,ty,tw]=row.team;const step=tw/5;
    for(let i=0;i<5;i++){
      ctx.fillStyle='#241b2d';ctx.fillRect(tx+i*step-2,ty-2,68,68);
      ctx.drawImage(icons[i],tx+i*step-8,ty-8,82,82);
    }
    for(const [rect,index] of [[row.heart,5],[row.boss,4]]){
      const [bx,by,bw,bh]=rect;ctx.fillStyle='#261a30';ctx.beginPath();ctx.roundRect(bx,by,bw,bh,10);ctx.fill();
      const size=Math.max(bw,bh)*1.15;ctx.drawImage(icons[index],bx+bw/2-size/2,by+bh/2-size/2,size,size);
    }
    return c.toDataURL('image/png').split(',')[1];
  },{row,source:await dataUrl(row.source),svgs:svgList.map(e=>e.svg)});
  const path=`public/showcase/${row.id}-civic-v2.png`;const bytesOut=Buffer.from(output,'base64');await writeFile(path,bytesOut);receipt.outputs.push({id:row.id,label:row.label,path,sha256:createHash('sha256').update(bytesOut).digest('hex'),layout:row});
 }
 const manifest=JSON.parse(await readFile('public/assets/orbs/civic-v2/manifest.json','utf8'));
 for(const a of manifest.assets){const p=`public/assets/orbs/civic-v2/${CIVIC_DESIGNS[a.kind].file}.png`;a.png=p;a.png_sha256=createHash('sha256').update(await readFile(p)).digest('hex');}
 await writeFile('public/assets/orbs/civic-v2/manifest.json',JSON.stringify(manifest,null,2)+'\n');
 await mkdir('art/reviews',{recursive:true});await writeFile('art/reviews/civic-v2-compositing.json',JSON.stringify(receipt,null,2)+'\n');
} finally {await browser.close();}
const links=publicRows.map(row=>`<figure><a href="${row.id}-civic-v2.png"><img src="${row.id}-civic-v2.png" alt="${row.label}，使用公民徽記"></a><figcaption>${row.label} · 概念展示，非實機畫面</figcaption></figure>`).join('');
await writeFile('public/showcase/index.html',`<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>公民徽記｜遊戲展示</title><style>body{margin:24px;background:#15121f;color:#f7ecd6;font:16px sans-serif}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px}figure{margin:0}img{width:100%;height:auto}figcaption{padding:12px 0}a{color:#f8df98}</style><h1>公民行動徽記 v2・琉光琺瑯</h1><p>六種圖形由獨立 SVG 製作，展示圖使用相同素材合成。人物／場景與圖中文字沿用歷史參考，珠盤是新版視覺示意；現行人物暱稱請以遊戲為準。</p><p><a href="../">進入實際遊戲</a> · <a href="../assets/orbs/civic-v2/review.html">六款素材與灰階檢視</a></p><main>${links}</main></html>`);
console.log('Exported 6 PNGs, sanitized UI atlas and 5 public concept images from exact new vectors.');
