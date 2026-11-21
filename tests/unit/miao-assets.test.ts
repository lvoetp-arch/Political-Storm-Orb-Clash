import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {MIAO_ART} from '../../src/content/miaoArt';
import {GAME_IMAGES} from '../../src/content/gameImages';
import {PLAYER_ROSTER} from '../../src/content/playerRoster';
const bundle=JSON.parse(readFileSync('art/working/bosses/miao-yaya/bundle.json','utf8')) as {name:string;characterId:string;assets:{id:string;path:string;sha256:string;bytes:number;dimensions:[number,number]}[]};
const sha=(path:string)=>createHash('sha256').update(readFileSync(path)).digest('hex');
describe('C007 preview kit',()=>{
 it('keeps draft bytes attached to the bundle and runtime on webp',()=>{
  expect(bundle.characterId).toBe('C007');expect(bundle.name).toBe('喵雅雅');
  for(const asset of bundle.assets){
    const buf=readFileSync(asset.path);
    expect(buf.length).toBe(asset.bytes);
    expect(sha(asset.path)).toBe(asset.sha256);
  }
  expect(MIAO_ART.inquiry).toBe(GAME_IMAGES.miao.inquiry);
  expect(GAME_IMAGES.miao.inquiry).toBe('/assets/game/miao/inquiry.webp');
  expect(JSON.stringify(MIAO_ART)).not.toMatch(/draft|art\/references/);
  const allies=PLAYER_ROSTER.filter(row=>row.character==='miao');
  expect(allies.map(row=>row.variant)).toEqual(['質詢西裝','深夜直播']);
  expect(allies.every(row=>row.name==='喵雅雅')).toBe(true);
 });
});
