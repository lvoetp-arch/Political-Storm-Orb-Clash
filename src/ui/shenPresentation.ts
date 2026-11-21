import {keyedSprite} from './keyedSprite';
import type {EnemyAction} from '../core/battle/round';
/** Original rally staging; no Chiang props or shadow figure. */
export function paintShenPortrait(ctx:CanvasRenderingContext2D,image:HTMLImageElement,amount=.2,phase:1|2=2):void {
 const sprite=keyedSprite(image,amount);if(!sprite)return;
 ctx.save();ctx.beginPath();ctx.rect(0,0,390,322);ctx.clip();
 const width=phase===1?282:278,x=phase===1?66:83,y=phase===1?6:34;
 ctx.drawImage(sprite,x,y,width,sprite.height/sprite.width*width);ctx.restore();
}
export function paintShenSkill(ctx:CanvasRenderingContext2D,action:EnemyAction,p:number,reduced:boolean,phase:'windup'|'impact',oceanArt?:HTMLImageElement):void {
 p=reduced?.65:Math.max(0,Math.min(1,p));ctx.save();ctx.beginPath();ctx.rect(0,65,390,239);ctx.clip();ctx.textAlign='center';ctx.lineJoin='round';
 ctx.shadowColor='#56ecff';ctx.shadowBlur=reduced?0:12;ctx.strokeStyle='#14243e';ctx.lineWidth=5;ctx.fillStyle='#d5fcff';
 if(action==='ocean'){
  paintCivicOcean(ctx,p,reduced,phase,oceanArt);
 }else if(action==='english'){
  for(const [i,label] of ['A','B','C','PhD','A+'].entries()){
   const x=35+i*77,y=214-Math.sin(i+p*3)*25;ctx.font=`900 ${label.length>1?22:35}px sans-serif`;ctx.strokeText(label,x,y);ctx.fillText(label,x,y);
  }
  ctx.font='900 14px sans-serif';ctx.fillText('字母遮蔽・屬性標籤仍可辨識',195,284);
 }else if(action==='counter'){
  ctx.translate(310,219);ctx.beginPath();ctx.moveTo(-35,-39);ctx.lineTo(35,-39);ctx.lineTo(29,12);ctx.quadraticCurveTo(0,51,-29,12);ctx.closePath();ctx.fillStyle='rgba(37,111,157,.85)';ctx.fill();ctx.strokeStyle='#abf8ff';ctx.lineWidth=3;ctx.stroke();ctx.font='900 30px sans-serif';ctx.fillStyle='#fff3bc';ctx.fillText('A+',0,7);
 }else if(action==='meme'){
  ctx.font='900 28px sans-serif';ctx.strokeText('嘟嘟嘟',195,214);ctx.fillText('嘟嘟嘟',195,214);
  ctx.font='900 14px sans-serif';ctx.fillText('下一回合轉珠 −1.5 秒',195,268);
 }else if(action==='normal'){
  ctx.font='900 18px sans-serif';ctx.strokeText('學霸論述',195,268);ctx.fillText('學霸論述',195,268);
 }
 ctx.restore();
}

/** Crowd → converging currents → illustrated city curl → expanding foam impact.
 * All positions are deterministic; reduced motion holds one readable tableau.
 * HP bars (y305+) and the playable board are never covered by this overlay.
 */
function paintCivicOcean(ctx:CanvasRenderingContext2D,p:number,reduced:boolean,phase:'windup'|'impact',art?:HTMLImageElement):void {
 const impact=phase==='impact';
 const ease=(t:number)=>1-(1-Math.max(0,Math.min(1,t)))**3;
 const gather=impact?1:ease(p);
 ctx.shadowBlur=0;
 // A short contrast veil keeps the cyan/gold strands distinct from the scene.
 ctx.fillStyle=`rgba(13,8,44,${reduced?.25:impact?.28*(1-p):.32*gather})`;ctx.fillRect(0,65,390,240);
 // Uneven raised arms and placards light up across the actual audience line.
 for(let i=0;i<17;i++){
  const x=9+i*23,y=281-(i%3)*5-(reduced?8:Math.sin(i*.72+p*6)*8)*gather;
  ctx.globalAlpha=.45+.5*gather;ctx.strokeStyle=i%3===0?'#ffe5a3':'#91faff';ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(x,y,3.5,0,Math.PI*2);ctx.moveTo(x,y+4);ctx.lineTo(x,y+17);ctx.moveTo(x,y+8);ctx.lineTo(x-7,y-5);ctx.moveTo(x,y+8);ctx.lineTo(x+7,y-9);ctx.stroke();
  if(i%4===1){ctx.fillStyle='#aa8af5';ctx.fillRect(x-8,y-21,16,10);ctx.strokeRect(x-8,y-21,16,10);ctx.beginPath();ctx.moveTo(x,y-11);ctx.lineTo(x,y+4);ctx.stroke();}
 }
 // Three colored streams converge from the crowd into the curling crest.
 ctx.globalCompositeOperation='screen';
 for(let i=0;i<3;i++){
  const start=276+i*9,end=171+i*16;
  for(const [width,color] of [[8,['#306bbb','#664ad0','#168da8'][i]],[2,['#8cefff','#ceaeff','#ffdd84'][i]]] as const){
   ctx.beginPath();ctx.moveTo(-20,start);ctx.bezierCurveTo(90,312-65*gather,180,285-80*gather,325,end+40*(1-gather));ctx.strokeStyle=color!;ctx.lineWidth=width;ctx.globalAlpha=.3+.5*gather;ctx.stroke();
  }
 }
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 const grow=reduced?.78:impact?1:ease((p-.12)/.88);
 if(art?.complete&&art.naturalWidth){
  const width=reduced?392:impact?360+155*ease(p):240+120*grow;
  const height=width*art.naturalHeight/art.naturalWidth;
  const x=reduced?-2:390-width-(impact?48*p:0),bottom=impact?306-16*p:306;
  ctx.save();ctx.shadowBlur=0;
  ctx.globalAlpha=reduced?1:impact?1-.74*ease(Math.max(0,(p-.55)/.45)):.12+.88*grow;
  // Reveal from the audience upward during anticipation; keep the curl intact at impact.
  if(!impact&&!reduced){ctx.beginPath();ctx.rect(0,bottom-height*grow,390,height*grow+8);ctx.clip();}
  ctx.drawImage(art,x,bottom-height,width,height);ctx.restore();
 }else{
  // Standalone fallback: a curling crest, never the old rectangular blue sheet.
  ctx.save();ctx.translate(296,220);ctx.rotate(-.3);
  for(let i=0;i<6;i++){ctx.beginPath();ctx.ellipse(0,0,38+i*12,32+i*10,0,Math.PI*.85,Math.PI*2.6);ctx.lineWidth=13-i;ctx.strokeStyle=['#472c9a','#5141bb','#116fbc','#16b9d5','#6ce7ed','#f1ffff'][i]!;ctx.stroke();}ctx.restore();
 }
 // Expanding radial spray emphasizes a hit, rather than a water-level change.
 if(impact&&!reduced){
  ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=(1-p)*.9;ctx.lineCap='round';
  for(let i=0;i<22;i++){
   const a=i*.41,r=32+p*112,cx=263+Math.cos(a)*r,cy=208+Math.sin(a)*r*.65;
   ctx.strokeStyle=i%4===0?'#ffe3a3':'#e5ffff';ctx.lineWidth=i%3===0?3:1.5;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a)*(8+22*p),cy+Math.sin(a)*(8+22*p));ctx.stroke();
  }ctx.restore();
 }
 // Live title stays crisp at mobile size and contains no generated lettering.
 ctx.save();ctx.shadowBlur=0;ctx.textAlign='left';ctx.strokeStyle='#120d29';ctx.lineWidth=5;
 ctx.font='900 23px sans-serif';ctx.fillStyle='#ffe6a0';ctx.strokeText('台北大洋流！',14,98);ctx.fillText('台北大洋流！',14,98);
 ctx.font='900 10px sans-serif';ctx.lineWidth=3;ctx.fillStyle='#d9ffff';const subtitle=impact?'全城匯流・浪頭爆發':'群眾人浪・三流匯聚';ctx.strokeText(subtitle,16,116);ctx.fillText(subtitle,16,116);ctx.restore();
}
