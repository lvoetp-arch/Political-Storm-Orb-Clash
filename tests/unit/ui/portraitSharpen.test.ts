import { describe, expect, it } from 'vitest';
import { sharpenPortrait } from '../../../src/ui/portraitSharpen';

describe('portrait-only 20% sharpening', () => {
  const pixels = () => new Uint8ClampedArray(Array.from({length:9},()=>[100,100,100,255]).flat());
  it('leaves constant color and alpha unchanged', () => {
    const data=pixels();const before=data.slice();sharpenPortrait(data,3,3,.2);expect(data).toEqual(before);
  });
  it('adds precisely 20% of the local high-pass and preserves transparency', () => {
    const data=pixels();data[16]=150;data[19]=255;
    sharpenPortrait(data,3,3,.2);expect(data[16]).toBe(160);expect(data[19]).toBe(255);
  });
  it('does not sample transparent matte colors into cutout edges', () => {
    const data=pixels();data[12]=255;data[15]=0;
    sharpenPortrait(data,3,3,.2);expect(data[16]).toBe(100);expect(data[15]).toBe(0);
  });
});
