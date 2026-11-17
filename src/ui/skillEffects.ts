import { paintCitySkillEffect } from './citySkillEffects';
import type { EnemyAction } from '../core/battle/round';

/** Stateless overlays: each action has a charge and a distinct impact/release. */
export function paintSkillEffect(ctx: CanvasRenderingContext2D, action: EnemyAction, progress: number, reduced: boolean, phase:'windup'|'impact'='windup'): void {
  if(paintCitySkillEffect(ctx,action,progress,reduced,phase))return;
  if(action==='normal'||action==='none') return;
  const p=reduced?.55:Math.max(0,Math.min(1,progress));
  const impact=phase==='impact';
  ctx.save();ctx.beginPath();ctx.rect(8,70,374,230);ctx.clip();
  // Keep health rails clear; reduced-motion uses a stable, readable emblem.
  ctx.globalAlpha=reduced?1:impact?Math.max(.18,1-p):.35+.65*p;
  if(action==='defense') {
    ctx.strokeStyle='#8fe7ff';ctx.lineWidth=2;ctx.shadowColor='#168fff';ctx.shadowBlur=reduced?0:12;
    const spread=impact?1:.3+.7*p;
    for(const side of [-1,1]) {
      ctx.beginPath();ctx.moveTo(195+side*158,140);
      ctx.bezierCurveTo(195+side*(158+16*spread),225,195+side*130,286,195+side*52,296);ctx.stroke();
      for(let i=0;i<5;i++) {
        const y=167+i*24;const x=195+side*(148-i*6);
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+side*10,y+5);ctx.lineTo(x+side*10,y+15);ctx.lineTo(x,y+20);ctx.stroke();
      }
    }
    ctx.save();ctx.translate(341,221);ctx.scale(.8+spread*.2,.8+spread*.2);
    const g=ctx.createLinearGradient(0,-24,0,28);g.addColorStop(0,'#d8faff');g.addColorStop(.4,'#287dde');g.addColorStop(1,'#122760');
    ctx.beginPath();ctx.moveTo(0,-25);ctx.lineTo(22,-14);ctx.lineTo(18,12);ctx.quadraticCurveTo(10,24,0,30);ctx.quadraticCurveTo(-10,24,-18,12);ctx.lineTo(-22,-14);ctx.closePath();ctx.fillStyle=g;ctx.fill();ctx.stroke();
    ctx.fillStyle='#fff6ce';ctx.textAlign='center';ctx.font='900 19px sans-serif';ctx.fillText('盾',0,8);ctx.restore();
  } else if(action==='shock') {
    const x=285,y=120;
    ctx.strokeStyle='#ffc6f4';ctx.lineWidth=impact?3:2;ctx.shadowColor='#ff46c9';ctx.shadowBlur=reduced?0:12;
    if(!impact) {
      ctx.beginPath();ctx.arc(x,y,12+p*18,0,Math.PI*2);ctx.stroke();
      for(let i=0;i<8;i++) {
        const a=i*Math.PI/4;const distance=65-p*25;
        ctx.beginPath();ctx.moveTo(x+Math.cos(a)*distance,y+Math.sin(a)*distance);
        ctx.lineTo(x+Math.cos(a)*(distance+10),y+Math.sin(a)*(distance+10));ctx.stroke();
      }
    } else {
      for(let i=0;i<3;i++) {
        const radius=22+Math.max(0,p-i*.12)*260;
        ctx.beginPath();ctx.arc(x,y,radius,.38,2.45);ctx.stroke();
      }
      ctx.fillStyle='#fff1bc';ctx.font='900 20px sans-serif';ctx.textAlign='center';ctx.fillText('衝 擊',300,244);
    }
  } else {
    // Skill emblem, not an invented character pose. Notes rise before releasing outward.
    ctx.save();ctx.translate(345,140);ctx.rotate(.35);
    const g=ctx.createLinearGradient(-8,0,8,0);g.addColorStop(0,'#80537c');g.addColorStop(.35,'#fff7d3');g.addColorStop(1,'#b58c65');
    ctx.fillStyle=g;ctx.fillRect(-6,-30,12,85);ctx.fillStyle='#3e1b52';ctx.fillRect(-5,-38,10,12);
    for(let y=-7;y<46;y+=12) {ctx.beginPath();ctx.arc(0,y,2.3,0,Math.PI*2);ctx.fill();}ctx.restore();
    ctx.strokeStyle='#e5a4ff';ctx.lineWidth=1.5;ctx.shadowColor='#9d3dff';ctx.shadowBlur=reduced?0:9;
    const amplitude=impact?12+20*p:4+12*p;
    for(let line=0;line<5;line++) {
      ctx.beginPath();
      for(let x=12;x<=378;x+=6) {
        const y=232+line*8+Math.sin(x*.026-p*Math.PI*(impact?3:1))*amplitude;
        if(x===12)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
    ctx.fillStyle='#fff0ff';ctx.font='900 25px serif';
    for(let i=0;i<7;i++) {
      const x=22+i*51+(impact?(i-3)*p*12:0);
      ctx.fillText(i%2?'♫':'♪',x,265+Math.sin(i+p*3)*20-(impact?p*25:0));
    }
  }
  ctx.restore();
}
