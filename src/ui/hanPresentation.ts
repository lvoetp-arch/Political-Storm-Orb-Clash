import type {Battle,EnemyAction} from '../core/battle/round';
import type {Board} from '../core/board';
import {HAN_DIALOGUE} from '../content/hanArt';

export type HanImages={rally:HTMLImageElement;hall:HTMLImageElement;background:HTMLImageElement};

export function hanPortrait(images:HanImages,battle:Battle):HTMLImageElement {
  return battle.phase===2?images.hall:images.rally;
}

export function paintHanPortrait(ctx:CanvasRenderingContext2D,images:HanImages,battle:Battle):void {
  const source=hanPortrait(images,battle);
  if(!source.complete||!source.naturalWidth)return;
  ctx.save();ctx.beginPath();ctx.rect(0,43,390,282);ctx.clip();
  const width=310,height=width*source.naturalHeight/source.naturalWidth;
  ctx.drawImage(source,0,0,source.naturalWidth,source.naturalHeight,(390-width)/2,36,width,height);
  ctx.restore();
}

function tag(ctx:CanvasRenderingContext2D,x:number,y:number,text:string,fill='#fff4d2'){
  ctx.save();ctx.translate(x,y);ctx.fillStyle=fill;ctx.strokeStyle='#1a1030';ctx.lineWidth=4;
  ctx.font='900 26px sans-serif';ctx.textAlign='center';ctx.strokeText(text,0,0);ctx.fillText(text,0,0);ctx.restore();
}

/** Skill marks are drawn in code. The portraits stay textless. */
export function paintHanSkill(ctx:CanvasRenderingContext2D,action:EnemyAction,progress:number,reduced:boolean,phase:'windup'|'impact',board:Board,cells:readonly {row:number;col:number}[],bossPhase:1|2):void {
  const t=Math.max(0,Math.min(1,progress)),p=reduced?1:t;
  ctx.save();ctx.beginPath();ctx.rect(8,43,374,689);ctx.clip();
  if(action==='normal'&&bossPhase===1){
    tag(ctx,195,210,HAN_DIALOGUE.bottle);
    ctx.fillStyle='#c45a2a';ctx.beginPath();ctx.ellipse(150,250,18,12,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#8fd0ff';ctx.fillRect(220,236,16,28);ctx.beginPath();ctx.arc(228,234,8,0,Math.PI*2);ctx.fill();
  }else if(action==='moon'){
    ctx.fillStyle='#fff4c4';ctx.beginPath();ctx.arc(250,120,36,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(18,16,40,.55)';ctx.beginPath();ctx.arc(266,112,30,0,Math.PI*2);ctx.fill();
    tag(ctx,140,210,HAN_DIALOGUE.moon);
    for(const cell of cells){ctx.fillStyle='rgba(255,244,180,.45)';ctx.fillRect(23+cell.col*60,436+cell.row*60,44,44);}
  }else if(action==='knee'){
    tag(ctx,195,220,HAN_DIALOGUE.knee,'#ffd0d0');
    ctx.strokeStyle='#ff5a6a';ctx.lineWidth=6;ctx.beginPath();ctx.arc(195,250,40+p*10,-.2,Math.PI*1.2);ctx.stroke();
  }else if(action==='fortune'){
    tag(ctx,195,180,HAN_DIALOGUE.fortune,'#ffe27a');
    for(const cell of cells){const x=45+cell.col*60,y=458+cell.row*60;ctx.fillStyle='#f0c14a';ctx.beginPath();ctx.moveTo(x-16,y+8);ctx.lineTo(x,y-14);ctx.lineTo(x+16,y+8);ctx.closePath();ctx.fill();}
  }else if(action==='normal'){
    tag(ctx,195,200,HAN_DIALOGUE.gavel);
    ctx.save();ctx.translate(210,250);ctx.rotate(-.6+p*.4);ctx.fillStyle='#8a5a32';ctx.fillRect(-8,-34,16,46);ctx.fillStyle='#c9843a';ctx.fillRect(-28,-40,56,16);ctx.restore();
  }else if(action==='ambush'){
    tag(ctx,195,160,HAN_DIALOGUE.ambush,'#ffd6ea');
    ctx.fillStyle='#ff7ad1';ctx.beginPath();ctx.ellipse(195,230,34,26,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fff';ctx.font='900 18px sans-serif';ctx.textAlign='center';ctx.fillText('?',195,236);
  }else if(action==='ink'){
    tag(ctx,195,190,HAN_DIALOGUE.ink,'#d7e4ff');
    if(phase==='impact')board.cells.forEach((line,row)=>line.forEach((_,col)=>{ctx.fillStyle='rgba(40,70,140,.35)';ctx.fillRect(23+col*60,436+row*60,44,44);}));
  }else if(action==='bull'){
    tag(ctx,195,170,HAN_DIALOGUE.bull,'#ffe7a8');
    ctx.fillStyle='#e2b657';ctx.beginPath();ctx.arc(195,240,30,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#8a5a18';ctx.fillRect(168,228,12,8);ctx.fillRect(210,228,12,8);
  }
  ctx.restore();
}
