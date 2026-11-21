import {describe,it,expect} from 'vitest';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const sources=JSON.parse(readFileSync('art/references/bosses/cai-yingwen/sources.json','utf8')) as {
  characterId:string;name:string;runtimeLoad:boolean;files:{path:string;bytes:number;sha256:string;originalAttachment:string}[];
};
describe('C006 character kit packaging sources',()=>{
 it('archives the five user-provided La Tai Mei sheets with exact original bytes',()=>{
  expect(sources.characterId).toBe('C006');expect(sources.name).toBe('辣台妹');expect(sources.runtimeLoad).toBe(false);
  expect(sources.files).toHaveLength(5);
  expect(sources.files.map(f=>f.path)).toEqual([
   'art/references/bosses/cai-yingwen/skill-sheet-01-calm-command.jpg',
   'art/references/bosses/cai-yingwen/skill-sheet-02-entrance.jpg',
   'art/references/bosses/cai-yingwen/skill-sheet-03-reform.jpg',
   'art/references/bosses/cai-yingwen/skill-sheet-04-boba.jpg',
   'art/references/bosses/cai-yingwen/three-pose-halfbody.jpg',
  ]);
  for(const file of sources.files){
   const bytes=readFileSync(file.path);
   expect(bytes.length).toBe(file.bytes);
   expect(createHash('sha256').update(bytes).digest('hex')).toBe(file.sha256);
   expect(file.originalAttachment).toMatch(/^[0-9a-f-]{36}\.jpg$/);
  }
  expect(existsSync('art/working/bosses/cai-yingwen/KIT.md')).toBe(true);
  expect(existsSync('art/README.md')).toBe(true);
 });
 it('builds a focused ZIP that contains sources, remakes and runtime PNGs',()=>{
  const result=spawnSync('node',['scripts/package-character-kit.mjs','--character=cai'],{encoding:'utf8'});
  expect(result.status,result.stderr||result.stdout).toBe(0);
  expect(result.stdout).toContain('C006_辣台妹_character-kit.zip');
  const zip=readFileSync('downloads/character-kits/C006_辣台妹_character-kit.zip');
  const names=zipNames(zip);
  expect(names).toContain('C006_辣台妹_character-kit/00_從這裡開始.md');
  expect(names).toContain('C006_辣台妹_character-kit/1_你提供的原圖/skill-sheet-01-calm-command.jpg');
  expect(names).toContain('C006_辣台妹_character-kit/1_你提供的原圖/three-pose-halfbody.jpg');
  expect(names).toContain('C006_辣台妹_character-kit/2_遊戲實際載入的圖/pointing-v1.png');
  expect(names).toContain('C006_辣台妹_character-kit/3_重製紀錄/KIT.md');
  expect(names).toContain('C006_辣台妹_character-kit/4_規格/C006-cai-yingwen.md');
  expect(names).toContain('C006_辣台妹_character-kit/5_實機畫面/battle-390.png');
  expect(names.some(n=>n.includes('wen-shijian')||n.includes('143c8f13'))).toBe(false);
 });
});
function zipNames(buf:Buffer){
 const names:string[]=[]; let offset=0;
 while(offset+30<=buf.length){
  if(buf.readUInt32LE(offset)!==0x04034b50) break;
  const nameLen=buf.readUInt16LE(offset+26), extraLen=buf.readUInt16LE(offset+28), compressed=buf.readUInt32LE(offset+18);
  names.push(buf.subarray(offset+30,offset+30+nameLen).toString('utf8'));
  offset+=30+nameLen+extraLen+compressed;
 }
 return names;
}
