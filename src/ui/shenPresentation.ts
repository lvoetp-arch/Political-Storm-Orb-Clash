import {keyedSprite} from './keyedSprite';
import type {EnemyAction} from '../core/battle/round';
import {SHEN_LINES,type ShenSkillKey} from '../content/shenArt';

export type ShenSkillImages=Record<ShenSkillKey,HTMLImageElement>;
/** Skill art stays in the portrait window. The 6×5 board begins at y=428. */
export const SHEN_SKILL_STAGE={x:10,y:58,w:370,h:236};
/** Focus rectangle inside each skill-table crop: character and effect, without the icon badge. */
const FOCUS:Record<ShenSkillKey,[number,number,number,number]>={
 suitNormal:[120,8,310,100],
 suitCounter:[130,10,300,138],
 suitEnglish:[120,8,310,116],
 suitMeme:[110,8,310,140],
 suitNotes:[110,8,320,116],
 rallyNormal:[100,8,310,146],
 rallyCounter:[110,8,300,160],
 rallyEnglish:[100,8,310,140],
 rallyOcean:[110,8,310,140],
 rallyHeart:[110,8,340,148],
};

/** Original rally staging; no Chiang props or shadow figure. */
export function paintShenPortrait(ctx:CanvasRenderingContext2D,image:HTMLImageElement,amount=.2,phase:1|2=2):void {
 const sprite=keyedSprite(image,amount);if(!sprite)return;
 ctx.save();ctx.beginPath();ctx.rect(0,0,390,322);ctx.clip();
 const width=phase===1?282:278,x=phase===1?66:83,y=phase===1?6:34;
 ctx.drawImage(sprite,x,y,width,sprite.height/sprite.width*width);ctx.restore();
}

function clamp(value:number):number {return Math.max(0,Math.min(1,value));}
function ready(image?:HTMLImageElement):image is HTMLImageElement {return !!image&&image.complete&&image.naturalWidth>0;}
export function shenSkillStaysOffBoard():boolean {return SHEN_SKILL_STAGE.y+SHEN_SKILL_STAGE.h<428;}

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

/** Pan the extracted skill art across the portrait, the same way 問世間 swaps a pose in the character frame. */
function paintPose(ctx:CanvasRenderingContext2D,image:HTMLImageElement|undefined,key:ShenSkillKey,progress:number,reduced:boolean,phase:'windup'|'impact'):boolean {
 if(!ready(image))return false;
 const [sx,sy,sw,sh]=FOCUS[key];
 const view=SHEN_SKILL_STAGE;
 const scale=view.h/sh;
 const dw=sw*scale;
 const span=Math.max(0,dw-view.w);
 const p=reduced?1:clamp(progress);
 const travel=reduced?span*.42:phase==='windup'?span*(1-p*.7):span*(.15+.3*Math.sin(p*Math.PI));
 ctx.save();
 ctx.beginPath();ctx.rect(view.x,view.y,view.w,view.h);ctx.clip();
 ctx.globalAlpha=phase==='impact'?1:.3+.7*Math.min(1,p/.22);
 ctx.drawImage(image,sx,sy,sw,sh,view.x-travel,view.y,dw,view.h);
 ctx.restore();
 return true;
}

function quoteFor(phase:1|2,action:EnemyAction):string {
 const lines=SHEN_LINES[phase] as Record<string,string>;
 return lines[action]??'';
}

function paintQuote(ctx:CanvasRenderingContext2D,text:string,alpha:number):void {
 if(!text||alpha<=0)return;
 const view=SHEN_SKILL_STAGE;
 ctx.save();ctx.globalAlpha=alpha;ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='rgba(10,8,28,.78)';ctx.fillRect(view.x,view.y+view.h-40,view.w,40);
 ctx.fillStyle='#fff6d8';ctx.font='700 12px sans-serif';
 const cut=Math.max(text.indexOf('，'),text.indexOf('！'));
 const split=text.length>22&&cut>6;
 ctx.fillText(split?text.slice(0,cut+1):text,view.x+view.w/2,view.y+view.h-(split?26:20),view.w-16);
 if(split)ctx.fillText(text.slice(cut+1),view.x+view.w/2,view.y+view.h-10,view.w-16);
 ctx.restore();
}

/** Extracted skill art animates inside the portrait. It does not cover the board. */
export function paintShenSkill(ctx:CanvasRenderingContext2D,images:ShenSkillImages,phaseNo:1|2,action:EnemyAction,progress:number,reduced:boolean,phase:'windup'|'impact'):void {
 const key=skillKey(phaseNo,action);
 const drawn=key?paintPose(ctx,images[key],key,progress,reduced,phase):false;
 if(!drawn){
  const view=SHEN_SKILL_STAGE;
  ctx.save();ctx.fillStyle='#d5fcff';ctx.font='900 16px sans-serif';ctx.textAlign='center';ctx.fillText(action,view.x+view.w/2,view.y+40);ctx.restore();
 }
 const p=reduced?1:clamp(progress);
 paintQuote(ctx,quoteFor(phaseNo,action),phase==='windup'?Math.min(1,p/.2):1-p*.35);
}

export function paintShenAlly(ctx:CanvasRenderingContext2D,images:ShenSkillImages,id:'knowledge'|'participation',progress:number,reduced:boolean):void {
 const key=id==='knowledge'?'suitNotes':'rallyHeart';
 paintPose(ctx,images[key],key,progress,reduced,'impact');
 const p=reduced?1:clamp(progress);
 paintQuote(ctx,SHEN_LINES.ally[id],1-Math.max(0,p-.72)/.28);
}
