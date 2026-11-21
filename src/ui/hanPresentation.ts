import type {Battle,EnemyAction} from '../core/battle/round';
import type {Board} from '../core/board';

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
  if(action==='bull'||action==='ambush')return 5;
  if((action==='normal'&&phase===2)||action==='ink')return 4;
  return 0;
}

let expressionBeat=0;
let expressionBeatAt=0;
function expressionFrame(battle:Battle,action:EnemyAction,acting:boolean,now:number):number {
  if(!acting){
    if(expressionBeatAt===0)expressionBeatAt=now;
    if(now-expressionBeatAt>1100){expressionBeatAt=now;expressionBeat=(expressionBeat+1)%3;}
    return (battle.phase===2?3:0)+expressionBeat;
  }
  if(action==='ambush')return 3;
  if(action==='knee')return 2;
  if(battle.phase===2)return 5;
  return 1;
}

/** Idle cycles the expression sheet. Windup shows that skill's face, impact shows its pose. */
export function hanPortrait(images:HanImages,battle:Battle,action:EnemyAction='none',acting=false,moment:'idle'|'windup'|'impact'='idle',now=0):HTMLCanvasElement|HTMLImageElement|null {
  const live=battle.phase===2?images.hall:images.rally;
  if(battle.outcome!=='playing')return live;
  if(acting&&moment==='impact')return hanFrame(images.actions,actionFrame(action,battle.phase))??live;
  return hanFrame(images.expressions,expressionFrame(battle,action,acting,now))??live;
}

const boxes=new WeakMap<HTMLCanvasElement,{x:number;y:number;w:number;h:number}>();
function opaqueBox(frame:HTMLCanvasElement):{x:number;y:number;w:number;h:number} {
  const cached=boxes.get(frame);if(cached)return cached;
  const ctx=frame.getContext('2d');
  const fallback={x:0,y:0,w:frame.width,h:frame.height};
  if(!ctx)return fallback;
  const data=ctx.getImageData(0,0,frame.width,frame.height).data;
  let minX=frame.width,minY=frame.height,maxX=0,maxY=0;
  for(let y=0;y<frame.height;y++)for(let x=0;x<frame.width;x++){
    if(data[(y*frame.width+x)*4+3]!>24){if(x<minX)minX=x;if(y<minY)minY=y;if(x>maxX)maxX=x;if(y>maxY)maxY=y;}
  }
  const box=maxX<minX?fallback:{x:minX,y:minY,w:maxX-minX+1,h:maxY-minY+1};
  boxes.set(frame,box);return box;
}

function paintFitted(ctx:CanvasRenderingContext2D,source:HTMLCanvasElement|HTMLImageElement,x:number,y:number,w:number,h:number,align:'center'|'bottom'):void {
  const sw=source instanceof HTMLImageElement?source.naturalWidth:source.width;
  const sh=source instanceof HTMLImageElement?source.naturalHeight:source.height;
  if(!sw||!sh)return;
  const crop=source instanceof HTMLCanvasElement?opaqueBox(source):{x:0,y:0,w:sw,h:sh};
  const scale=Math.min(w/crop.w,h/crop.h);
  const dw=crop.w*scale,dh=crop.h*scale;
  const dx=x+(w-dw)/2,dy=align==='bottom'?y+h-dh:y+(h-dh)/2;
  ctx.drawImage(source,crop.x,crop.y,crop.w,crop.h,dx,dy,dw,dh);
}

export function paintHanPortrait(ctx:CanvasRenderingContext2D,images:HanImages,battle:Battle,action:EnemyAction,acting:boolean,now:number,moment:'idle'|'windup'|'impact'):void {
  const source=hanPortrait(images,battle,action,acting,moment,now);if(!source)return;
  ctx.save();
  if(moment==='impact'){
    ctx.beginPath();ctx.rect(0,40,390,384);ctx.clip();
    const bob=Math.sin(now/140)*5;
    paintFitted(ctx,source,8,46+bob,374,368,'bottom');
  }else{
    ctx.beginPath();ctx.rect(0,44,390,230);ctx.clip();
    paintFitted(ctx,source,48,46,294,220,'center');
  }
  ctx.restore();
}

function prop(ctx:CanvasRenderingContext2D,image:HTMLImageElement,index:number,x:number,y:number,size:number){
  const frame=hanFrame(image,index);if(frame)ctx.drawImage(frame,x-size/2,y-size/2,size,size);
}

/** The pose stays on the character. Props travel from his hands onto the marked cells. */
export function paintHanSkill(ctx:CanvasRenderingContext2D,images:HanImages,action:EnemyAction,progress:number,reduced:boolean,phase:'windup'|'impact',_board:Board,cells:readonly {row:number;col:number}[],bossPhase:1|2):void {
  const t=Math.max(0,Math.min(1,progress)),p=reduced?1:t;
  ctx.save();ctx.beginPath();ctx.rect(8,40,374,700);ctx.clip();
  const travel=phase==='impact'?p:p*.4;
  const fly=(index:number,x:number,y:number,size:number)=>{
    prop(ctx,images.props,index,195+(x-195)*travel,210+(y-210)*travel,size);
  };
  ctx.strokeStyle='#ffe39c';ctx.lineWidth=2;ctx.shadowColor='#f0b429';ctx.shadowBlur=reduced?0:12;
  if(action==='normal'&&bossPhase===1){
    const center=phase==='windup'?360:470;
    for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(195,center+i*16+p*18,24+i*14,8+i*2,0,0,Math.PI*2);ctx.stroke();}
  }else if(action==='moon'){
    prop(ctx,images.props,2,250,120+Math.sin(p*6)*10,120);
    for(const cell of cells)fly(2,45+cell.col*60,458+cell.row*60,42);
  }else if(action==='knee'){
    ctx.save();ctx.translate(195,430);ctx.rotate(-.5+p*1.1);ctx.strokeStyle='#ff5a6a';ctx.lineWidth=7;ctx.beginPath();ctx.arc(0,0,70,0,Math.PI*1.5);ctx.stroke();ctx.restore();
  }else if(action==='fortune'){
    for(const cell of cells)fly(3,45+cell.col*60,458+cell.row*60,48);
  }else if(action==='normal'){
    const center=phase==='windup'?340:460;
    for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(195,center+i*16+p*18,26+i*14,8+i*2,0,0,Math.PI*2);ctx.stroke();}
  }else if(action==='ambush'){
    const y=90+p*280;
    ctx.fillStyle='#ff7ad1';ctx.beginPath();ctx.ellipse(195,y,48,32,0,0,Math.PI*2);ctx.fill();
  }else if(action==='ink'){
    for(const cell of cells)fly(5,45+cell.col*60,458+cell.row*60,46);
  }else if(action==='bull'){
    prop(ctx,images.props,3,80+p*220,300,86);
    ctx.strokeStyle='#e2b657';ctx.lineWidth=5;
    for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(20,430+i*36);ctx.lineTo(20+p*340,448+i*36);ctx.stroke();}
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
