import { describe, expect, it } from 'vitest';
import { cleanPortraitAlpha, nextExpression } from '../../../src/ui/portraitRig';

describe('portrait preview rig', () => {
  it('cycles the three reviewed expressions and returns to idle', () => {
    expect(nextExpression('idle')).toBe('attack');
    expect(nextExpression('attack')).toBe('forceful');
    expect(nextExpression('forceful')).toBe('idle');
  });
  it('removes transparent debris and key-colored edge fringes', () => {
    const pixels=new Uint8ClampedArray([200,100,80,5, 20,230,20,90, 230,20,230,70]);
    cleanPortraitAlpha(pixels);
    expect([pixels[3],pixels[7],pixels[11]]).toEqual([0,0,0]);
  });
  it('preserves opaque skin, white cloth, navy and colored artwork', () => {
    const pixels=new Uint8ClampedArray([240,190,160,255, 248,248,248,255, 20,35,75,255, 20,230,20,255]);
    const before=pixels.slice();cleanPortraitAlpha(pixels);expect(pixels).toEqual(before);
  });
});
