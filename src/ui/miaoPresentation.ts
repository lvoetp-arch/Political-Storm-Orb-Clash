import type {Battle,EnemyAction} from '../core/battle/round';
import type {Board} from '../core/board';

export type MiaoImages={inquiry:HTMLImageElement;stream:HTMLImageElement;actions:HTMLImageElement;props:HTMLImageElement;background:HTMLImageElement;streamRoom:HTMLImageElement};
let cache=new WeakMap<HTMLImageElement,Map<number,HTMLCanvasElement>>();
export function clearMiaoCache():void {cache=new WeakMap();}

/** Slice a uniform grid. Actions are 3×4; props are 3×3. */
export function miaoFrame(image:HTMLImageElement,index:number,cols=3,rows=4):HTMLCanvasElement|null {
 if(!image.complete||!image.naturalWidth)return null;
 const key=index+cols*100+rows*1000;
 let frames=cache.get(image);if(!frames){frames=new Map();cache.set(image,frames);}if(frames.has(key))return frames.get(key)!;
 const w=image.naturalWidth/cols,h=image.naturalHeight/rows,sx=Math.round((index%cols)*w),sy=Math.round(Math.floor(index/cols)*h);
 const sw=Math.max(1,Math.round(w)),sh=Math.max(1,Math.round(h)),canvas=document.createElement('canvas');canvas.width=sw;canvas.height=sh;
 const ctx=canvas.getContext('2d');if(!ctx)return null;
 ctx.drawImage(image,sx,sy,sw,sh,0,0,sw,sh);
 frames.set(key,canvas);return canvas;
}

/** Sheet order: math, stamp, audit, formula, suit win, suit loss, lecture, leopard, applause, search, stream win, stream loss. Null keeps the phase portrait. */
export function miaoActionFrame(phase:1|2,outcome:Battle['outcome'],action:EnemyAction,acting:boolean):number|null {
 if(outcome==='won')return phase===2?10:4;
 if(outcome==='lost')return phase===2?11:5;
 if(!acting)return phase===2?7:null;
 if(action==='stamp')return 1;
 if(action==='audit')return 2;
 if(action==='formula')return 3;
 if(action==='applause')return 8;
 if(action==='google')return 9;
 if(action==='leopard')return 7;
 if(action==='normal')return phase===2?6:0;
 return phase===2?7:null;
}

export function miaoPortrait(images:MiaoImages,battle:Battle,action:EnemyAction='none',acting=false):HTMLCanvasElement|HTMLImageElement|null {
 const live=battle.phase===2?images.stream:images.inquiry;
 const index=miaoActionFrame(battle.phase,battle.outcome,action,acting);
 return index==null?live:miaoFrame(images.actions,index)??live;
}

export function paintMiaoPortrait(ctx:CanvasRenderingContext2D,images:MiaoImages,battle:Battle,action:EnemyAction,acting:boolean):void {
 const source=miaoPortrait(images,battle,action,acting);if(!source)return;
 ctx.save();ctx.beginPath();ctx.rect(0,43,390,282);ctx.clip();
 const w=source instanceof HTMLImageElement?source.naturalWidth:source.width,h=source instanceof HTMLImageElement?source.naturalHeight:source.height;
 if(!w||!h){ctx.restore();return;}
 if(h>w*1.15){
  const sy=h*.03,sh=h*.64,dw=292,dh=dw*sh/w;
  ctx.drawImage(source,0,sy,w,sh,(390-dw)/2,44,dw,dh);
 }else{
  const dw=300,dh=dw*h/w;
  ctx.drawImage(source,0,0,w,h,(390-dw)/2,48,dw,dh);
 }
 ctx.restore();
}

function tag(ctx:CanvasRenderingContext2D,x:number,y:number,text:string,color='#2a1238'){
 ctx.save();ctx.translate(x,y);ctx.font='900 22px sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#fffaf0';ctx.strokeText(text,0,0);ctx.fillStyle=color;ctx.fillText(text,0,0);ctx.restore();
}

function prop(ctx:CanvasRenderingContext2D,image:HTMLImageElement,index:number,x:number,y:number,size:number){
 const frame=miaoFrame(image,index,3,3);if(frame)ctx.drawImage(frame,x-size/2,y-size/2,size,size);
}

/** Poses come from the transparent sheet. Skill marks come from the prop sheet. */
export function paintMiaoSkill(ctx:CanvasRenderingContext2D,images:MiaoImages,action:EnemyAction,progress:number,reduced:boolean,phase:'windup'|'impact',board:Board,cells:readonly {row:number;col:number}[],bossPhase:1|2):void {
 const t=Math.max(0,Math.min(1,progress)),p=reduced?1:t;
 ctx.save();ctx.beginPath();ctx.rect(8,43,374,689);ctx.clip();
 if(action==='normal'&&bossPhase===1){
  prop(ctx,images.props,0,196,214,96);tag(ctx,196,222,'1+1=?');
 }else if(action==='stamp'){
  ctx.save();ctx.translate(86,198);ctx.rotate(-.22);prop(ctx,images.props,1,0,0,72+p*8);tag(ctx,0,8,'退件','#d21f2a');ctx.restore();
 }else if(action==='audit'){
  prop(ctx,images.props,8,84,198,64);
  for(const cell of cells)prop(ctx,images.props,2,45+cell.col*60,458+cell.row*60,44);
 }else if(action==='formula'){
  prop(ctx,images.props,0,196,214,108);tag(ctx,196,222,'填空');
 }else if(action==='normal'){
  prop(ctx,images.props,3,86,198,78);tag(ctx,86,206,'35:00','#4b2a86');prop(ctx,images.props,7,304,214,64);
 }else if(action==='leopard'){
  prop(ctx,images.props,4,78+p*230,520+Math.sin(p*8)*8,72);
 }else if(action==='applause'){
  prop(ctx,images.props,6,84,198,64);
  for(const cell of cells)prop(ctx,images.props,6,45+cell.col*60,458+cell.row*60,34);
 }else if(action==='google'){
  prop(ctx,images.props,5,196,214,150);
  if(phase==='impact')board.cells.forEach((line,row)=>line.forEach((_,col)=>{ctx.fillStyle='rgba(215,176,255,.35)';ctx.fillRect(33+col*60,446+row*60,48,8);}));
 }
 ctx.restore();
}

export function miaoAvatarSource(width:number,height:number):[number,number,number,number] {
 const tall=height>width*1.15,side=Math.min(width,height)*(tall?.55:.72);
 return [tall?width*.2:(width-side)/2,height*.03,side,side];
}
