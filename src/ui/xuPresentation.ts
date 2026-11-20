import type {Battle,EnemyAction} from '../core/battle/round';
export type XuImages={actions:HTMLImageElement;props:HTMLImageElement};
/** Pose already holds the prop. Overlays stay small and off the face. */
export const XU_SKILL_OVERLAY={
 mic:72,papers:84,tissue:104,badger:124,flute:92,chevrons:2,
} as const;
let cache=new WeakMap<HTMLImageElement,Map<number,HTMLCanvasElement>>();
export function clearXuCache():void {cache=new WeakMap();}
/** Uniform source rectangles. No recoloring and no text baked into the cells. */
export function xuFrame(image:HTMLImageElement,index:number):HTMLCanvasElement|null {
 if(!image.complete||!image.naturalWidth)return null;
 let frames=cache.get(image);if(!frames){frames=new Map();cache.set(image,frames);}if(frames.has(index))return frames.get(index)!;
 const w=image.naturalWidth/3,h=image.naturalHeight/2,canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d');if(!ctx)return null;ctx.drawImage(image,(index%3)*w,Math.floor(index/3)*h,w,h,0,0,w,h);frames.set(index,canvas);return canvas;
}
export function xuPortrait(images:XuImages,battle:Battle,action:EnemyAction='none',acting=false,aerial=false):HTMLCanvasElement|null {
 if(battle.outcome!=='playing')return xuFrame(images.actions,battle.outcome==='lost'?5:1);
 if(acting){
  const frame=action==='defense'?1:action==='shock'?2:action==='ultimate'?3:action==='normal'&&aerial?4:0;
  return xuFrame(images.actions,frame);
 }
 if(battle.shield)return xuFrame(images.actions,1);
 return xuFrame(images.actions,0);
}
export function paintXuPortrait(ctx:CanvasRenderingContext2D,images:XuImages,battle:Battle,action:EnemyAction,acting:boolean,aerial:boolean):void {
 const source=xuPortrait(images,battle,action,acting,aerial);if(!source)return;
 ctx.save();ctx.beginPath();ctx.rect(0,43,390,282);ctx.clip();
 const width=action==='normal'&&acting&&!aerial?334:310;
 ctx.drawImage(source,0,0,source.width,source.height,(390-width)/2,48,width,width*source.height/source.width);
 ctx.restore();
}
function prop(ctx:CanvasRenderingContext2D,image:HTMLImageElement,index:number,x:number,y:number,size:number){const frame=xuFrame(image,index);if(frame)ctx.drawImage(frame,x-size/2,y-size/2,size,size);}
function chevron(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,fill:string):void {
 ctx.beginPath();ctx.moveTo(x,y+h*.35);ctx.lineTo(x+w*.5,y);ctx.lineTo(x+w,y+h*.35);ctx.lineTo(x+w*.72,y+h*.35);ctx.lineTo(x+w*.72,y+h);ctx.lineTo(x+w*.28,y+h);ctx.lineTo(x+w*.28,y+h*.35);ctx.closePath();
 ctx.fillStyle=fill;ctx.strokeStyle='#3a2508';ctx.lineWidth=2;ctx.fill();ctx.stroke();
}
/** Point, tissue, badger, flute and the boosted aerial hit. Props stay beside the bust. */
export function paintXuSkill(ctx:CanvasRenderingContext2D,images:XuImages,action:EnemyAction,progress:number,reduced:boolean,phase:'windup'|'impact',aerial:boolean):void {
 const t=Math.max(0,Math.min(1,progress)),p=reduced?1:t;
 ctx.save();ctx.beginPath();ctx.rect(8,43,374,689);ctx.clip();
 ctx.strokeStyle='#9cf6ff';ctx.lineWidth=2;ctx.shadowColor='#1aa58a';ctx.shadowBlur=reduced?0:12;
 if(action==='normal'&&aerial){
  prop(ctx,images.props,4,312,236-p*16,phase==='impact'?XU_SKILL_OVERLAY.papers:72);
  for(let i=0;i<XU_SKILL_OVERLAY.chevrons;i++)chevron(ctx,28+i*36,96-i*16-p*12,22,40,i?'#8dff4a':'#ffd23a');
 }else if(action==='normal'){
  prop(ctx,images.props,3,78,248,XU_SKILL_OVERLAY.mic);
  const center=phase==='windup'?248:320;for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(195,center+i*16+p*18,26+i*12,8+i*2,0,0,Math.PI*2);ctx.stroke();}
 }else if(action==='defense'){
  prop(ctx,images.props,2,46,268,72);
  ctx.beginPath();ctx.moveTo(28,150);ctx.bezierCurveTo(18,210,36,270,70,286);ctx.stroke();
 }else if(action==='shock'){
  prop(ctx,images.props,0,312,phase==='windup'?188:210+p*36,phase==='impact'?XU_SKILL_OVERLAY.badger:100);
 }else if(action==='ultimate'){
  prop(ctx,images.props,1,70,228,XU_SKILL_OVERLAY.flute);
  ctx.fillStyle='#fff0ff';ctx.font='900 22px serif';ctx.textAlign='center';
  for(let i=0;i<5;i++)ctx.fillText(i%2?'♫':'♪',250+i*24,150-Math.sin(i+p*4)*14-(phase==='impact'?p*20:0));
 }
 ctx.restore();
}
