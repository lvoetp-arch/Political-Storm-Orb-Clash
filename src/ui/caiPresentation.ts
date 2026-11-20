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
 arrows:HTMLImageElement;
};
/** Same recipe as cat and ice: the pose already holds the prop; the overlay is a small matching prop plus code motion. */
export const CAI_SKILL_OVERLAY={hikePack:132,hikePackAt:[78,228] as const,hikeArrows:3,captainCrowd:12};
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
function drawUpArrow(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,fill:string):void {
 ctx.beginPath();
 ctx.moveTo(x+w*.5,y);ctx.lineTo(x+w,y+h*.4);ctx.lineTo(x+w*.72,y+h*.4);ctx.lineTo(x+w*.72,y+h);
 ctx.lineTo(x+w*.28,y+h);ctx.lineTo(x+w*.28,y+h*.4);ctx.lineTo(x,y+h*.4);ctx.closePath();
 ctx.fillStyle=fill;ctx.strokeStyle='#3a2508';ctx.lineWidth=2;ctx.fill();ctx.stroke();
}
function drawCrowd(ctx:CanvasRenderingContext2D,p:number,reduced:boolean):void {
 const base=236;
 for(let i=0;i<CAI_SKILL_OVERLAY.captainCrowd;i++){
  const x=22+i*30,bob=reduced?0:Math.sin(i+p*6)*3,y=base+bob;
  ctx.fillStyle=i%2?'#2a1840':'#140e24';
  ctx.beginPath();ctx.arc(x,y-14,4.5,0,Math.PI*2);ctx.fill();
  ctx.fillRect(x-5,y-9,10,13);
  ctx.save();ctx.translate(x,y-8);ctx.rotate(-0.9);ctx.fillRect(-1.6,-11,3.2,11);ctx.rotate(1.8);ctx.fillRect(-1.6,-11,3.2,11);ctx.restore();
  if(i%2===0){ctx.fillStyle=i%4?'#7ef0ff':'#ffd36a';ctx.beginPath();ctx.arc(x+(i%3)-1,y-24,2,0,Math.PI*2);ctx.fill();}
 }
}
/** Cat and ice keep the office and the pose, then add one prop plus motion. Hike and captain use that same recipe. */
export function paintCaiSkill(ctx:CanvasRenderingContext2D,images:CaiImages,action:EnemyAction,progress:number,reduced:boolean,phase:'windup'|'impact',board:Board,cells:readonly {row:number;col:number}[]):void {
 const t=Math.max(0,Math.min(1,progress)),p=reduced?1:t;
 ctx.save();ctx.beginPath();ctx.rect(8,43,374,689);ctx.clip();
 ctx.strokeStyle='#9cf6ff';ctx.lineWidth=2;ctx.shadowColor='#1aa58a';ctx.shadowBlur=reduced?0:12;
 if(action==='normal'){
  const center=phase==='windup'?220:320;for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(195,center+i*18+p*22,28+i*14,8+i*3,0,0,Math.PI*2);ctx.stroke();}
 }else if(action==='hike'){
  const [x,y]=CAI_SKILL_OVERLAY.hikePackAt;
  prop(ctx,images.props,2,x,y-p*14,phase==='impact'?CAI_SKILL_OVERLAY.hikePack:108);
  const colors=['#ffd23a','#8dff4a','#ffd23a'];
  for(let i=0;i<CAI_SKILL_OVERLAY.hikeArrows;i++)drawUpArrow(ctx,292+i*30,168-i*18-p*16,26,52,colors[i]!);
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
  drawCrowd(ctx,p,reduced);
  if(action==='captain-hit'&&phase==='impact')for(let i=0;i<12;i++){const px=20+i*31;ctx.beginPath();ctx.moveTo(118,118);ctx.lineTo(px,300+p*90);ctx.stroke();}
 }
 ctx.restore();
}
