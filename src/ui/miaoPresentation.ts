import type {Battle,EnemyAction} from '../core/battle/round';
import type {Board} from '../core/board';

export type MiaoImages={inquiry:HTMLImageElement;stream:HTMLImageElement;actions:HTMLImageElement;background:HTMLImageElement};
let cache=new WeakMap<HTMLImageElement,Map<number,HTMLCanvasElement>>();
export function clearMiaoCache():void {cache=new WeakMap();}

/** The delivered action sheet is a 3×3 grid. Each cell's flat panel is removed so the pose sits on the stage. */
export function miaoFrame(image:HTMLImageElement,index:number):HTMLCanvasElement|null {
 if(!image.complete||!image.naturalWidth)return null;
 let frames=cache.get(image);if(!frames){frames=new Map();cache.set(image,frames);}if(frames.has(index))return frames.get(index)!;
 const w=image.naturalWidth/3,h=image.naturalHeight/3,canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(w));canvas.height=Math.max(1,Math.round(h));
 const ctx=canvas.getContext('2d');if(!ctx)return null;
 ctx.drawImage(image,(index%3)*w,Math.floor(index/3)*h,w,h,0,0,canvas.width,canvas.height);
 clearPanel(ctx,canvas.width,canvas.height);
 frames.set(index,canvas);return canvas;
}

function clearPanel(ctx:CanvasRenderingContext2D,w:number,h:number):void {
 const img=ctx.getImageData(0,0,w,h),d=img.data;
 const corners=[0,(w-1)*4,((h-1)*w)*4,(((h-1)*w)+(w-1))*4];
 let br=0,bg=0,bb=0;for(const o of corners){br+=d[o]??0;bg+=d[o+1]??0;bb+=d[o+2]??0;}
 br/=4;bg/=4;bb/=4;
 const lum=(o:number)=>((d[o]??0)*.3)+((d[o+1]??0)*.59)+((d[o+2]??0)*.11);
 const flat=(x:number,y:number)=>{
  let min=255,max=0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=w||yy>=h)continue;
   const value=lum((yy*w+xx)*4);if(value<min)min=value;if(value>max)max=value;
  }
  return max-min<26;
 };
 const seen=new Uint8Array(w*h),queue:number[]=[];
 const near=(x:number,y:number)=>{
  const o=(y*w+x)*4,r=d[o]??0,g=d[o+1]??0,b=d[o+2]??0;
  return Math.abs(r-br)+Math.abs(g-bg)+Math.abs(b-bb)<96&&r<115&&g<85&&b<155&&g<b+8&&flat(x,y);
 };
 const push=(x:number,y:number)=>{
  if(x<0||y<0||x>=w||y>=h)return;
  const i=y*w+x;if(seen[i]||!near(x,y))return;
  seen[i]=1;queue.push(i);
 };
 for(let x=0;x<w;x++){push(x,0);push(x,h-1);}
 for(let y=0;y<h;y++){push(0,y);push(w-1,y);}
 while(queue.length){
  const i=queue.pop()!;
  d[i*4+3]=0;
  const x=i%w,y=Math.floor(i/w);
  push(x-1,y);push(x+1,y);push(x,y-1);push(x,y+1);
 }
 ctx.putImageData(img,0,0);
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
 if(acting&&source instanceof HTMLCanvasElement){
  const box=opaqueBox(source);
  const raised=action==='applause';
  const frame=raised?{x:78,y:40,w:250,h:150}:{x:24,y:52,w:342,h:236};
  const scale=Math.min(frame.w/box.w,frame.h/box.h);
  const dw=box.w*scale,dh=box.h*scale;
  ctx.drawImage(source,box.x,box.y,box.w,box.h,frame.x+(frame.w-dw)/2,raised?frame.y:frame.y+(frame.h-dh)/2,dw,dh);
 }else{
  const width=310;
  ctx.drawImage(source,0,0,w,h,(390-width)/2,48,width,width*h/w);
 }
 ctx.restore();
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
  if((data[(y*frame.width+x)*4+3]??0)>24){if(x<minX)minX=x;if(y<minY)minY=y;if(x>maxX)maxX=x;if(y>maxY)maxY=y;}
 }
 const box=maxX<minX?fallback:{x:minX,y:minY,w:maxX-minX+1,h:maxY-minY+1};
 boxes.set(frame,box);return box;
}

function paintStamp(ctx:CanvasRenderingContext2D,x:number,y:number,scale:number):void {
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.rotate(-.25);
 ctx.fillStyle='#b1121c';ctx.beginPath();ctx.ellipse(0,-18,16,10,0,0,Math.PI*2);ctx.fill();
 ctx.fillRect(-10,-18,20,16);
 ctx.strokeStyle='#7a0c14';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,8,22,0,Math.PI*2);ctx.stroke();
 ctx.restore();
}

function paintGlass(ctx:CanvasRenderingContext2D,x:number,y:number):void {
 ctx.save();ctx.translate(x,y);
 ctx.strokeStyle='#d7e7ff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,16,0,Math.PI*2);ctx.stroke();
 ctx.beginPath();ctx.moveTo(12,12);ctx.lineTo(24,26);ctx.stroke();
 ctx.restore();
}

function paintCat(ctx:CanvasRenderingContext2D,x:number,y:number,p:number):void {
 ctx.save();ctx.translate(x,y);ctx.scale(1.7,1.7);
 ctx.strokeStyle='rgba(255,214,120,.55)';ctx.lineWidth=3;
 for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-70-i*16, -6+i*8);ctx.lineTo(-40,0);ctx.stroke();}
 ctx.fillStyle='#e2a13a';ctx.strokeStyle='#5c3a12';ctx.lineWidth=3;
 ctx.beginPath();ctx.moveTo(-48,2);ctx.quadraticCurveTo(-78,-18-Math.sin(p*12)*6,-62,14);ctx.stroke();
 ctx.beginPath();ctx.ellipse(-6,2,46,22,0,0,Math.PI*2);ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.ellipse(36,-8,22,16,.2,0,Math.PI*2);ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.ellipse(54,0,12,8,0,0,Math.PI*2);ctx.fill();ctx.stroke();
 ctx.fillStyle='#e2a13a';
 ctx.beginPath();ctx.moveTo(24,-16);ctx.lineTo(20,-34);ctx.lineTo(36,-14);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.moveTo(36,-16);ctx.lineTo(44,-34);ctx.lineTo(50,-12);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='#fff6e4';ctx.beginPath();ctx.ellipse(56,2,8,6,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#5c3a12';ctx.beginPath();ctx.arc(46,-8,2.4,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#3a2410';
 for(const [sx,sy] of [[-28,-4],[-8,6],[10,-2],[22,8],[-18,8]] as const){ctx.beginPath();ctx.ellipse(sx,sy,5,3,0,0,Math.PI*2);ctx.fill();}
 ctx.strokeStyle='#5c3a12';ctx.lineWidth=5;ctx.lineCap='round';
 for(const [lx,step] of [[-30,0],[-8,1],[12,0],[30,1]] as const){
  const lift=Math.max(0,Math.sin(p*14+step*Math.PI))*10;
  ctx.beginPath();ctx.moveTo(lx,16);ctx.lineTo(lx+8,34-lift);ctx.stroke();
 }
 ctx.restore();
}

/** The pose is the character. These marks travel onto the board and do not reprint the skill card. */
export function paintMiaoSkill(ctx:CanvasRenderingContext2D,action:EnemyAction,progress:number,reduced:boolean,phase:'windup'|'impact',board:Board,cells:readonly {row:number;col:number}[],bossPhase:1|2):void {
 const t=Math.max(0,Math.min(1,progress)),p=reduced?1:t;
 ctx.save();ctx.beginPath();ctx.rect(8,40,374,700);ctx.clip();
 const travel=phase==='impact'?p:p*.35;
 if(action==='normal'&&bossPhase===1){
  ctx.strokeStyle='#ffe39c';ctx.lineWidth=2;
  const center=phase==='windup'?214:250;
  for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(195,center+i*16+p*16,24+i*12,8,0,0,Math.PI*2);ctx.stroke();}
 }else if(action==='stamp'){
  paintStamp(ctx,195,phase==='windup'?150+p*30:180+p*220,1);
 }else if(action==='audit'){
  for(const cell of cells){const x=45+cell.col*60,y=458+cell.row*60;paintGlass(ctx,195+(x-195)*travel,180+(y-180)*travel);}
 }else if(action==='applause'){
  ctx.fillStyle='#ff4f93';ctx.strokeStyle='#fff';ctx.lineWidth=2;
  cells.forEach((cell,i)=>{
   const x=45+cell.col*60,y=458+cell.row*60;
   const hx=168+(x-168)*travel,hy=168+(y-168)*travel-Math.sin(i+p*4)*6;
   ctx.beginPath();ctx.moveTo(hx,hy-12);ctx.bezierCurveTo(hx-16,hy-26,hx-22,hy-4,hx,hy+12);ctx.bezierCurveTo(hx+22,hy-4,hx+16,hy-26,hx,hy-12);ctx.fill();ctx.stroke();
  });
 }else if(action==='formula'){
  for(const cell of cells){const x=45+cell.col*60,y=458+cell.row*60,kind=board.cells[cell.row]?.[cell.col];if(kind&&kind!=='OBSTACLE'){ctx.globalAlpha=.85;ctx.fillStyle='#fff4c8';ctx.beginPath();ctx.arc(195+(x-195)*travel,200+(y-200)*travel,8,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}}
 }else if(action==='normal'){
  ctx.strokeStyle='#d7b0ff';ctx.lineWidth=3;
  for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(195,210,18+i*16+p*10,-.8,.8);ctx.stroke();}
 }else if(action==='leopard'){
  paintCat(ctx,phase==='windup'?-70+p*180:90+p*250,590,p);
 }else if(action==='google'){
  const order=['#3ecf4a','#4aa3ff','#ffe14a','#b06bff','#ff5fa2','#ff6a3a'];
  board.cells.forEach((line,row)=>line.forEach((_,col)=>{
   const x=33+col*60,y=446+row*60;
   ctx.fillStyle=order[col%order.length]!;
   ctx.globalAlpha=phase==='impact'?.55:.25;
   ctx.fillRect(x,y+(1-travel)*18,48,8);
  }));
 }
 ctx.restore();
}
