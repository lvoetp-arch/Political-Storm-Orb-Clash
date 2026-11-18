import type { OrbKind } from '../core/board';
import {civicMaterial,CIVIC_DESIGNS,CIVIC_STYLE_VERSION,CIVIC_PALETTE_REVISION,type CivicKind} from './civicDesign';
const sprites=new Map<CivicKind,HTMLImageElement>();
function spriteFor(kind:CivicKind):HTMLImageElement|null {
  if(typeof Image==='undefined')return null;
  let image=sprites.get(kind);
  if(!image){image=new Image();image.decoding='async';image.src=`/assets/orbs/${CIVIC_STYLE_VERSION}/${CIVIC_DESIGNS[kind].file}.svg?palette=${CIVIC_PALETTE_REVISION}`;sprites.set(kind,image);}
  return image.complete&&image.naturalWidth>0?image:null;
}
const fallbackCache=new Map<CivicKind,HTMLCanvasElement>();
export function clearOrbCache():void {fallbackCache.clear();}
/** Render the same declarative material once, then reuse it at any game size. */
export function drawCivicVector(ctx:CanvasRenderingContext2D,kind:CivicKind,x:number,y:number,radius:number):void {
 let surface=fallbackCache.get(kind);
 if(!surface){
  surface=document.createElement('canvas');surface.width=surface.height=512;
  const p=surface.getContext('2d');if(!p)return;
  const d=CIVIC_DESIGNS[kind],{paints,layers}=civicMaterial(d);const fills:Record<string,CanvasGradient>={};
  for(const [id,paint] of Object.entries(paints)){
   const a=paint.xy;const g=paint.type==='linear'?p.createLinearGradient(a[0]!,a[1]!,a[2]!,a[3]!):p.createRadialGradient(a[0]!,a[1]!,a[2]!,a[3]!,a[4]!,a[5]!);
   for(const [n,c] of paint.stops)g.addColorStop(n,c);fills[id]=g;
  }
  for(const l of layers){
   p.save();if(l.clip)p.clip(new Path2D(d.outline));if(l.matrix)p.transform(l.matrix[0]!,l.matrix[1]!,l.matrix[2]!,l.matrix[3]!,l.matrix[4]!,l.matrix[5]!);
   p.globalAlpha=l.opacity??1;p.lineJoin='round';p.lineCap='round';const path=new Path2D(l.d);
   if(l.fill&&l.fill!=='none'){p.fillStyle=fills[l.fill]??l.fill;p.fill(path);}
   if(l.stroke){p.strokeStyle=fills[l.stroke]??l.stroke;p.lineWidth=l.width??1;p.stroke(path);}p.restore();
  }
  fallbackCache.set(kind,surface);
 }
 ctx.drawImage(surface,x-radius,y-radius,radius*2,radius*2);
}
export function drawOrbShape(ctx:CanvasRenderingContext2D,kind:OrbKind,x:number,y:number,radius:number):void {
  if(kind==='OBSTACLE') {
    ctx.save();
    const g=ctx.createLinearGradient(x-radius,y-radius,x+radius,y+radius);
    g.addColorStop(0,'#d0d9e4');g.addColorStop(.4,'#657588');g.addColorStop(1,'#202536');
    polygon(ctx,x,y,radius*.92,6,Math.PI/6);ctx.fillStyle=g;ctx.fill();
    ctx.strokeStyle='#f4ac5b';ctx.lineWidth=2;ctx.stroke();
    ctx.strokeStyle='#17202d';ctx.lineWidth=3;ctx.beginPath();
    ctx.moveTo(x-10,y-13);ctx.lineTo(x+3,y-4);ctx.lineTo(x-3,y+5);ctx.lineTo(x+11,y+13);ctx.stroke();
    ctx.textAlign='center';ctx.font=`900 ${radius*.55}px sans-serif`;ctx.fillStyle='#fff0ce';ctx.fillText('障',x,y+radius*.25);ctx.restore();return;
  }
  const sprite=spriteFor(kind);
  const opticalRadius=radius*1.2;
  if(sprite)ctx.drawImage(sprite,x-opticalRadius,y-opticalRadius,opticalRadius*2,opticalRadius*2);
  else drawCivicVector(ctx,kind,x,y,opticalRadius);
}

function polygon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  sides: number,
  rot: number,
): void {
  ctx.beginPath();
  for (let i = 0; i < sides; i += 1) {
    const a = rot + (Math.PI * 2 * i) / sides;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}
