import type {Battle,EnemyAction} from '../core/battle/round';
import type {Board} from '../core/board';
import {drawOrbShape} from '../orbs/drawOrb';
export type CaiImages={
 pointing:HTMLImageElement;
 actions:HTMLImageElement;
 expressions:HTMLImageElement;
 props:HTMLImageElement;
 background:HTMLImageElement;
 mountain:HTMLImageElement;
 crowd:HTMLImageElement;
 ring:HTMLImageElement;
};
/** Scenic plates fill the portrait; rings stay off the face so hike/captain never become a covering blob. */
export const CAI_SKILL_OVERLAY={
 hikeRing:96,hikeRingY:256,
 hikeMountain:[8,46,374,276] as const,hikeMountainSrc:[0.22,1] as const,
 captainCrowd:[4,188,382,168] as const,captainCrowdSrc:[0.48,1] as const,
 captainRing:92,captainRingX:122,captainRingY:96,
};
let cache=new WeakMap<HTMLImageElement,Map<number,HTMLCanvasElement>>();
export function clearCaiCache():void {cache=new WeakMap();}
/** Uniform source rectangles; no recoloring, text removal or redrawing reference art. */
export function caiFrame(image:HTMLImageElement,index:number):HTMLCanvasElement|null {
 if(!image.complete||!image.naturalWidth)return null;
 let frames=cache.get(image);if(!frames){frames=new Map();cache.set(image,frames);}if(frames.has(index))return frames.get(index)!;
 const w=image.naturalWidth/3,h=image.naturalHeight/2,canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d');if(!ctx)return null;ctx.drawImage(image,(index%3)*w,Math.floor(index/3)*h,w,h,0,0,w,h);frames.set(index,canvas);return canvas;
}
export function caiPortrait(images:CaiImages,battle:Battle,action:EnemyAction='none',acting=false):HTMLCanvasElement|HTMLImageElement|null {
 if(battle.outcome!=='playing')return caiFrame(images.actions,battle.outcome==='won'?5:4);
 if(acting){const frame=action==='cat'?0:action==='ice'?1:action==='hike'?2:action==='captain'||action==='captain-hit'?3:-1;return frame>=0?caiFrame(images.actions,frame):images.pointing;}
 if(battle.charging)return caiFrame(images.actions,3);
 if(battle.shield&&battle.boosted)return caiFrame(images.actions,2);
 return images.pointing;
}
export function paintCaiPortrait(ctx:CanvasRenderingContext2D,images:CaiImages,battle:Battle,action:EnemyAction,acting:boolean):void {
 const source=caiPortrait(images,battle,action,acting);if(!source)return;
 ctx.save();ctx.beginPath();ctx.rect(0,43,390,282);ctx.clip();
 const w=source instanceof HTMLImageElement?source.naturalWidth:source.width,h=source instanceof HTMLImageElement?source.naturalHeight:source.height;
 const width=action==='normal'&&acting?334:310;
 ctx.drawImage(source,0,0,w,h,(390-width)/2,48,width,width*h/w);
 ctx.restore();
}
function prop(ctx:CanvasRenderingContext2D,image:HTMLImageElement,index:number,x:number,y:number,size:number){const frame=caiFrame(image,index);if(frame)ctx.drawImage(frame,x-size/2,y-size/2,size,size);}
function scenic(ctx:CanvasRenderingContext2D,image:HTMLImageElement,dest:readonly[number,number,number,number],srcY:readonly[number,number],alpha=1):void {
 if(!image.complete||!image.naturalWidth)return;
 const sw=image.naturalWidth,sh=image.naturalHeight,sy=sh*srcY[0],sH=sh*(srcY[1]-srcY[0]);
 ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(image,0,sy,sw,sH,dest[0],dest[1],dest[2],dest[3]);ctx.restore();
}
function ring(ctx:CanvasRenderingContext2D,image:HTMLImageElement,size:number,x:number,y:number,alpha=.88):void {
 if(!image.complete||!image.naturalWidth)return;
 ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(image,x-size/2,y-size/2,size,size);ctx.restore();
}
function redrawPose(ctx:CanvasRenderingContext2D,images:CaiImages,index:number):void {
 const source=caiFrame(images.actions,index);if(!source)return;
 const width=310;
 ctx.drawImage(source,0,0,source.width,source.height,(390-width)/2,48,width,width*source.height/source.width);
}
function behindPortrait(ctx:CanvasRenderingContext2D,paint:()=>void):void {
 ctx.save();ctx.beginPath();ctx.rect(8,43,374,282);ctx.clip();paint();ctx.restore();
}
/** Character, scenic VFX and props stay separate. Hike/captain redraw the pose on top so scenery never becomes a covering blob. */
export function paintCaiSkill(ctx:CanvasRenderingContext2D,images:CaiImages,action:EnemyAction,progress:number,reduced:boolean,phase:'windup'|'impact',board:Board,cells:readonly {row:number;col:number}[]):void {
 const t=Math.max(0,Math.min(1,progress)),p=reduced?1:t;
 ctx.save();ctx.beginPath();ctx.rect(8,43,374,689);ctx.clip();
 ctx.strokeStyle='#9cf6ff';ctx.lineWidth=2;ctx.shadowColor='#1aa58a';ctx.shadowBlur=reduced?0:12;
 if(action==='normal'){
  const center=phase==='windup'?220:320;for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(195,center+i*18+p*22,28+i*14,8+i*3,0,0,Math.PI*2);ctx.stroke();}
 }else if(action==='hike'){
  behindPortrait(ctx,()=>{
   scenic(ctx,images.mountain,CAI_SKILL_OVERLAY.hikeMountain,CAI_SKILL_OVERLAY.hikeMountainSrc,reduced?0.94:0.82+p*0.12);
   redrawPose(ctx,images,2);
  });
  ring(ctx,images.ring,CAI_SKILL_OVERLAY.hikeRing+(phase==='impact'?8:p*6),195,CAI_SKILL_OVERLAY.hikeRingY,0.8);
  ctx.fillStyle='#ffd36a';ctx.font='900 26px sans-serif';ctx.textAlign='center';
  for(let i=0;i<3;i++){ctx.fillText('↑',46,170+i*34-p*14);ctx.fillText('↑',344,170+i*34-p*14);}
 }else if(action==='cat'){
  prop(ctx,images.props,0,195,210-p*18,phase==='impact'?150:108);
  ctx.fillStyle='#ffd0ef';ctx.font='900 26px sans-serif';ctx.textAlign='center';
  for(let i=0;i<5;i++)ctx.fillText('♥',70+i*62,250-Math.sin(i+p*4)*18);
 }else if(action==='ice'){
  prop(ctx,images.props,3,195,phase==='windup'?228+p*20:250,phase==='windup'?118:96);
  for(const cell of cells){
   const x=45+cell.col*60,y=458+cell.row*60,kind=board.cells[cell.row]![cell.col];
   if(phase==='windup'&&kind&&kind!=='HEART'&&kind!=='OBSTACLE'){
    const a=Math.max(0,Math.min(1,(p-.08)/.75));
    drawOrbShape(ctx,kind,x+(195-x)*a,y+(250-y)*a,18);
   }else if(phase==='impact'){
    const a=Math.max(0,Math.min(1,(p-.12)/.7));
    drawOrbShape(ctx,'HEART',195+(x-195)*a,250+(y-250)*a,18);
   }
  }
 }else if(action==='captain'||action==='captain-hit'){
  behindPortrait(ctx,()=>{
   scenic(ctx,images.crowd,CAI_SKILL_OVERLAY.captainCrowd,CAI_SKILL_OVERLAY.captainCrowdSrc,0.96);
   redrawPose(ctx,images,3);
  });
  ring(ctx,images.ring,CAI_SKILL_OVERLAY.captainRing+(action==='captain-hit'?8:p*6),CAI_SKILL_OVERLAY.captainRingX,CAI_SKILL_OVERLAY.captainRingY,0.84);
  if(action==='captain-hit'&&phase==='impact')for(let i=0;i<12;i++){const px=20+i*31;ctx.beginPath();ctx.moveTo(CAI_SKILL_OVERLAY.captainRingX,CAI_SKILL_OVERLAY.captainRingY+18);ctx.lineTo(px,310+p*110);ctx.stroke();}
 }
 ctx.restore();
}
