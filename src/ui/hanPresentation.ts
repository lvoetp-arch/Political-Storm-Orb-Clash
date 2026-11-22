import type {Battle,EnemyAction} from '../core/battle/round';
import type {Board} from '../core/board';

export type HanImages={
  rally:HTMLImageElement;
  hall:HTMLImageElement;
  background:HTMLImageElement;
  chamber:HTMLImageElement;
  actions:HTMLImageElement;
  expressions:HTMLImageElement;
  props:HTMLImageElement;
};
let cache=new WeakMap<HTMLImageElement,Map<number,HTMLCanvasElement>>();
export function clearHanCache():void {cache=new WeakMap();}

/** Expressions stay 3×2. Actions and props are 3×3. Text stays out of the pictures. */
export function hanFrame(image:HTMLImageElement,index:number,rows=2):HTMLCanvasElement|null {
  if(!image.complete||!image.naturalWidth)return null;
  const key=index+rows*100;
  let frames=cache.get(image);if(!frames){frames=new Map();cache.set(image,frames);}if(frames.has(key))return frames.get(key)!;
  const w=image.naturalWidth/3,h=image.naturalHeight/rows,sx=Math.round((index%3)*w),sy=Math.round(Math.floor(index/3)*h);
  const sw=Math.max(1,Math.round(w)),sh=Math.max(1,Math.round(h)),canvas=document.createElement('canvas');canvas.width=sw;canvas.height=sh;
  const ctx=canvas.getContext('2d');if(!ctx)return null;
  ctx.drawImage(image,sx,sy,sw,sh,0,0,sw,sh);
  frames.set(key,canvas);return canvas;
}

/** Sheet order: bottle, moon, knee, fortune, gavel, ink, ambush, bull, rally win. */
export function hanActionFrame(action:EnemyAction,phase:1|2):number {
  if(action==='moon')return 1;
  if(action==='knee')return 2;
  if(action==='fortune')return 3;
  if(action==='ink')return 5;
  if(action==='ambush')return 6;
  if(action==='bull')return 7;
  if(action==='normal'&&phase===2)return 4;
  return 0;
}

/** Calm, shout, angry, surprised, smirk, determined. */
export function hanExpressionFrame(phase:1|2,action:EnemyAction):number {
  if(action==='ambush')return 3;
  if(action==='knee')return 2;
  if(action==='ink')return 4;
  if(action==='moon')return 0;
  if(action==='fortune'||(action==='normal'&&phase===1))return 1;
  return 5;
}

/** Idle keeps the standing portrait. A skill first shows its face, then its pose. */
export function hanPortrait(images:HanImages,battle:Battle,action:EnemyAction='none',acting=false,moment:'idle'|'windup'|'impact'='idle'):HTMLCanvasElement|HTMLImageElement|null {
  const live=battle.phase===2?images.hall:images.rally;
  if(battle.outcome==='won')return battle.phase===2?hanFrame(images.expressions,4)??live:hanFrame(images.actions,8,3)??live;
  if(battle.outcome!=='playing'||!acting)return live;
  if(moment==='impact')return hanFrame(images.actions,hanActionFrame(action,battle.phase),3)??live;
  return hanFrame(images.expressions,hanExpressionFrame(battle.phase,action))??live;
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
    if(w&&h){
      const sy=h*.05,sh=h*.78,dw=248,dh=dw*sh/w;
      ctx.drawImage(source,0,sy,w,sh,(390-dw)/2,42,dw,dh);
    }
  }else if(moment==='impact'){
    ctx.beginPath();ctx.rect(0,40,390,384);ctx.clip();
    paintFitted(ctx,source,8,46+Math.sin(now/140)*5,374,368,'bottom');
  }else{
    ctx.beginPath();ctx.rect(0,44,390,230);ctx.clip();
    paintFitted(ctx,source,48,46,294,220,'center');
  }
  ctx.restore();
}

function prop(ctx:CanvasRenderingContext2D,image:HTMLImageElement,index:number,x:number,y:number,size:number){
  const frame=hanFrame(image,index,3);if(frame)ctx.drawImage(frame,x-size/2,y-size/2,size,size);
}

/** The pose stays on the character. Props travel from his hands onto the marked cells. */
export function paintHanSkill(ctx:CanvasRenderingContext2D,images:HanImages,action:EnemyAction,progress:number,reduced:boolean,phase:'windup'|'impact',_board:Board,cells:readonly {row:number;col:number}[],bossPhase:1|2):void {
  const t=Math.max(0,Math.min(1,progress)),p=reduced?1:t;
  ctx.save();ctx.beginPath();ctx.rect(8,40,374,700);ctx.clip();
  const travel=phase==='impact'?p:p*.4;
  const fly=(index:number,x:number,y:number,size:number)=>{
    prop(ctx,images.props,index,195+(x-195)*travel,210+(y-210)*travel,size);
  };
  if(action==='normal'&&bossPhase===1){
    prop(ctx,images.props,0,72,188,118);
  }else if(action==='moon'){
    prop(ctx,images.props,2,300,128+Math.sin(p*6)*8,96);
    for(const cell of cells)fly(2,45+cell.col*60,458+cell.row*60,40);
  }else if(action==='knee'){
    prop(ctx,images.props,8,195,500,86+p*20);
  }else if(action==='fortune'){
    for(const cell of cells)fly(3,45+cell.col*60,458+cell.row*60,46);
  }else if(action==='normal'){
    prop(ctx,images.props,8,195,500,70+p*16);
  }else if(action==='ambush'){
    const y=phase==='windup'?18+p*70:96;
    prop(ctx,images.props,6,318,y,64);
  }else if(action==='ink'){
    for(const cell of cells)fly(5,45+cell.col*60,458+cell.row*60,44);
  }else if(action==='bull'){
    const x=phase==='windup'?30+p*140:80+p*180;
    prop(ctx,images.props,7,x,530,120);
  }
  ctx.restore();
}

export function paintHanIngot(ctx:CanvasRenderingContext2D,images:HanImages,x:number,y:number,r:number):void {
  prop(ctx,images.props,3,x,y,r*2.1);
}

export function hanAvatarSource(width:number,height:number):[number,number,number,number] {
  const tall=height>width*1.15,side=Math.min(width,height)*(tall?.5:.62);
  return [tall?width*.24:(width-side)/2,height*(tall?.08:.04),side,side];
}

export function paintHanSeal(ctx:CanvasRenderingContext2D,x:number,y:number):void {
  ctx.save();ctx.translate(x,y);ctx.strokeStyle='#1d3f86';ctx.fillStyle='rgba(29,63,134,.82)';ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(0,0,11,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='900 9px sans-serif';ctx.textAlign='center';ctx.fillText('墨',0,3);ctx.restore();
}
