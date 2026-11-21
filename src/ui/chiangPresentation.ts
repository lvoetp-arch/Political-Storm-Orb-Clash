import type {Board} from '../core/board';
import type {EnemyAction} from '../core/battle/round';

/** Four columns by two rows, same uniform-cell sampling as 問世間 props. */
export const CHIANG_PROP_COLS=4;
export const CHIANG_PROP_ROWS=2;
const BALL=0,DOME=1,BUBBLES=2,BOOK=3,CROWD=4,SHIELD=5,PAPERS=6,CLIP=7;
let cache=new WeakMap<HTMLImageElement,Map<number,HTMLCanvasElement>>();
export function clearChiangPropCache():void {cache=new WeakMap();}

/** Crops one reference cell. No recoloring and no redraw of the source illustration. */
export function chiangFrame(image:HTMLImageElement,index:number):HTMLCanvasElement|null {
 if(!image.complete||!image.naturalWidth)return null;
 let frames=cache.get(image);if(!frames){frames=new Map();cache.set(image,frames);}if(frames.has(index))return frames.get(index)!;
 const w=image.naturalWidth/CHIANG_PROP_COLS,h=image.naturalHeight/CHIANG_PROP_ROWS,canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d');if(!ctx)return null;ctx.drawImage(image,(index%CHIANG_PROP_COLS)*w,Math.floor(index/CHIANG_PROP_COLS)*h,w,h,0,0,w,h);frames.set(index,canvas);return canvas;
}
function prop(ctx:CanvasRenderingContext2D,image:HTMLImageElement,index:number,x:number,y:number,size:number):void {
 const frame=chiangFrame(image,index);if(frame)ctx.drawImage(frame,x-size/2,y-size/2,size,size);
}
/**
 * Suit and crown portraits stay on their own layer.
 * Props travel across the portrait and the board, using the same wide clip as 問世間.
 */
export function paintChiangSkill(ctx:CanvasRenderingContext2D,propsImage:HTMLImageElement,action:EnemyAction,progress:number,reduced:boolean,phase:'windup'|'impact',battlePhase:1|2,board:Board):void {
 if(!['normal','heal','convert','charge','alarm'].includes(action))return;
 const p=reduced?1:Math.max(0,Math.min(1,progress));
 const suit=battlePhase!==2;
 ctx.save();ctx.beginPath();ctx.rect(8,43,374,689);ctx.clip();
 if(action==='normal'){
  const item=suit?BOOK:BALL;
  for(let i=0;i<5;i++) prop(ctx,propsImage,item,48+i*74,reduced?340:phase==='windup'?140+p*80+i*10:240+p*300,suit?76:62);
  if(!reduced&&phase==='impact'){ctx.strokeStyle='#9fd6ff';ctx.lineWidth=2;for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(195,430+i*34+p*16,36+i*16,9,0,0,Math.PI*2);ctx.stroke();}}
 }else if(action==='heal'){
  prop(ctx,propsImage,SHIELD,188,reduced?200:160+(phase==='impact'?(1-p)*24:p*16),reduced?250:210+(phase==='impact'?36:p*24));
  prop(ctx,propsImage,PAPERS,318,reduced?240:190+p*50,108);
 }else if(action==='convert'){
  if(phase==='windup'||reduced)prop(ctx,propsImage,BUBBLES,292,168,reduced?156:108+p*36);
  if(phase==='impact'||reduced){
   let shown=0;
   board.cells.forEach((line,row)=>line.forEach((kind,col)=>{
    if(!kind||(row+col)%2||shown++>7)return;
    const x=45+col*60,y=458+row*60,a=reduced?1:p;
    prop(ctx,propsImage,BUBBLES,292+(x-292)*a,168+(y-168)*a,86);
   }));
  }
 }else if(action==='charge'){
  prop(ctx,propsImage,CLIP,128,reduced?430:140+p*310,124);
  prop(ctx,propsImage,BOOK,276,reduced?360:110+p*230,96);
  if(suit)prop(ctx,propsImage,CROWD,195,reduced?560:500,210);
 }else{
  const y=phase==='windup'?(reduced?230:150+p*130):(reduced?510:400+p*90);
  const size=phase==='windup'?(reduced?220:150+p*90):(reduced?330:250+p*80);
  prop(ctx,propsImage,DOME,195,y,size);
  prop(ctx,propsImage,CROWD,195,Math.min(690,y+size*.38),size*.72);
  if(!suit)for(let i=0;i<4;i++)prop(ctx,propsImage,BALL,36+i*106,reduced?540:340+p*210,52);
 }
 ctx.restore();
}
