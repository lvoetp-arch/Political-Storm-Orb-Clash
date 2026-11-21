import {keyedSprite} from './keyedSprite';
import type {EnemyAction} from '../core/battle/round';
import {SHEN_LINES,type ShenSkillKey} from '../content/shenArt';

export type ShenSkillImages=Record<ShenSkillKey,HTMLImageElement>;
const BOARD={x:15,y:428,w:360,h:300};

/** Original rally staging; no Chiang props or shadow figure. */
export function paintShenPortrait(ctx:CanvasRenderingContext2D,image:HTMLImageElement,amount=.2,phase:1|2=2):void {
 const sprite=keyedSprite(image,amount);if(!sprite)return;
 ctx.save();ctx.beginPath();ctx.rect(0,0,390,322);ctx.clip();
 const width=phase===1?282:278,x=phase===1?66:83,y=phase===1?6:34;
 ctx.drawImage(sprite,x,y,width,sprite.height/sprite.width*width);ctx.restore();
}

function clamp(value:number):number {return Math.max(0,Math.min(1,value));}
function ready(image?:HTMLImageElement):image is HTMLImageElement {return !!image&&image.complete&&image.naturalWidth>0;}

function skillKey(phase:1|2,action:EnemyAction):ShenSkillKey|null {
 if(phase===1){
  if(action==='normal')return 'suitNormal';
  if(action==='counter')return 'suitCounter';
  if(action==='english')return 'suitEnglish';
  if(action==='meme')return 'suitMeme';
  return null;
 }
 if(action==='normal')return 'rallyNormal';
 if(action==='counter')return 'rallyCounter';
 if(action==='english')return 'rallyEnglish';
 if(action==='ocean')return 'rallyOcean';
 return null;
}

/** Where the cropped skill card sits. Impact frames are meant to cross the 6×5 board. */
export function shenSkillFrame(action:EnemyAction,phase:'windup'|'impact',progress:number,reduced:boolean):{x:number;y:number;w:number;h:number} {
 const p=reduced?1:clamp(progress),impact=phase==='impact';
 const windup={x:198,y:268,w:184,h:64};
 if(action==='ocean'){
  if(!impact)return {x:12,y:252,w:210,h:70};
  const sweep=Math.min(1,p/.7);
  return {x:8,y:430+sweep*150,w:374,h:156};
 }
 if(!impact)return windup;
 if(action==='english'||action==='meme'||action==='counter')return {x:14,y:455+p*40,w:362,h:132};
 return {x:16,y:488,w:358,h:118};
}

export function shenFrameCoversBoard(frame:{x:number;y:number;w:number;h:number}):boolean {
 const top=Math.max(frame.y,BOARD.y),bottom=Math.min(frame.y+frame.h,BOARD.y+BOARD.h);
 return bottom-top>48&&frame.w>240&&frame.x<BOARD.x+BOARD.w;
}

/** Outward splash while a skill crosses the board. Reduced motion stays put. */
export function shenOrbSplash(action:EnemyAction,phase:'windup'|'impact',progress:number,col:number,row:number,reduced:boolean):{x:number;y:number} {
 if(reduced||phase!=='impact')return {x:0,y:0};
 const p=clamp(progress);
 if(action==='ocean'){
  const wave=Math.sin(Math.min(1,p/.78)*Math.PI);
  const dx=col-2.5,dy=row-2,len=Math.hypot(dx,dy)||1,push=wave*54;
  return {x:dx/len*push,y:dy/len*push};
 }
 if(action==='normal'){const wave=Math.sin(p*Math.PI);return {x:wave*12,y:wave*18};}
 if(action==='english'){
  const covered=[[0,0],[2,0],[4,1],[1,2],[3,3],[5,4],[0,4],[5,2]].some(([c,r])=>c===col&&r===row);
  return covered?{x:0,y:-Math.sin(p*Math.PI)*18}:{x:0,y:0};
 }
 if(action==='meme')return {x:Math.sin(p*Math.PI)*((col+row)%2?7:-7),y:0};
 if(action==='counter')return {x:Math.sin(p*10)*5,y:Math.sin(p*Math.PI)*8};
 return {x:0,y:0};
}

export function shenAllyFrame(id:'knowledge'|'participation',progress:number,reduced:boolean):{x:number;y:number;w:number;h:number} {
 const p=reduced?1:clamp(progress);
 if(id==='participation')return {x:8,y:560-p*130,w:180+p*190,h:88+p*90};
 return {x:24,y:690-p*250,w:210+p*120,h:78+p*24};
}

export function shenAllyNudge(id:'knowledge'|'participation',progress:number,col:number,row:number,cells:readonly {row:number;col:number}[],reduced:boolean):{x:number;y:number} {
 if(reduced)return {x:0,y:0};
 const p=clamp(progress),wave=Math.sin(p*Math.PI);
 if(id==='participation')return {x:0,y:-wave*10};
 if(cells.some(cell=>cell.col===col&&cell.row===row))return {x:(col-2.5)*wave*8,y:-wave*26};
 return {x:0,y:0};
}

function drawCrop(ctx:CanvasRenderingContext2D,image:HTMLImageElement|undefined,frame:{x:number;y:number;w:number;h:number},alpha=1):boolean {
 if(!ready(image))return false;
 const scale=Math.min(frame.w/image.naturalWidth,frame.h/image.naturalHeight);
 const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
 ctx.save();ctx.globalAlpha=alpha;
 ctx.drawImage(image,frame.x+(frame.w-w)/2,frame.y+(frame.h-h)/2,w,h);
 ctx.restore();return true;
}

function quoteFor(phase:1|2,action:EnemyAction):string {
 const lines=SHEN_LINES[phase] as Record<string,string>;
 return lines[action]??'';
}

function paintQuote(ctx:CanvasRenderingContext2D,text:string,alpha:number):void {
 if(!text)return;
 ctx.save();ctx.globalAlpha=alpha;ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='rgba(10,8,28,.82)';ctx.beginPath();ctx.roundRect(12,392,366,34,8);ctx.fill();
 ctx.strokeStyle='#f0d78a';ctx.lineWidth=1.5;ctx.stroke();
 ctx.fillStyle='#fff6d8';ctx.font='700 11px sans-serif';
 const limit=text.length>28?text.length/2:text.length;
 ctx.fillText(text.slice(0,limit),195,402,350);
 if(text.length>limit)ctx.fillText(text.slice(limit),195,416,350);
 ctx.restore();
}

/** Cropped skill cards travel from the portrait onto the board. Source pixels are not redrawn. */
export function paintShenSkill(ctx:CanvasRenderingContext2D,images:ShenSkillImages,phaseNo:1|2,action:EnemyAction,progress:number,reduced:boolean,phase:'windup'|'impact'):void {
 const p=reduced?1:clamp(progress);
 const frame=shenSkillFrame(action,phase,p,reduced);
 const key=skillKey(phaseNo,action);
 ctx.save();ctx.beginPath();ctx.rect(0,phase==='impact'?420:248,390,phase==='impact'?310:90);ctx.clip();
 const drawn=drawCrop(ctx,key?images[key]:undefined,frame,phase==='impact'?1-.08*p:.96);
 if(!drawn){
  ctx.fillStyle='#d5fcff';ctx.font='900 16px sans-serif';ctx.textAlign='center';ctx.fillText(action,195,frame.y+24);
 }
 ctx.restore();
 paintQuote(ctx,quoteFor(phaseNo,action),phase==='windup'?Math.min(1,p/.2):1-p);
}

export function paintShenAlly(ctx:CanvasRenderingContext2D,images:ShenSkillImages,id:'knowledge'|'participation',progress:number,reduced:boolean):void {
 const p=reduced?1:clamp(progress);
 const frame=shenAllyFrame(id,p,reduced);
 const key=id==='knowledge'?'suitNotes':'rallyHeart';
 ctx.save();ctx.beginPath();ctx.rect(0,420,390,310);ctx.clip();
 drawCrop(ctx,images[key],frame,.95);
 ctx.restore();
 paintQuote(ctx,SHEN_LINES.ally[id],1-Math.max(0,p-.72)/.28);
}
