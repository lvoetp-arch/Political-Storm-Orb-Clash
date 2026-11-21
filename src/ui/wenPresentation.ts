import type {Battle,EnemyAction} from '../core/battle/round';
import type {Board} from '../core/board';
import {drawOrbShape} from '../orbs/drawOrb';
export type WenImages={question:HTMLImageElement;actions:HTMLImageElement;expressions:HTMLImageElement;props:HTMLImageElement;background:HTMLImageElement};
let cache=new WeakMap<HTMLImageElement,Map<number,HTMLCanvasElement>>();
export function clearWenCache():void {cache=new WeakMap();}
/** Uniform source rectangles; no recoloring, text removal or redrawing reference art. */
export function wenFrame(image:HTMLImageElement,index:number):HTMLCanvasElement|null {
 if(!image.complete||!image.naturalWidth)return null;
 let frames=cache.get(image);if(!frames){frames=new Map();cache.set(image,frames);}if(frames.has(index))return frames.get(index)!;
 const w=image.naturalWidth/3,h=image.naturalHeight/2,canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d');if(!ctx)return null;ctx.drawImage(image,(index%3)*w,Math.floor(index/3)*h,w,h,0,0,w,h);frames.set(index,canvas);return canvas;
}
export function wenPortrait(images:WenImages,battle:Battle,action:EnemyAction='none',acting=false):HTMLCanvasElement|HTMLImageElement|null {
 if(battle.outcome!=='playing')return wenFrame(images.actions,battle.outcome==='won'?4:5);
 if(acting){const frame=action==='vow'?0:action==='gift'?1:action==='suitcase'?2:action==='stand'||action==='stand-hit'?3:-1;return frame>=0?wenFrame(images.actions,frame):images.question;}
 if(battle.vowResult==='met')return wenFrame(images.actions,4);
 if(battle.charging)return wenFrame(images.actions,3);
 if(battle.vowTarget)return wenFrame(images.actions,0);
 return wenFrame(images.expressions,0);
}
export function paintWenPortrait(ctx:CanvasRenderingContext2D,images:WenImages,battle:Battle,action:EnemyAction,acting:boolean):void {
 const source=wenPortrait(images,battle,action,acting);if(!source)return;
 ctx.save();ctx.beginPath();ctx.rect(0,43,390,282);ctx.clip();
 const w=source instanceof HTMLImageElement?source.naturalWidth:source.width,h=source instanceof HTMLImageElement?source.naturalHeight:source.height;
 const width=action==='normal'&&acting?334:310;
 ctx.drawImage(source,0,0,w,h,(390-width)/2,48,width,width*h/w);
 ctx.restore();
}
function prop(ctx:CanvasRenderingContext2D,image:HTMLImageElement,index:number,x:number,y:number,size:number){const frame=wenFrame(image,index);if(frame)ctx.drawImage(frame,x-size/2,y-size/2,size,size);}
/** Character, props and effects remain separate. Only the impact callback mutates the board. */
export function paintWenSkill(ctx:CanvasRenderingContext2D,images:WenImages,action:EnemyAction,progress:number,reduced:boolean,phase:'windup'|'impact',board:Board,cells:readonly {row:number;col:number}[]):void {
 const t=Math.max(0,Math.min(1,progress)),p=reduced?1:t;
 ctx.save();ctx.beginPath();ctx.rect(8,43,374,689);ctx.clip();
 ctx.strokeStyle='#ffe39c';ctx.lineWidth=2;ctx.shadowColor='#bb58ff';ctx.shadowBlur=reduced?0:12;
 if(action==='normal'){
  const center=phase==='windup'?235:335;for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(195,center+i*18+p*22,25+i*13,8+i*3,0,0,Math.PI*2);ctx.stroke();}
 }else if(action==='vow'){
  prop(ctx,images.props,3,195,240,112);
  if(phase==='impact')prop(ctx,images.props,5,195,198,300);
 }else if(action==='gift'){
  if(phase==='windup')prop(ctx,images.props,4,195,210+p*55,85);
  else {let shown=0;board.cells.forEach((line,row)=>line.forEach((kind,col)=>{if(kind==='OBSTACLE'&&shown++<6){const x=45+col*60,y=458+row*60;prop(ctx,images.props,4,195+(x-195)*p,250+(y-250)*p,46);}}));}
 }else if(action==='suitcase'){
  const closed=phase==='windup'?p>.78:p<.22;prop(ctx,images.props,closed?1:2,195,252,132);
  for(const cell of cells){const x=45+cell.col*60,y=458+cell.row*60;
   const a=phase==='windup'?Math.max(0,Math.min(1,(p-.18)/.6)):1-Math.max(0,Math.min(1,(p-.22)/.65));
   const kind=board.cells[cell.row]![cell.col];if(kind&&kind!=='OBSTACLE')drawOrbShape(ctx,kind,x+(195-x)*a,y+(256-y)*a,18);
  }
 }else if(action==='stand'||action==='stand-hit'){
  prop(ctx,images.props,5,195,190,330);
  if(action==='stand-hit'&&phase==='impact')for(let i=0;i<12;i++){const x=20+i*31;ctx.beginPath();ctx.moveTo(195,230);ctx.lineTo(x,310+p*110);ctx.stroke();}
 }
 ctx.restore();
}
export function paintGiftOrb(ctx:CanvasRenderingContext2D,images:WenImages,x:number,y:number,r:number):void {
 ctx.save();ctx.fillStyle='#291638';ctx.beginPath();ctx.roundRect(x-r,y-r,r*2,r*2,9);ctx.fill();prop(ctx,images.props,4,x,y,r*1.9);ctx.restore();
}
