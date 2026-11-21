import {describe,it,expect} from 'vitest';
import {HOME_NOTICE,HOME_NOTICE_STORAGE_KEY} from '../../src/content/homeNotice';
import {readFileSync} from 'node:fs';

describe('home notice copy',()=>{
 it('keeps the maker statement, contact mail and parody disclaimer without real names',()=>{
  const text=[HOME_NOTICE.kicker,HOME_NOTICE.title,...HOME_NOTICE.sections.flatMap(section=>[section.heading,...section.paragraphs]),HOME_NOTICE.contactHeading,HOME_NOTICE.email,...HOME_NOTICE.closing].join('\n');
  expect(HOME_NOTICE.kicker).toBe('政治轉圈圈');
  expect(HOME_NOTICE.title).toBe('遊戲聲明與版權公告');
  expect(text).toContain('Vibe Coding');
  expect(text).toContain('沒有任何政黨立場');
  expect(text).toContain('無意誹謗');
  expect(text).toContain('Pixabay');
  expect(HOME_NOTICE.email).toBe('akashicnavi@gmail.com');
  expect(text).not.toMatch(/徐巧芯|許小心|徐小心|講灣灣|沉波羊|請別再傳|王世堅|蔡英文/);
  expect(HOME_NOTICE_STORAGE_KEY).toContain('home-notice-seen');
 });
 it('opens from Start Game, not on first paint, and can reopen from the maker credit',()=>{
  const source=readFileSync('src/ui/gameApp.ts','utf8')+readFileSync('src/ui/homeNotice.ts','utf8');
  expect(source).toContain('button class="home-credit"');
  expect(source).toContain('mountHomeNotice');
  expect(source).toContain('requestStart');
  expect(source).toContain('showModal');
  expect(source).toContain('HOME_NOTICE_STORAGE_KEY');
  expect(source).not.toMatch(/openHomeNotice\?\.\(\)/);
 });
});
