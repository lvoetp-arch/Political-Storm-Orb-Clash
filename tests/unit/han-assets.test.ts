import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
import {HAN_ART} from '../../src/content/hanArt';
import {GAME_IMAGES} from '../../src/content/gameImages';
import {PLAYER_ROSTER} from '../../src/content/playerRoster';
const bundle=JSON.parse(readFileSync('art/working/bosses/han-xiaoyu/bundle.json','utf8')) as {name:string;characterId:string;assets:{id:string;path:string;sha256:string;bytes:number;dimensions:[number,number]}[]};
const sha=(path:string)=>createHash('sha256').update(readFileSync(path)).digest('hex');
describe('C008 preview kit',()=>{
 it('keeps draft bytes attached to the bundle and runtime on webp',()=>{
  expect(bundle.characterId).toBe('C008');expect(bundle.name).toBe('韓小魚');
  for(const asset of bundle.assets){
    const buf=readFileSync(asset.path);
    expect(buf.length).toBe(asset.bytes);
    expect(sha(asset.path)).toBe(asset.sha256);
  }
  expect(HAN_ART.rally).toBe(GAME_IMAGES.han.rally);
  expect(GAME_IMAGES.han.rally).toBe('/assets/game/han/rally.webp');
  expect(JSON.stringify(HAN_ART)).not.toMatch(/draft|art\/references/);
  const allies=PLAYER_ROSTER.filter(row=>row.character==='han');
  expect(allies.map(row=>row.variant)).toEqual(['捲袖造勢','議事金句']);
  expect(allies.every(row=>row.name==='韓小魚')).toBe(true);
 });
 it('puts a cut-out portrait over a real plaza, not a flat field',async()=>{
  const portrait=await sharp('public/assets/game/han/rally.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const portraitWidth=portrait.info.width??1, portraitHeight=portrait.info.height??1;
  const corner=portrait.data[3];
  const center=portrait.data[((portraitHeight*0.42|0)*portraitWidth+(portraitWidth*0.5|0))*4+3];
  expect(corner).toBe(0);
  expect(center).toBeGreaterThan(200);
  const plaza=await sharp('public/assets/game/han/plaza.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const plazaWidth=plaza.info.width??1, plazaHeight=plaza.info.height??1;
  const mid=(plazaHeight*0.35|0)*plazaWidth*4+(plazaWidth*0.5|0)*4;
  const red=plaza.data[mid]??0, green=plaza.data[mid+1]??0, blue=plaza.data[mid+2]??0;
  const spread=Math.max(red,green,blue)-Math.min(red,green,blue);
  expect(spread).toBeGreaterThan(30);
  const actions=await sharp('public/assets/game/han/actions.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});
  expect(actions.data[3]).toBe(0);
  const chamber=await sharp('public/assets/game/han/chamber.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const chamberWidth=chamber.info.width??1, chamberHeight=chamber.info.height??1;
  const wood=(chamberHeight*0.55|0)*chamberWidth*4+(chamberWidth*0.5|0)*4;
  expect((chamber.data[wood]??0)).toBeGreaterThan((chamber.data[wood+2]??0));
 });
});
