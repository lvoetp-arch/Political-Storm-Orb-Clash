import { keyedSprite } from './keyedSprite';

// Separate character layers preserve the source silhouettes and facial artwork.
// Reusing this composition for physical merchandise needs its own production review.
export function portraitLayer(src: string, className: string, label: string): HTMLElement {
  const layer = document.createElement('div');
  layer.className = `portrait-layer ${className}`;
  layer.setAttribute('role', 'img');layer.setAttribute('aria-label', label);
  const image = new Image();image.src = src;
  void image.decode().then(() => {
    const sprite = keyedSprite(image);
    if (!sprite) throw new Error('portrait decode');
    const canvas = document.createElement('canvas');
    canvas.width = sprite.width;canvas.height = sprite.height;
    canvas.getContext('2d')!.drawImage(sprite, 0, 0);
    canvas.setAttribute('aria-hidden','true');
    layer.append(canvas);layer.dataset.ready = 'true';
  }).catch(() => {
    layer.classList.add('art-unavailable');layer.textContent = label;
  });
  return layer;
}
