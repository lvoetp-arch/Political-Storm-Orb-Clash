import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {CAI_SKILL_OVERLAY} from '../../src/ui/caiPresentation';
import {CAI_ART} from '../../src/content/caiArt';
describe('C006 hike and captain overlays',()=>{
 it('keeps hike and captain rings off the face and smaller than a covering blob',()=>{
  expect(CAI_SKILL_OVERLAY.hikeRing).toBeLessThan(120);
  expect(CAI_SKILL_OVERLAY.captainRing).toBeLessThan(120);
  expect(CAI_SKILL_OVERLAY.hikeRingY).toBeGreaterThan(220);
  expect(CAI_SKILL_OVERLAY.captainRingY).toBeLessThan(130);
  expect(CAI_SKILL_OVERLAY.captainRingX).toBeLessThan(160);
  expect(CAI_SKILL_OVERLAY.hikeMountain[3]).toBeLessThan(290);
  expect(CAI_SKILL_OVERLAY.hikeMountainSrc[0]).toBeGreaterThan(0.15);
  expect(CAI_SKILL_OVERLAY.captainCrowd[3]).toBeLessThan(180);
  expect(CAI_SKILL_OVERLAY.captainCrowdSrc[0]).toBeGreaterThan(0.4);
  expect(CAI_ART.mountain).toBe('/draft/cai-yingwen/mountain-v1.png');
  expect(CAI_ART.crowd).toBe('/draft/cai-yingwen/crowd-v1.png');
  expect(CAI_ART.ring).toBe('/draft/cai-yingwen/ring-v1.png');
 });
 it('does not stamp the opaque atlas wind-shield at 300px-plus on hike or captain',()=>{
  const source=readFileSync('src/ui/caiPresentation.ts','utf8');
  const hike=source.slice(source.indexOf("else if(action==='hike')"),source.indexOf("else if(action==='cat')"));
  const captain=source.slice(source.indexOf("else if(action==='captain'"));
  expect(hike).not.toMatch(/props,\s*5/);
  expect(captain).not.toMatch(/props,\s*5/);
  expect(hike).toContain('redrawPose');
  expect(captain).toContain('redrawPose');
  expect(hike).toContain('scenic');
  expect(captain).toContain('scenic');
  expect(hike).toContain('behindPortrait');
  expect(captain).toContain('behindPortrait');
 });
});
