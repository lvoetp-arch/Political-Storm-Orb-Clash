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
  if(action==='bull')return 5;
  if((action==='normal'&&phase===2)||action==='ink')return 4;
  return 0;
}

function expressionFrame(battle:Battle,action:EnemyAction):number {
  if(action==='ambush')return 3;
  if(action==='knee')return 2;
  if(battle.phase===2)return 5;
  return 1;
}

/** Idle keeps the standing portrait. A skill first shows its face, then its pose. */
export function hanPortrait(images:HanImages,battle:Battle,action:EnemyAction='none',acting=false,moment:'idle'|'windup'|'impact'='idle'):HTMLCanvasElement|HTMLImageElement|null {
  const live=battle.phase===2?images.hall:images.rally;
  if(battle.outcome!=='playing'||!acting)return live;
  if(action==='ambush')return hanFrame(images.expressions,3)??live;
  if(moment==='impact')return hanFrame(images.actions,actionFrame(action,battle.phase))??live;
  return hanFrame(images.expressions,expressionFrame(battle,action))??live;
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
  const source=hanPortrait(images,battle,action,acting,moment);if(!source)return;
  ctx.save();
  if(!acting||moment==='idle'){
    ctx.beginPath();ctx.rect(0,43,390,282);ctx.clip();
    const w=source instanceof HTMLImageElement?source.naturalWidth:source.width;
    const h=source instanceof HTMLImageElement?source.naturalHeight:source.height;
    if(w&&h){const width=310;ctx.drawImage(source,0,0,w,h,(390-width)/2,48,width,width*h/w);}
  }else if(moment==='impact'&&action!=='ambush'){
    ctx.beginPath();ctx.rect(0,40,390,384);ctx.clip();
    paintFitted(ctx,source,8,46+Math.sin(now/140)*5,374,368,'bottom');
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
    const y=phase==='windup'?8+p*62:70+Math.sin(p*Math.PI)*-10;
    paintCamera(ctx,230,y,phase==='impact'?1.05:.9);
    if(phase==='impact'){
      ctx.fillStyle='#f3c7a2';ctx.strokeStyle='#8a5a3a';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(195,58,9+p*6,Math.PI,0);ctx.fill();ctx.stroke();
    }
  }else if(action==='ink'){
    for(const cell of cells)fly(5,45+cell.col*60,458+cell.row*60,46);
  }else if(action==='bull'){
    const x=phase==='windup'?20+p*120:90+p*140;
    paintOx(ctx,x,545,p);
    prop(ctx,images.props,4,x+96,500,78);
  }
  ctx.restore();
}

function paintCamera(ctx:CanvasRenderingContext2D,x:number,y:number,scale:number):void {
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  ctx.fillStyle='#242a33';ctx.strokeStyle='#0d1116';ctx.lineWidth=3;
  ctx.beginPath();ctx.roundRect(-34,-20,68,40,8);ctx.fill();ctx.stroke();
  ctx.fillStyle='#111418';ctx.beginPath();ctx.arc(12,0,14,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#8fd0ff';ctx.beginPath();ctx.arc(12,0,7,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#d5dbe3';ctx.fillRect(-24,-30,18,12);
  ctx.fillStyle='#e23b3b';ctx.beginPath();ctx.arc(-18,-6,4,0,Math.PI*2);ctx.fill();
  ctx.restore();
}

function paintOx(ctx:CanvasRenderingContext2D,x:number,y:number,p:number):void {
  ctx.save();ctx.translate(x,y);ctx.scale(1.45,1.45);
  ctx.strokeStyle='#5c3b10';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-50,-2);ctx.quadraticCurveTo(-74,-20,-66,10);ctx.stroke();
  ctx.fillStyle='#f6c14a';ctx.strokeStyle='#5c3b10';ctx.lineWidth=3;
  ctx.beginPath();ctx.ellipse(-8,0,50,28,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.ellipse(40,-12,24,18,.15,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.ellipse(62,-4,14,9,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle='#5c3b10';
  ctx.beginPath();ctx.arc(56,-4,1.7,0,Math.PI*2);ctx.arc(66,-4,1.7,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(46,-16,2.4,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#fff1c4';ctx.lineWidth=6;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(30,-26);ctx.quadraticCurveTo(16,-52,2,-34);ctx.stroke();
  ctx.beginPath();ctx.moveTo(44,-28);ctx.quadraticCurveTo(62,-56,80,-30);ctx.stroke();
  ctx.strokeStyle='#5c3b10';ctx.lineWidth=6;
  for(const [lx,step] of [[-36,0],[-14,1],[8,0],[28,1]] as const){
    const lift=Math.max(0,Math.sin(p*14+step*Math.PI))*14;
    ctx.beginPath();ctx.moveTo(lx,18);ctx.lineTo(lx+10,42-lift);ctx.stroke();
    ctx.beginPath();ctx.moveTo(lx+4,42-lift);ctx.lineTo(lx+16,42-lift);ctx.stroke();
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
