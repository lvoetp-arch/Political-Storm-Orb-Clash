/** Upper-body preview rig: a common bust transform plus the existing pose's foreground hands. */
export type Expression = 'idle' | 'attack' | 'forceful';
export type Portraits = Record<Expression, HTMLImageElement>;
export const EXPRESSION_LABELS: Record<Expression, string> = {idle:'待機',attack:'出招',forceful:'強力'};
export function nextExpression(expression: Expression): Expression {
  return expression === 'idle' ? 'attack' : expression === 'attack' ? 'forceful' : 'idle';
}

/** Remove near-invisible debris and semi-transparent chroma-key fringes without changing opaque art. */
export function cleanPortraitAlpha(pixels: Uint8ClampedArray): void {
  for (let i = 0; i < pixels.length; i += 4) {
    const alpha = pixels[i + 3]!;
    const r=pixels[i]!,g=pixels[i+1]!,b=pixels[i+2]!;
    if (alpha < 12 || (alpha < 190 && g > r + 35 && g > b + 35) ||
      (alpha < 100 && r > g + 65 && b > g + 65)) pixels[i + 3] = 0;
  }
}

export function paintPortraitRig(
  ctx: CanvasRenderingContext2D, body: HTMLImageElement, portrait: HTMLImageElement,
): void {
  // The same transform is used for every expression. Pose/neck adjustments are not hidden per state.
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(portrait, -25, 3, portrait.naturalWidth * .275, portrait.naturalHeight * .275);
  // Clothing name is a live layer rather than baked into the approved face study.
  ctx.save();ctx.translate(172,239);ctx.rotate(.12);ctx.fillStyle='#142a56';
  ctx.font='900 17px sans-serif';ctx.fillText('許小心',0,0);ctx.restore();
  if (!body.complete || !body.naturalWidth) return;
  const poseScale=458/(body.naturalHeight*.55);
  // Restore the original raised-hand silhouette as an independent foreground part.
  ctx.save();ctx.translate(6,4);ctx.scale(poseScale,poseScale);
  ctx.beginPath();
  ctx.moveTo(1010,345);ctx.lineTo(1140,345);ctx.lineTo(1272,600);
  ctx.lineTo(1272,1220);ctx.lineTo(960,1220);ctx.lineTo(900,900);
  ctx.lineTo(905,600);ctx.lineTo(980,540);ctx.closePath();ctx.clip();
  ctx.drawImage(body,0,0);ctx.restore();
}
