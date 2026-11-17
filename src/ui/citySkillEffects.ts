import type { EnemyAction } from '../core/battle/round';
export function paintCitySkillEffect(ctx:CanvasRenderingContext2D,action:EnemyAction,progress:number,reduced:boolean,phase:'windup'|'impact'):boolean {
  if(!['heal','convert','charge','alarm'].includes(action))return false;
  const p=reduced?.6:Math.max(0,Math.min(1,progress));
  ctx.save();ctx.beginPath();ctx.rect(8,70,374,230);ctx.clip();
  ctx.globalAlpha=reduced?1:phase==='windup'?.5+p*.5:1-p*.65;
  if(action==='heal') {
    ctx.translate(335,213);ctx.fillStyle='#eefbff';ctx.strokeStyle='#50c1ff';ctx.lineWidth=2;
    ctx.beginPath();ctx.roundRect(-17,-35,34,70,6);ctx.fill();ctx.stroke();ctx.fillStyle='#6ba8ef';ctx.fillRect(-13,-44,26,12);
    ctx.fillStyle='#2765a9';ctx.font='900 15px sans-serif';ctx.textAlign='center';ctx.fillText('鮮乳',0,2);
    ctx.fillStyle='#b9ffda';ctx.font='900 24px sans-serif';ctx.fillText('+',-42,-12-p*20);
  } else if(action==='convert') {
    ctx.textAlign='center';ctx.font='900 43px sans-serif';ctx.strokeStyle='#24103a';ctx.lineWidth=5;
    for(const [label,x,color] of [['A',105,'#79ddff'],['→',195,'#fff1a0'],['B',285,'#e9a0ff']] as const) {
      ctx.fillStyle=color;ctx.strokeText(label,x,238);ctx.fillText(label,x,238);
    }
    ctx.font='bold 14px sans-serif';ctx.fillStyle='#fff6d8';ctx.fillText('屬性重新安排',195,272);
  } else {
    ctx.strokeStyle=action==='charge'?'#ffba55':'#ff6278';ctx.lineWidth=3;ctx.shadowColor='#ff3c53';ctx.shadowBlur=reduced?0:10;
    ctx.beginPath();ctx.arc(195,213,45+(phase==='impact'?p*42:p*10),0,Math.PI*2);ctx.stroke();
    ctx.fillStyle='#ffe1a0';ctx.font='900 40px sans-serif';ctx.textAlign='center';ctx.fillText('!',195,227);
    ctx.font='900 16px sans-serif';ctx.fillText(action==='charge'?'下回合 · 全城戒備':'警報爆發',195,281);
  }
  ctx.restore();return true;
}
