import {cleanPortraitAlpha} from './portraitRig';
import {sharpenPortrait} from './portraitSharpen';
export function clearSpriteCache():void {cache=new WeakMap();}
/** Cached preview compositing; never overwrites source art or declares asset approval. */
let cache=new WeakMap<HTMLImageElement,Map<number,HTMLCanvasElement>>();
export function keyedSprite(image:HTMLImageElement,amount=.2):HTMLCanvasElement|null {
  if(!image.complete||!image.naturalWidth)return null;
  const existing=cache.get(image)?.get(amount);if(existing)return existing;
  const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
  const ctx=canvas.getContext('2d');if(!ctx)return null;
  ctx.drawImage(image,0,0);const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
  cleanPortraitAlpha(pixels.data);if(amount)sharpenPortrait(pixels.data,canvas.width,canvas.height,amount);
  ctx.putImageData(pixels,0,0);
  if(image.src.includes('crown-')) {
    // The reference's real party sun is replaced by a fictional purple jewel in the live layer.
    ctx.save();ctx.translate(657,701);ctx.rotate(-.2);
    const gem=ctx.createRadialGradient(-13,-20,2,0,0,65);gem.addColorStop(0,'#f4ceff');gem.addColorStop(.35,'#9b43e9');gem.addColorStop(1,'#301365');
    ctx.beginPath();ctx.ellipse(0,0,57,65,0,0,Math.PI*2);ctx.fillStyle=gem;ctx.fill();ctx.strokeStyle='#ffdf7b';ctx.lineWidth=8;ctx.stroke();
    const points=[[-37,0],[0,-48],[37,0],[0,48]];
    for(let i=0;i<4;i++) {
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(points[i]![0]!,points[i]![1]!);ctx.lineTo(points[(i+1)%4]![0]!,points[(i+1)%4]![1]!);ctx.closePath();
      ctx.fillStyle=['#dab5ff','#7035b9','#36165f','#8f53df'][i]!;ctx.fill();
    }
    ctx.beginPath();ctx.ellipse(-16,-27,13,5,-.6,0,Math.PI*2);ctx.fillStyle='#f7e8ff';ctx.fill();ctx.restore();
  }
  const variants=cache.get(image)??new Map<number,HTMLCanvasElement>();variants.set(amount,canvas);cache.set(image,variants);return canvas;
}
export function paintCityPortrait(ctx:CanvasRenderingContext2D,image:HTMLImageElement,phase:1|2,amount=.2):void {
  const sprite=keyedSprite(image,amount);if(!sprite)return;
  ctx.save();ctx.beginPath();ctx.rect(0,0,390,322);ctx.clip();
  const width=phase===1?430:390;
  ctx.drawImage(sprite,phase===1?-32:0,phase===1?35:38,width,sprite.height/sprite.width*width);
  ctx.restore();
}
