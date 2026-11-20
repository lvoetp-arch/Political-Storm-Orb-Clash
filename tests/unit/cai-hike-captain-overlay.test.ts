import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {CAI_SKILL_OVERLAY} from '../../src/ui/caiPresentation';
describe('C006 hike and captain overlays',()=>{
 it('keeps hike and captain on the cat/ice recipe: a small prop and code motion, not a covering plate',()=>{
  expect(CAI_SKILL_OVERLAY.hikePack).toBeLessThan(170);
  expect(CAI_SKILL_OVERLAY.hikeArrows).toBe(3);
  expect(CAI_SKILL_OVERLAY.captainCrowd).toBeGreaterThanOrEqual(8);
  expect(CAI_SKILL_OVERLAY.hikePackAt[0]).toBeLessThan(120);
 });
 it('does not stamp a scenery plate or the opaque wind-shield over the bust',()=>{
  const source=readFileSync('src/ui/caiPresentation.ts','utf8');
  const hike=source.slice(source.indexOf("else if(action==='hike')"),source.indexOf("else if(action==='cat')"));
  const captain=source.slice(source.indexOf("else if(action==='captain'"));
  expect(hike).toContain('props,2');
  expect(hike).toContain('drawUpArrow');
  expect(captain).toContain('drawCrowd');
  expect(hike).not.toMatch(/images\.(mountain|arrows|crowd|ring)/);
  expect(captain).not.toMatch(/images\.(mountain|arrows|crowd|ring)/);
  expect(hike).not.toMatch(/props,\s*5/);
  expect(captain).not.toMatch(/props,\s*5/);
 });
});
