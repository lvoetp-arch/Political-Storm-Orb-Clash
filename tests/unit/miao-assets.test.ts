import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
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
 it('puts a cut-out portrait over a real chamber, not a flat purple field',async()=>{
  const portrait=await sharp('public/assets/game/miao/inquiry.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const portraitWidth=portrait.info.width??1, portraitHeight=portrait.info.height??1;
  const corner=portrait.data[3];
  const center=portrait.data[((portraitHeight*0.35|0)*portraitWidth+(portraitWidth*0.55|0))*4+3];
  expect(corner).toBe(0);
  expect(center).toBeGreaterThan(200);
  const chamber=await sharp('public/assets/game/miao/chamber.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const chamberWidth=chamber.info.width??1, chamberHeight=chamber.info.height??1;
  const mid=(chamberHeight*0.25|0)*chamberWidth*4+(chamberWidth*0.5|0)*4;
  const red=chamber.data[mid]??0, green=chamber.data[mid+1]??0, blue=chamber.data[mid+2]??0;
  const spread=Math.max(red,green,blue)-Math.min(red,green,blue);
  expect(spread).toBeGreaterThan(30);
  const actions=await sharp('public/assets/game/miao/actions.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});
  expect(actions.data[3]).toBe(0);
  expect(actions.data[((80)* (actions.info.width??1)+140)*4+3]).toBeGreaterThan(200);
  const props=await sharp('public/assets/game/miao/props.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});
  expect(props.data[3]).toBe(0);
  const room=await sharp('public/assets/game/miao/stream-room.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const roomWidth=room.info.width??1, roomHeight=room.info.height??1;
  const sky=(roomHeight*0.35|0)*roomWidth*4+(roomWidth*0.55|0)*4;
  expect((room.data[sky+2]??0)).toBeGreaterThan(40);
 });
});
