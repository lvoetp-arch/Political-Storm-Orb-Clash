import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';

describe('home bottom copy order',()=>{
 it('places the hook and opponent line above the start button, then the parody note and maker credit',()=>{
  const source=readFileSync('src/ui/gameApp.ts','utf8');
  const block=source.match(/class="home-bottom">[\s\S]*?<\/div>`/)?.[0]??'';
  const order=['home-hook','home-caption','start-button','政治戲仿','home-credit'].map(token=>block.indexOf(token));
  expect(order.every(index=>index>=0)).toBe(true);
  expect([...order].sort((a,b)=>a-b)).toEqual(order);
  expect(block).toContain('一個人做的・非正式發行');
  expect(block.indexOf('home-caption')).toBeLessThan(block.indexOf('start-button'));
  expect(block.indexOf('start-button')).toBeLessThan(block.indexOf('政治戲仿'));
 });
});
