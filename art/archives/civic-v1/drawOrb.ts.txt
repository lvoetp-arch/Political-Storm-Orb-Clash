import type { OrbKind } from '../core/board';
import {CIVIC_DESIGNS,type CivicKind} from './civicDesign';
const sprites=new Map<CivicKind,HTMLImageElement>();
function spriteFor(kind:CivicKind):HTMLImageElement|null {
  if(typeof Image==='undefined')return null;
  let image=sprites.get(kind);
  if(!image){image=new Image();image.decoding='async';image.src=`/assets/orbs/civic-v1/${CIVIC_DESIGNS[kind].file}.svg`;sprites.set(kind,image);}
  return image.complete&&image.naturalWidth>0?image:null;
}
/** Fallback uses the SAME original paths, never legacy flames/leaves/crescents. */
export function drawCivicVector(ctx:CanvasRenderingContext2D,kind:CivicKind,x:number,y:number,radius:number):void {
  const d=CIVIC_DESIGNS[kind];ctx.save();ctx.translate(x-radius,y-radius);ctx.scale(radius*2/512,radius*2/512);
  const outline=new Path2D(d.outline);
  ctx.save();ctx.translate(0,12);ctx.fillStyle='rgba(11,16,32,.45)';ctx.fill(outline);ctx.restore();
  const rim=ctx.createLinearGradient(64,64,448,448);rim.addColorStop(0,'#FFF2C4');rim.addColorStop(.32,'#D6B16B');rim.addColorStop(.7,'#684B35');rim.addColorStop(1,'#F2D595');
  ctx.fillStyle=rim;ctx.strokeStyle='#211D29';ctx.lineWidth=9;ctx.lineJoin='round';ctx.fill(outline);ctx.stroke(outline);
  ctx.save();ctx.translate(256,256);ctx.scale(.91,.91);ctx.translate(-256,-256);
  const body=ctx.createLinearGradient(64,64,180,448);body.addColorStop(0,d.hi);body.addColorStop(.42,d.mid);body.addColorStop(1,d.lo);
  ctx.fillStyle=body;ctx.strokeStyle=d.lo;ctx.lineWidth=5;ctx.fill(outline);ctx.stroke(outline);ctx.restore();
  const color={paper:'#FFF3D7',ink:d.lo,accent:d.hi,none:'transparent'};
  ctx.lineCap='round';ctx.lineJoin='round';
  for(const mark of d.marks){const path=new Path2D(mark.d);if(mark.fill&&mark.fill!=='none'){ctx.fillStyle=color[mark.fill];ctx.fill(path);}if(mark.stroke){ctx.strokeStyle=color[mark.stroke];ctx.lineWidth=mark.width??10;ctx.stroke(path);}}
  ctx.restore();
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
