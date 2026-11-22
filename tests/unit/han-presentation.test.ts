import {describe,expect,it} from 'vitest';
import {hanQuote} from '../../src/content/hanArt';
import {hanActionFrame,hanExpressionFrame} from '../../src/ui/hanPresentation';

describe('C008 battle presentation',()=>{
  it('keeps idle copy until a skill is actually playing',()=>{
    expect(hanQuote(1,'idle')).toBe('一碗滷肉飯，先吃。');
    expect(hanQuote(1,'normal')).toBe('礦泉水配滷肉飯。');
    expect(hanQuote(2,'idle')).toBe('委員請就座。');
    expect(hanQuote(2,'normal')).toBe('氣氛融洽點。');
    expect(hanQuote(2,'ink')).toBe('君子務本。');
    expect(hanQuote(1,'shift')).toBe('江湖完了，現在進議場。');
  });
  it('gives the gavel and the ink seal different poses',()=>{
    expect(hanActionFrame('normal',1)).toBe(0);
    expect(hanActionFrame('moon',1)).toBe(1);
    expect(hanActionFrame('knee',1)).toBe(2);
    expect(hanActionFrame('fortune',1)).toBe(3);
    expect(hanActionFrame('normal',2)).toBe(4);
    expect(hanActionFrame('ink',2)).toBe(5);
    expect(hanActionFrame('ambush',2)).toBe(6);
    expect(hanActionFrame('bull',2)).toBe(7);
    expect(hanExpressionFrame(1,'moon')).toBe(0);
    expect(hanExpressionFrame(1,'knee')).toBe(2);
    expect(hanExpressionFrame(2,'ink')).toBe(4);
    expect(hanExpressionFrame(2,'ambush')).toBe(3);
  });
});
