/** Match the canvas backing store to displayed physical pixels, with a bounded mobile GPU cost. */
export function renderScale(cssWidth: number, logicalWidth: number, devicePixelRatio: number): number {
  const physicalScale = (cssWidth / logicalWidth) * devicePixelRatio;
  return Math.min(3, Math.max(1, Number.isFinite(physicalScale) ? physicalScale : 1));
}
