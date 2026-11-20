import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {CAI_SKILL_OVERLAY} from '../../src/ui/caiPresentation';
import {CAI_ART} from '../../src/content/caiArt';
describe('C006 hike and captain overlays',()=>{
 it('uses A3 storyboard plates instead of a covering wind-shield blob',()=>{
  expect(CAI_SKILL_OVERLAY.hikeMountain[3]).toBeLessThan(290);
  expect(CAI_SKILL_OVERLAY.captainCrowd[3]).toBeLessThan(290);
  expect(CAI_SKILL_OVERLAY.hikeArrows[0]).toBeGreaterThan(220);
  expect(CAI_SKILL_OVERLAY.hikeArrows[2]).toBeLessThan(160);
  expect(CAI_ART.mountain).toBe('/draft/cai-yingwen/mountain-v1.png');
  expect(CAI_ART.crowd).toBe('/draft/cai-yingwen/crowd-v1.png');
  expect(CAI_ART.arrows).toBe('/draft/cai-yingwen/arrows-v1.png');
  expect(CAI_ART).not.toHaveProperty('ring');
 });
 it('does not stamp the opaque atlas wind-shield on hike or captain',()=>{
  const source=readFileSync('src/ui/caiPresentation.ts','utf8');
  const hike=source.slice(source.indexOf("else if(action==='hike')"),source.indexOf("else if(action==='cat')"));
  const captain=source.slice(source.indexOf("else if(action==='captain'"));
  expect(hike).not.toMatch(/props,\s*5/);
  expect(captain).not.toMatch(/props,\s*5/);
  expect(hike).not.toMatch(/\bring\b/);
  expect(captain).not.toMatch(/\bring\b/);
  expect(hike).toContain('redrawPose');
  expect(captain).toContain('redrawPose');
  expect(hike).toContain('images.mountain');
  expect(hike).toContain('images.arrows');
  expect(captain).toContain('images.crowd');
 });
});
