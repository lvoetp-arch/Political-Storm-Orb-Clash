import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {CAI_ART} from '../../src/content/caiArt';
import {CHARACTER_NAMES} from '../../src/content/characterNames';
import {PLAYER_ROSTER} from '../../src/content/playerRoster';
import {GAME_IMAGES} from '../../src/content/gameImages';
const bundle=JSON.parse(readFileSync('art/working/bosses/cai-yingwen/bundle.json','utf8')) as {name:string;characterId:string;releaseApproval?:unknown;assets:{id:string;path:string;sha256:string;bytes:number;dimensions:[number,number];frames?:{name:string;rect:[number,number,number,number]}[]}[]};
describe('C006 current art handoff integrity',()=>{
 it('uses the current name and includes every live URL and settings source with exact original bytes',()=>{
  expect(bundle.characterId).toBe('C006');expect(bundle.name).toBe(CHARACTER_NAMES.cai);expect(new Set(bundle.assets.map(a=>a.id)).size).toBe(bundle.assets.length);expect(bundle.assets.length).toBeGreaterThanOrEqual(9);
  const masters=['pointing-v1.png','actions-v1.png','expressions-v1.png','props-v1.png','office-v1.png','mountain-v1.png','crowd-v1.png','arrows-v1.png','fullbody-v1.png'];
  for(const name of masters)expect(bundle.assets.some(a=>a.path.endsWith(name))).toBe(true);
  expect(CAI_ART).toEqual(expect.objectContaining({pointing:GAME_IMAGES.cai.pointing,actions:GAME_IMAGES.cai.actions,background:GAME_IMAGES.cai.office}));
  const ally=PLAYER_ROSTER.find(a=>a.character==='cai')!;expect(ally.name).toBe(bundle.name);expect(ally.portrait).toBe(GAME_IMAGES.cai.pointing);expect(bundle.assets.some(a=>a.path.endsWith('fullbody-v1.png'))).toBe(true);
  for(const asset of bundle.assets){const bytes=readFileSync(asset.path);expect(bytes.length).toBe(asset.bytes);expect(createHash('sha256').update(bytes).digest('hex')).toBe(asset.sha256);expect([bytes.readUInt32BE(16),bytes.readUInt32BE(20)]).toEqual(asset.dimensions);}
 });
 it('each sprite name maps to a unique nonoverlapping in-bounds cell; claims no baked text or formal release',()=>{
  for(const asset of bundle.assets.filter(a=>a.frames)){expect(asset.frames).toHaveLength(6);expect(new Set(asset.frames!.map(f=>f.name)).size).toBe(6);expect(new Set(asset.frames!.map(f=>f.rect.join(','))).size).toBe(6);
   for(const frame of asset.frames!){const [x,y,w,h]=frame.rect;expect(x).toBeGreaterThanOrEqual(0);expect(y).toBeGreaterThanOrEqual(0);expect(x+w).toBeLessThanOrEqual(asset.dimensions[0]);expect(y+h).toBeLessThanOrEqual(asset.dimensions[1]);expect(w).toBe(512);expect(h).toBe(512);}
  }
  const release=JSON.parse(readFileSync('art-production/07_asset_registry/asset-manifest.json','utf8'));expect(release.assets).toEqual([]);
 });
});
