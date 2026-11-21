import {describe,it,expect} from 'vitest';
import {readFileSync,existsSync} from 'node:fs';
import {XU_SKILL_OVERLAY} from '../../src/ui/xuPresentation';
import {actionForTurn,actionName,createBattle} from '../../src/core/battle/round';
import {GAME_IMAGES} from '../../src/content/gameImages';
import {ENCOUNTERS} from '../../src/content/encounters';
describe('C001 battle presentation',()=>{
 it('keeps the scripted slots and shows the sheet names',()=>{
  const battle=createBattle('xu');
  expect(Array.from({length:8},(_,i)=>actionForTurn(i+1))).toEqual(['normal','normal','defense','normal','shock','normal','ultimate','normal']);
  expect(actionName(battle,'normal')).toBe('追擊指控');
  expect(actionName({...battle,boosted:true},'normal')).toBe('空戰突襲');
  expect(actionName(battle,'defense')).toBe('衛生紙神盾');
  expect(actionName(battle,'shock')).toBe('蜜獾突擊');
  expect(actionName(battle,'ultimate')).toBe('走音直笛');
 });
 it('keeps the approved selection portrait',()=>{
  expect(existsSync('art/approved/bosses/xu-qiaoxin/C001-expression-idle-master-v001.png')).toBe(true);
  expect(ENCOUNTERS[0]!.portrait).toBe(GAME_IMAGES.xu.idle);
 });
 it('uses a small prop beside the bust and does not stamp the spark plate',()=>{
  expect(XU_SKILL_OVERLAY.badger).toBeLessThan(140);
  expect(XU_SKILL_OVERLAY.tissue).toBeLessThan(140);
  expect(XU_SKILL_OVERLAY.flute).toBeLessThan(140);
  expect(XU_SKILL_OVERLAY.chevrons).toBe(2);
  const source=readFileSync('src/ui/xuPresentation.ts','utf8');
  expect(source).toContain('props,0');
  expect(source).toContain('props,1');
  expect(source).toContain('props,2');
  expect(source).not.toMatch(/props,\s*5/);
 });
});
