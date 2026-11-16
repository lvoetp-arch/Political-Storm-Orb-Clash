import type { EnemyAction } from '../core/battle/round';

/** Programmatic overlays, not new character artwork. No particle state or gameplay mutation. */
export function paintSkillEffect(ctx: CanvasRenderingContext2D, action: EnemyAction, progress: number, reduced: boolean): void {
  if(action!=='shock' && action!=='ultimate') return;
  const p=reduced?.55:Math.max(0,Math.min(1,progress));
  ctx.save();ctx.beginPath();ctx.rect(8,70,374,230);ctx.clip();
  if(action==='shock') {
    // Wave begins at the existing raised fingertip, travelling toward the team HP rail.
    ctx.strokeStyle='#ffc6f4';ctx.lineWidth=3;ctx.shadowColor='#ff46c9';ctx.shadowBlur=reduced?0:12;
    for(let i=0;i<3;i++) {
      const radius=35+((p+i*.25)%1)*230;
      ctx.globalAlpha=reduced?.65:1-((p+i*.25)%1)*.7;
      ctx.beginPath();ctx.arc(285,160,radius,.45,2.25);ctx.stroke();
    }
    ctx.globalAlpha=1;ctx.fillStyle='#fff1bc';ctx.font='900 20px sans-serif';ctx.textAlign='center';ctx.fillText('衝 擊',300,244);
  } else {
    // Floating recorder emblem identifies this skill without inventing a new hand pose.
    ctx.save();ctx.translate(345,140);ctx.rotate(.35);
    const g=ctx.createLinearGradient(-8,0,8,0);g.addColorStop(0,'#80537c');g.addColorStop(.35,'#fff7d3');g.addColorStop(1,'#b58c65');
    ctx.fillStyle=g;ctx.fillRect(-6,-30,12,85);ctx.fillStyle='#3e1b52';ctx.fillRect(-5,-38,10,12);
    for(let y=-7;y<46;y+=12) {ctx.beginPath();ctx.arc(0,y,2.3,0,Math.PI*2);ctx.fill();}ctx.restore();
    ctx.strokeStyle='#e5a4ff';ctx.lineWidth=1.5;ctx.shadowColor='#9d3dff';ctx.shadowBlur=reduced?0:9;
    for(let line=0;line<5;line++) {
      ctx.beginPath();
      for(let x=12;x<=378;x+=6) {
        const y=246+line*9+Math.sin(x*.026-p*Math.PI*2)*16;
        if(x===12)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
    ctx.fillStyle='#fff0ff';ctx.font='900 25px serif';
    for(let i=0;i<7;i++) {const x=22+i*51;ctx.fillText(i%2?'♫':'♪',x,265+Math.sin(i+p*5)*29);}
  }
  ctx.restore();
}
