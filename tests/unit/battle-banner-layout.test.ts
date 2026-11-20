import {describe,it,expect} from 'vitest';
import {BANNER_COPY_LEFT,BANNER_COPY_RIGHT,battleBannerCopy} from '../../src/ui/battleBannerLayout';
import {enemyForecast} from '../../src/core/battle/forecast';
import {createBattle} from '../../src/core/battle/round';

const mid=(BANNER_COPY_LEFT+BANNER_COPY_RIGHT)/2;
const gap=(BANNER_COPY_RIGHT-BANNER_COPY_LEFT)/4;

describe('battle banner copy uses the remaining width evenly',()=>{
 it('centers the skill name and spreads the two detail lines left and right',()=>{
  const copy=battleBannerCopy(enemyForecast(createBattle('xu')),'上次技能 -28,000');
  expect(copy.name.text).toBe('追擊指控');
  expect(copy.name.x).toBe(mid);
  expect(copy.name.align).toBe('center');
  expect(copy.timing.x).toBe(BANNER_COPY_RIGHT);
  expect(copy.timing.align).toBe('right');
  expect(copy.details).toHaveLength(2);
  expect(copy.details[0]!.x).toBeCloseTo(BANNER_COPY_LEFT+gap);
  expect(copy.details[1]!.x).toBeCloseTo(BANNER_COPY_RIGHT-gap);
  expect(copy.details[0]!.x-BANNER_COPY_LEFT).toBeCloseTo(BANNER_COPY_RIGHT-copy.details[1]!.x);
  expect(copy.details[1]!.x-copy.details[0]!.x).toBeCloseTo(gap*2);
  expect(copy.status?.x).toBe(mid);
  expect(copy.status?.align).toBe('center');
  expect(copy.details.every(line=>line.x>BANNER_COPY_LEFT)).toBe(true);
 });
 it('keeps a single remaining fact centered instead of pinned to the portrait',()=>{
  const copy=battleBannerCopy({...enemyForecast(createBattle('xu')),details:['普攻傷害 24,000','']},'');
  expect(copy.details).toHaveLength(1);
  expect(copy.details[0]!.x).toBe(mid);
  expect(copy.status).toBeNull();
 });
});
