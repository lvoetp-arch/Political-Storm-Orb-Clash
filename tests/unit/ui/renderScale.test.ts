import { describe, expect, it } from 'vitest';
import { renderScale } from '../../../src/ui/renderScale';

describe('canvas physical resolution', () => {
  it('matches a high-density phone without the old 2x cap', () => {
    expect(renderScale(390, 390, 2.75)).toBe(2.75);
  });
  it('accounts for the canvas displayed size, including a shorter mobile viewport', () => {
    expect(renderScale(351, 390, 3)).toBeCloseTo(2.7);
  });
  it('bounds GPU allocation and handles invalid geometry safely', () => {
    expect(renderScale(1000, 390, 4)).toBe(3);
    expect(renderScale(100, 390, 1)).toBe(1);
    expect(renderScale(NaN, 390, 2)).toBe(1);
  });
});
