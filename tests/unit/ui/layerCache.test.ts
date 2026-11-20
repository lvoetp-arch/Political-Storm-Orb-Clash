import { describe, expect, it } from 'vitest';
import { beginLayer, invalidateLayer, releaseLayer, reuseLayer } from '../../../src/ui/layerCache';

const fakeCanvas = () => ({width: 0, height: 0}) as HTMLCanvasElement;

describe('offscreen battle layer reuse', () => {
  it('creates one canvas and reuses it when the cache key changes', () => {
    const created: HTMLCanvasElement[] = [];
    const create = () => {
      const canvas = fakeCanvas();
      created.push(canvas);
      return canvas;
    };
    const first = reuseLayer(null, 'idle', 10, 20, create);
    expect(first.hit).toBe(false);
    expect(first.layer.canvas.width).toBe(10);
    expect(first.layer.canvas.height).toBe(20);
    const second = reuseLayer(first.layer, 'attack', 10, 20, create);
    expect(second.hit).toBe(false);
    expect(second.layer.canvas).toBe(first.layer.canvas);
    expect(created).toHaveLength(1);
    const third = reuseLayer(second.layer, 'attack', 10, 20, create);
    expect(third.hit).toBe(true);
    expect(created).toHaveLength(1);
  });

  it('resizes the same canvas instead of allocating another buffer', () => {
    const create = () => fakeCanvas();
    const first = reuseLayer(null, 'stage', 8, 8, create);
    const next = reuseLayer(first.layer, 'stage-dpr', 16, 16, create);
    expect(next.layer.canvas).toBe(first.layer.canvas);
    expect(next.layer.canvas.width).toBe(16);
    expect(next.hit).toBe(false);
  });

  it('zeros the buffer so GPU memory can be released', () => {
    const layer = reuseLayer(null, 'hud', 4, 4, fakeCanvas).layer;
    releaseLayer(layer);
    expect(layer.canvas.width).toBe(0);
    expect(layer.canvas.height).toBe(0);
  });

  it('invalidates the key without allocating a new canvas', () => {
    const layer = reuseLayer(null, 'hud', 4, 4, fakeCanvas).layer;
    const next = invalidateLayer(layer);
    expect(next?.canvas).toBe(layer.canvas);
    expect(next?.key).toBe('');
  });

  it('skips painting when getContext is unavailable', () => {
    const canvas = {
      width: 4,
      height: 4,
      getContext: () => null,
    } as unknown as HTMLCanvasElement;
    expect(beginLayer(canvas, 2)).toBeNull();
  });
});
