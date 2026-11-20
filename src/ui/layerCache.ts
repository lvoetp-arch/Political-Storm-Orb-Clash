/** Reuse one offscreen canvas per HUD/stage layer so mobile GPUs are not exhausted mid-fight. */
export type CachedLayer = {key: string; canvas: HTMLCanvasElement};

export function reuseLayer(
  previous: CachedLayer | null,
  key: string,
  width: number,
  height: number,
  create: () => HTMLCanvasElement = () => document.createElement('canvas'),
): {layer: CachedLayer; hit: boolean} {
  if (previous && previous.key === key && previous.canvas.width === width && previous.canvas.height === height) {
    return {layer: previous, hit: true};
  }
  const canvas = previous?.canvas ?? create();
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  return {layer: {key, canvas}, hit: false};
}

export function beginLayer(canvas: HTMLCanvasElement, scale: number): CanvasRenderingContext2D | null {
  const painter = canvas.getContext('2d');
  if (!painter) return null;
  painter.setTransform(1, 0, 0, 1, 0, 0);
  painter.clearRect(0, 0, canvas.width, canvas.height);
  painter.scale(scale, scale);
  return painter;
}

export function releaseLayer(layer: CachedLayer | null): void {
  if (!layer) return;
  layer.canvas.width = 0;
  layer.canvas.height = 0;
}

export function invalidateLayer(layer: CachedLayer | null): CachedLayer | null {
  return layer ? {key: '', canvas: layer.canvas} : null;
}
