/** Amount .2 adds 20% of a one-pixel four-neighbor high-pass to the portrait RGB.
 * Transparent neighbors use the center color to avoid creating cutout halos; alpha is unchanged.
 */
export function sharpenPortrait(data: Uint8ClampedArray, width: number, height: number, amount: number): void {
  if (amount <= 0) return;
  const source = new Uint8ClampedArray(data);
  for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
    const i = (y * width + x) * 4;
    if (source[i + 3]! < 240) continue;
    const neighbors = [i - 4, i + 4, i - width * 4, i + width * 4];
    for (let c = 0; c < 3; c++) {
      const center = source[i + c]!;
      const average = neighbors.reduce((sum, n) => sum + (source[n + 3]! >= 240 ? source[n + c]! : center), 0) / 4;
      data[i + c] = center + amount * (center - average);
    }
  }
}
