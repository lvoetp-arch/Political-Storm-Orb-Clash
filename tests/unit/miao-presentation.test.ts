import {describe,expect,it} from 'vitest';
import {miaoQuote} from '../../src/content/miaoArt';
import {miaoActionFrame,miaoAvatarSource} from '../../src/ui/miaoPresentation';

describe('C007 battle presentation',()=>{
 it('keeps idle copy until a skill is actually playing',()=>{
  expect(miaoQuote(1,'idle')).toBe('這一題，你來答。');
  expect(miaoQuote(1,'audit')).toBe('放大鏡拿來。');
  expect(miaoQuote(1,'formula')).toBe('照格式填進去。');
  expect(miaoQuote(2,'idle')).toBe('今晚開播。');
  expect(miaoQuote(2,'applause')).toBe('給他掌聲。');
  expect(miaoQuote(2,'normal')).toBe('坐好，聽我講。');
  expect(miaoQuote(1,'shift')).toBe('議會下班了。');
 });
 it('maps each move onto its own transparent sheet cell',()=>{
  expect(miaoActionFrame(1,'playing','none',false)).toBeNull();
  expect(miaoActionFrame(1,'playing','normal',true)).toBe(0);
  expect(miaoActionFrame(1,'playing','stamp',true)).toBe(1);
  expect(miaoActionFrame(1,'playing','audit',true)).toBe(2);
  expect(miaoActionFrame(1,'playing','formula',true)).toBe(3);
  expect(miaoActionFrame(1,'won','none',false)).toBe(4);
  expect(miaoActionFrame(1,'lost','none',false)).toBe(5);
  expect(miaoActionFrame(2,'playing','normal',true)).toBe(6);
  expect(miaoActionFrame(2,'playing','leopard',true)).toBe(7);
  expect(miaoActionFrame(2,'playing','none',false)).toBe(7);
  expect(miaoActionFrame(2,'playing','applause',true)).toBe(8);
  expect(miaoActionFrame(2,'playing','google',true)).toBe(9);
  expect(miaoActionFrame(2,'won','none',false)).toBe(10);
  expect(miaoActionFrame(2,'lost','none',false)).toBe(11);
 });
 it('crops the forecast avatar to a square face',()=>{
  expect(miaoAvatarSource(864,1152)).toEqual([864*.2,1152*.03,Math.min(864,1152)*.55,Math.min(864,1152)*.55]);
  expect(miaoAvatarSource(288,288)[2]).toBeCloseTo(288*.72);
 });
});
