import type {Battle,EnemyAction} from '../core/battle/round';
import type {Board} from '../core/board';
import {HAN_DIALOGUE} from '../content/hanArt';

export type HanImages={
  rally:HTMLImageElement;
  hall:HTMLImageElement;
  background:HTMLImageElement;
  actions:HTMLImageElement;
  expressions:HTMLImageElement;
  props:HTMLImageElement;
};
let cache=new WeakMap<HTMLImageElement,Map<number,HTMLCanvasElement>>();
export function clearHanCache():void {cache=new WeakMap();}

/** The sheets are 3 columns by 2 rows. Text stays out of the pictures. */
export function hanFrame(image:HTMLImageElement,index:number):HTMLCanvasElement|null {
  if(!image.complete||!image.naturalWidth)return null;
  let frames=cache.get(image);if(!frames){frames=new Map();cache.set(image,frames);}if(frames.has(index))return frames.get(index)!;
  const w=image.naturalWidth/3,h=image.naturalHeight/2,canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(w));canvas.height=Math.max(1,Math.round(h));
  const ctx=canvas.getContext('2d');if(!ctx)return null;
  ctx.drawImage(image,(index%3)*w,Math.floor(index/3)*h,w,h,0,0,canvas.width,canvas.height);
  frames.set(index,canvas);return canvas;
}

function actionFrame(action:EnemyAction,phase:1|2):number {
  if(action==='moon')return 1;
  if(action==='knee')return 2;
  if(action==='fortune')return 3;
  if(action==='bull')return 5;
  if(action==='normal'&&phase===2)return 4;
  if(action==='ambush')return 3;
  if(action==='ink')return 5;
  return phase===2?4:0;
}

export function hanPortrait(images:HanImages,battle:Battle,action:EnemyAction='none',acting=false):HTMLCanvasElement|HTMLImageElement|null {
  const live=battle.phase===2?images.hall:images.rally;
  if(!acting||battle.outcome!=='playing')return live;
  if(action==='ambush')return hanFrame(images.expressions,3)??live;
  if(action==='ink')return hanFrame(images.expressions,2)??live;
  return hanFrame(images.actions,actionFrame(action,battle.phase))??live;
}

export function paintHanPortrait(ctx:CanvasRenderingContext2D,images:HanImages,battle:Battle,action:EnemyAction,acting:boolean):void {
  const source=hanPortrait(images,battle,action,acting);if(!source)return;
  ctx.save();ctx.beginPath();ctx.rect(0,43,390,282);ctx.clip();
  const w=source instanceof HTMLImageElement?source.naturalWidth:source.width;
  const h=source instanceof HTMLImageElement?source.naturalHeight:source.height;
  if(!w||!h){ctx.restore();return;}
  const width=acting?334:310;
  const height=width*h/w;
  const bob=acting?Math.sin(performance.now()/140)*6:0;
  ctx.drawImage(source,0,0,w,h,(390-width)/2,36+bob,width,height);
  ctx.restore();
}

function prop(ctx:CanvasRenderingContext2D,image:HTMLImageElement,index:number,x:number,y:number,size:number){
  const frame=hanFrame(image,index);if(frame)ctx.drawImage(frame,x-size/2,y-size/2,size,size);
}

function tag(ctx:CanvasRenderingContext2D,x:number,y:number,text:string,fill='#fff4d2'){
  ctx.save();ctx.translate(x,y);ctx.fillStyle=fill;ctx.strokeStyle='#1a1030';ctx.lineWidth=4;
  ctx.font='900 26px sans-serif';ctx.textAlign='center';ctx.strokeText(text,0,0);ctx.fillText(text,0,0);ctx.restore();
}

/** Poses come from the action sheet. Props travel onto the marked cells. */
export function paintHanSkill(ctx:CanvasRenderingContext2D,images:HanImages,action:EnemyAction,progress:number,reduced:boolean,phase:'windup'|'impact',_board:Board,cells:readonly {row:number;col:number}[],bossPhase:1|2):void {
  const t=Math.max(0,Math.min(1,progress)),p=reduced?1:t;
  ctx.save();ctx.beginPath();ctx.rect(8,43,374,689);ctx.clip();
  const travel=phase==='impact'?p:p*.35;
  const fly=(index:number,x:number,y:number,size:number)=>{
    const fromX=195,fromY=250;
    prop(ctx,images.props,index,fromX+(x-fromX)*travel,fromY+(y-fromY)*travel,size);
  };
  if(action==='normal'&&bossPhase===1){
    tag(ctx,195,120,HAN_DIALOGUE.bottle);
    prop(ctx,images.props,0,150,250+p*20,70);
    prop(ctx,images.props,1,250,250+p*20,84);
  }else if(action==='moon'){
    tag(ctx,140,120,HAN_DIALOGUE.moon);
    prop(ctx,images.props,2,250,110+Math.sin(p*6)*8,96);
    for(const cell of cells)fly(2,45+cell.col*60,458+cell.row*60,36);
  }else if(action==='knee'){
    tag(ctx,195,130,HAN_DIALOGUE.knee,'#ffd0d0');
    ctx.save();ctx.translate(195,250);ctx.rotate(-.4+p*.8);ctx.strokeStyle='#ff5a6a';ctx.lineWidth=6;ctx.beginPath();ctx.arc(0,0,48,0,Math.PI*1.4);ctx.stroke();ctx.restore();
  }else if(action==='fortune'){
    tag(ctx,195,120,HAN_DIALOGUE.fortune,'#ffe27a');
    for(const cell of cells)fly(3,45+cell.col*60,458+cell.row*60,40);
  }else if(action==='normal'){
    tag(ctx,195,120,HAN_DIALOGUE.gavel);
    prop(ctx,images.props,4,210,230+Math.sin(p*8)*16,92);
  }else if(action==='ambush'){
    tag(ctx,195,120,HAN_DIALOGUE.ambush,'#ffd6ea');
    const y=150+p*40;
    ctx.fillStyle='#ff7ad1';ctx.beginPath();ctx.ellipse(195,y,34,26,0,0,Math.PI*2);ctx.fill();
  }else if(action==='ink'){
    tag(ctx,195,120,HAN_DIALOGUE.ink,'#d7e4ff');
    for(const cell of cells)fly(5,45+cell.col*60,458+cell.row*60,34);
  }else if(action==='bull'){
    tag(ctx,195,120,HAN_DIALOGUE.bull,'#ffe7a8');
    prop(ctx,images.props,3,120+p*150,240,70);
    ctx.strokeStyle='#e2b657';ctx.lineWidth=4;
    for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(40,200+i*28);ctx.lineTo(40+p*300,214+i*28);ctx.stroke();}
  }
  ctx.restore();
}

export function paintHanIngot(ctx:CanvasRenderingContext2D,images:HanImages,x:number,y:number,r:number):void {
  prop(ctx,images.props,3,x,y,r*2.1);
}

export function paintHanSeal(ctx:CanvasRenderingContext2D,x:number,y:number):void {
  ctx.save();ctx.translate(x,y);ctx.strokeStyle='#1d3f86';ctx.fillStyle='rgba(29,63,134,.82)';ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(0,0,11,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='900 9px sans-serif';ctx.textAlign='center';ctx.fillText('墨',0,3);ctx.restore();
}
