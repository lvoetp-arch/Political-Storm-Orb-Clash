import {keyedSprite} from './keyedSprite';
import type {EnemyAction} from '../core/battle/round';
/** Original rally staging; no Chiang props or shadow figure. */
export function paintShenPortrait(ctx:CanvasRenderingContext2D,image:HTMLImageElement,amount=.2):void {
 const sprite=keyedSprite(image,amount);if(!sprite)return;
 ctx.save();ctx.beginPath();ctx.rect(0,0,390,322);ctx.clip();
 ctx.drawImage(sprite,83,34,278,sprite.height/sprite.width*278);ctx.restore();
}
export function paintShenSkill(ctx:CanvasRenderingContext2D,action:EnemyAction,p:number,reduced:boolean,phase:'windup'|'impact'):void {
 p=reduced?.65:Math.max(0,Math.min(1,p));ctx.save();ctx.beginPath();ctx.rect(0,65,390,255);ctx.clip();ctx.textAlign='center';ctx.lineJoin='round';
 ctx.shadowColor='#56ecff';ctx.shadowBlur=reduced?0:12;ctx.strokeStyle='#14243e';ctx.lineWidth=5;ctx.fillStyle='#d5fcff';
 if(action==='ocean'){
  // A wave begins at the audience's raised hands and builds into the impact crest.
  for(let i=0;i<14;i++){
   const x=i*30-5,y=278-Math.sin(i*.55+p*5)*12;
   ctx.strokeStyle='#a0f8ff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y+15);ctx.lineTo(x+3,y-5);ctx.lineTo(x-3,y-14);ctx.moveTo(x+3,y-5);ctx.lineTo(x+11,y-13);ctx.stroke();
  }
  const top=phase==='windup'?283-p*45:250-p*175;
  const g=ctx.createLinearGradient(0,top,0,330);g.addColorStop(0,'rgba(166,255,255,.95)');g.addColorStop(.22,'rgba(27,188,228,.8)');g.addColorStop(1,'rgba(39,69,180,.65)');
  ctx.beginPath();ctx.moveTo(-10,330);ctx.lineTo(-10,top+22);
  for(let x=-10;x<=410;x+=10)ctx.lineTo(x,top+Math.sin(x*.023-p*5)*19);
  ctx.lineTo(410,330);ctx.closePath();ctx.fillStyle=g;ctx.fill();
  ctx.strokeStyle='#d6ffff';ctx.lineWidth=3;ctx.beginPath();for(let x=-10;x<=410;x+=10){const y=top+Math.sin(x*.023-p*5)*19;if(x===-10)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();
  ctx.font='900 19px sans-serif';ctx.fillStyle='#f2ffff';ctx.strokeText(phase==='windup'?'群眾人浪・匯聚中':'台北大洋流！',195,205);ctx.fillText(phase==='windup'?'群眾人浪・匯聚中':'台北大洋流！',195,205);
 }else if(action==='english'){
  for(const [i,label] of ['A','B','C','PhD','A+'].entries()){
   const x=35+i*77,y=214-Math.sin(i+p*3)*25;ctx.font=`900 ${label.length>1?22:35}px sans-serif`;ctx.strokeText(label,x,y);ctx.fillText(label,x,y);
  }
  ctx.font='900 14px sans-serif';ctx.fillText('字母遮蔽・屬性標籤仍可辨識',195,284);
 }else if(action==='counter'){
  ctx.translate(310,219);ctx.beginPath();ctx.moveTo(-35,-39);ctx.lineTo(35,-39);ctx.lineTo(29,12);ctx.quadraticCurveTo(0,51,-29,12);ctx.closePath();ctx.fillStyle='rgba(37,111,157,.85)';ctx.fill();ctx.strokeStyle='#abf8ff';ctx.lineWidth=3;ctx.stroke();ctx.font='900 30px sans-serif';ctx.fillStyle='#fff3bc';ctx.fillText('A+',0,7);
 }else if(action==='normal'){
  ctx.font='900 18px sans-serif';ctx.strokeText('學霸論述',195,268);ctx.fillText('學霸論述',195,268);
 }
 ctx.restore();
}
