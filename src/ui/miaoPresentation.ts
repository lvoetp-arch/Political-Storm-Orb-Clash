import type {Battle,EnemyAction} from '../core/battle/round';
import type {Board} from '../core/board';
import {MIAO_DIALOGUE} from '../content/miaoArt';

export type MiaoImages={inquiry:HTMLImageElement;stream:HTMLImageElement;actions:HTMLImageElement;background:HTMLImageElement};
let cache=new WeakMap<HTMLImageElement,Map<number,HTMLCanvasElement>>();
export function clearMiaoCache():void {cache=new WeakMap();}

/** The delivered action sheet is a 3×3 grid, not a 3×2 sheet. */
export function miaoFrame(image:HTMLImageElement,index:number):HTMLCanvasElement|null {
 if(!image.complete||!image.naturalWidth)return null;
 let frames=cache.get(image);if(!frames){frames=new Map();cache.set(image,frames);}if(frames.has(index))return frames.get(index)!;
 const w=image.naturalWidth/3,h=image.naturalHeight/3,canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(w));canvas.height=Math.max(1,Math.round(h));
 const ctx=canvas.getContext('2d');if(!ctx)return null;
 ctx.drawImage(image,(index%3)*w,Math.floor(index/3)*h,w,h,0,0,canvas.width,canvas.height);
 frames.set(index,canvas);return canvas;
}

export function miaoPortrait(images:MiaoImages,battle:Battle,action:EnemyAction='none',acting=false):HTMLCanvasElement|HTMLImageElement|null {
 const live=battle.phase===2?images.stream:images.inquiry;
 if(!acting||battle.outcome!=='playing')return battle.outcome==='won'?miaoFrame(images.actions,battle.phase===2?7:4)??live:battle.outcome==='lost'?miaoFrame(images.actions,3)??live:live;
 const frame=action==='stamp'?1:action==='audit'||action==='formula'?2:action==='applause'?7:action==='google'?8:(action==='normal'&&battle.phase===2)||action==='leopard'?6:action==='normal'?0:-1;
 return frame>=0?miaoFrame(images.actions,frame)??live:live;
}

export function paintMiaoPortrait(ctx:CanvasRenderingContext2D,images:MiaoImages,battle:Battle,action:EnemyAction,acting:boolean):void {
 const source=miaoPortrait(images,battle,action,acting);if(!source)return;
 ctx.save();ctx.beginPath();ctx.rect(0,43,390,282);ctx.clip();
 const w=source instanceof HTMLImageElement?source.naturalWidth:source.width,h=source instanceof HTMLImageElement?source.naturalHeight:source.height;
 if(!w||!h){ctx.restore();return;}
 const width=action==='normal'&&acting?334:310;
 ctx.drawImage(source,0,0,w,h,(390-width)/2,48,width,width*h/w);
 ctx.restore();
}

function tag(ctx:CanvasRenderingContext2D,x:number,y:number,text:string){
 ctx.save();ctx.translate(x,y);ctx.fillStyle='#fff4d2';ctx.strokeStyle='#2a1238';ctx.lineWidth=3;
 ctx.font='900 28px sans-serif';ctx.textAlign='center';ctx.strokeText(text,0,0);ctx.fillText(text,0,0);ctx.restore();
}

/** Poses come from the atlas. Skill marks, stamps and the search frame are drawn here. */
export function paintMiaoSkill(ctx:CanvasRenderingContext2D,action:EnemyAction,progress:number,reduced:boolean,phase:'windup'|'impact',board:Board,cells:readonly {row:number;col:number}[],bossPhase:1|2):void {
 const t=Math.max(0,Math.min(1,progress)),p=reduced?1:t;
 ctx.save();ctx.beginPath();ctx.rect(8,43,374,689);ctx.clip();
 if(action==='normal'&&bossPhase===1){
  tag(ctx,195,220,MIAO_DIALOGUE.math);
 }else if(action==='stamp'){
  ctx.save();ctx.translate(195,230);ctx.rotate(-.2);ctx.strokeStyle='#d21f2a';ctx.lineWidth=8;ctx.beginPath();ctx.arc(0,0,54+p*8,0,Math.PI*2);ctx.stroke();
  ctx.font='900 28px sans-serif';ctx.fillStyle='#d21f2a';ctx.textAlign='center';ctx.fillText('退件',0,10);ctx.restore();
 }else if(action==='audit'||action==='applause'){
  for(const cell of cells){const x=45+cell.col*60,y=458+cell.row*60;ctx.strokeStyle=action==='audit'?'#ffd76a':'#ff8ad8';ctx.lineWidth=3;ctx.strokeRect(x-22,y-22,44,44);}
 }else if(action==='formula'){
  ctx.fillStyle='rgba(255,248,230,.92)';ctx.fillRect(70,150,250,120);ctx.strokeStyle='#2a1238';ctx.strokeRect(70,150,250,120);
  ctx.fillStyle='#2a1238';ctx.font='700 16px sans-serif';ctx.textAlign='center';ctx.fillText(MIAO_DIALOGUE.formula,195,210);
 }else if(action==='normal'){
  for(let i=0;i<5;i++){ctx.fillStyle='#d7b0ff';ctx.fillRect(150+i*18,250-(40+Math.sin(p*6+i)*18),10,40);}
 }else if(action==='leopard'){
  ctx.beginPath();ctx.fillStyle='#e7b04a';ctx.arc(195,240+p*30,28,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#2a1238';ctx.beginPath();ctx.arc(195,240+p*30,10,0,Math.PI*2);ctx.fill();
 }else if(action==='google'){
  ctx.strokeStyle='#d7b0ff';ctx.lineWidth=4;ctx.strokeRect(60,180,270,70);ctx.fillStyle='#fff';ctx.font='900 22px sans-serif';ctx.textAlign='center';ctx.fillText(MIAO_DIALOGUE.google,195,224);
  if(phase==='impact')board.cells.forEach((line,row)=>line.forEach((_,col)=>{ctx.fillStyle='rgba(215,176,255,.35)';ctx.fillRect(33+col*60,446+row*60,48,8);}));
 }
 ctx.restore();
}
