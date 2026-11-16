/** Presentation regions follow the user's 1–8 component diagram. Coordinates are logical 390×844. */
export type BattleArt = {
  background: HTMLImageElement;
  reference: HTMLImageElement;
  boss: HTMLImageElement;
  attack: HTMLImageElement;
  face: HTMLImageElement;
  expression: 'idle' | 'attack';
  paused: boolean;
  lastCombo: number;
};
type Ctx = CanvasRenderingContext2D;

const W = 390;
const FONT = '"Microsoft JhengHei", "Noto Sans TC", sans-serif';
const ready = (image: HTMLImageElement) => image.complete && image.naturalWidth > 0;

function gradient(ctx: Ctx, y: number, h: number, stops: [number, string][]): CanvasGradient {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}
function cut(ctx: Ctx, x: number, y: number, w: number, h: number, corner = 7): void {
  const c = Math.min(corner, h / 2, w / 2);
  ctx.beginPath();
  ctx.moveTo(x + c, y); ctx.lineTo(x + w - c, y); ctx.lineTo(x + w, y + c);
  ctx.lineTo(x + w, y + h - c); ctx.lineTo(x + w - c, y + h);
  ctx.lineTo(x + c, y + h); ctx.lineTo(x, y + h - c); ctx.lineTo(x, y + c); ctx.closePath();
}

/** Layered bevels, dark recess, light-catching upper edge. Text remains a separate live layer. */
export function metalFrame(ctx: Ctx, x: number, y: number, w: number, h: number, accent = '#b653ee', corner = 8): void {
  ctx.save();
  ctx.shadowColor = '#07000e'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2;
  cut(ctx, x, y, w, h, corner); ctx.fillStyle = '#260c35'; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#2c120c'; ctx.lineWidth = 6; ctx.stroke();
  ctx.strokeStyle = gradient(ctx, y, h, [[0,'#fffbc7'],[.15,'#f7c651'],[.35,'#96520b'],[.52,'#ffe4a0'],[.72,'#c58a21'],[1,'#fff0ac']]);
  ctx.lineWidth = 3.2; ctx.stroke();
  cut(ctx,x+3,y+3,w-6,h-6,Math.max(2,corner-2));
  ctx.fillStyle = gradient(ctx,y,h,[[0,'#35213d'],[.4,'#100918'],[1,'#170c22']]);ctx.fill();
  ctx.strokeStyle = '#4d311a';ctx.lineWidth = 1;ctx.stroke();
  ctx.beginPath();ctx.moveTo(x+corner,y+5);ctx.lineTo(x+w-corner,y+5);
  ctx.strokeStyle = 'rgba(255,249,206,.5)';ctx.stroke();
  ctx.beginPath();ctx.moveTo(x+corner,y+h-4);ctx.lineTo(x+w-corner,y+h-4);
  ctx.strokeStyle = accent;ctx.globalAlpha=.6;ctx.stroke();
  ctx.restore();
}
function text(ctx: Ctx, label: string, x: number, y: number, size: number, color = '#fff6da', align: CanvasTextAlign = 'left', gold = false): void {
  ctx.save();ctx.font=`900 ${size}px ${FONT}`;ctx.textAlign=align;ctx.lineJoin='round';
  ctx.strokeStyle='#150818';ctx.lineWidth=Math.max(2,size*.16);ctx.strokeText(label,x,y);
  ctx.fillStyle=gold ? gradient(ctx,y-size,size,[[0,'#fffde1'],[.4,'#fff4a2'],[.55,'#ffd95a'],[1,'#d48a17']]) : color;
  ctx.fillText(label,x,y);ctx.restore();
}
function jewel(ctx: Ctx,x: number,y: number,r: number,color: string): void {
  ctx.save();ctx.shadowColor=color;ctx.shadowBlur=8;
  cut(ctx,x-r,y-r,r*2,r*2,r*.65);ctx.fillStyle=gradient(ctx,y-r,r*2,[[0,'#f9e1ff'],[.25,color],[1,'#321451']]);ctx.fill();
  ctx.shadowBlur=0;ctx.strokeStyle='#ffec9f';ctx.lineWidth=1.5;ctx.stroke();
  ctx.beginPath();ctx.moveTo(x,y-r*.6);ctx.lineTo(x+r*.45,y);ctx.lineTo(x,y+r*.6);ctx.lineTo(x-r*.45,y);ctx.closePath();ctx.strokeStyle='#fff9ef';ctx.stroke();ctx.restore();
}
function laurel(ctx: Ctx,x: number,y: number,scale: number): void {
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  for(const side of [-1,1]) {
    ctx.strokeStyle='#e9b638';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(side*12,12);ctx.quadraticCurveTo(side*32,0,side*22,-22);ctx.stroke();
    for(let i=0;i<7;i++) {
      const angle=-.6+i*.3;const lx=side*(17+Math.sin(angle)*9);const ly=10-i*4.5;
      ctx.save();ctx.translate(lx,ly);ctx.rotate(side*(-.7+i*.15));
      ctx.beginPath();ctx.ellipse(0,0,1.8,4.1,0,0,Math.PI*2);
      ctx.fillStyle=gradient(ctx,-5,10,[[0,'#fff6b7'],[.5,'#f6bd2c'],[1,'#9c5710']]);ctx.fill();ctx.restore();
    }
  }
  ctx.restore();
}
function sparkle(ctx: Ctx,x: number,y: number,r: number,color='#fff6c9'): void {
  ctx.save();ctx.strokeStyle=color;ctx.lineWidth=.8;ctx.shadowColor=color;ctx.shadowBlur=8;
  ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(x+r,y);ctx.moveTo(x,y-r);ctx.lineTo(x,y+r);ctx.stroke();ctx.restore();
}

function energy(ctx: Ctx, yOffset=0): void {
  ctx.save();ctx.translate(0,yOffset);ctx.globalCompositeOperation='screen';
  const curves = [
    [[-20,285],[110,190],[45,240],[128,335]],
    [[413,155],[276,229],[392,260],[252,329]],
    [[-15,313],[166,226],[80,315],[213,302]],
    [[397,275],[265,214],[349,334],[177,320]],
  ];
  for (const points of curves) {
    const [a,b,c,d]=points as [[number,number],[number,number],[number,number],[number,number]];
    for(const [width,color] of [[12,'rgba(171,25,255,.2)'],[4,'rgba(251,52,233,.65)'],[1,'#fff4fb']] as const) {
      ctx.beginPath();ctx.moveTo(...a);ctx.bezierCurveTo(...b,...c,...d);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
    }
  }
  for(let i=0;i<22;i++) {
    const x=(i*97+13)%W; const y=165+(i*47)%164;
    sparkle(ctx,x,y,i%3===0?4:1.7,i%2?'#ffe6a0':'#e4a3ff');
  }
  ctx.restore();
}

function microphone(ctx: Ctx,x: number,y: number,rotation: number,label: string,color: string,scale=1): void {
  ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.scale(scale,scale);
  ctx.fillStyle=gradient(ctx,-25,95,[[0,'#7c718b'],[.25,'#151321'],[.65,'#30263d'],[1,'#05050c']]);
  ctx.fillRect(-6,0,12,75);
  ctx.beginPath();ctx.roundRect(-13,-33,26,39,12);ctx.fillStyle=gradient(ctx,-33,39,[[0,'#b9a3c8'],[.25,'#34283e'],[1,'#080710']]);ctx.fill();
  ctx.save();ctx.beginPath();ctx.roundRect(-13,-33,26,39,12);ctx.clip();
  ctx.strokeStyle='rgba(223,202,237,.25)';ctx.lineWidth=.6;
  for(let k=-30;k<4;k+=3){ctx.beginPath();ctx.moveTo(-13,k);ctx.lineTo(13,k);ctx.stroke();}
  for(let k=-10;k<13;k+=3){ctx.beginPath();ctx.moveTo(k,-33);ctx.lineTo(k,6);ctx.stroke();}ctx.restore();
  cut(ctx,-21,1,42,26,3);ctx.fillStyle=gradient(ctx,1,26,[[0,'#fff5e3'],[.16,color],[.85,color],[1,'#180a29']]);ctx.fill();ctx.strokeStyle='#e9d3ee';ctx.lineWidth=.7;ctx.stroke();
  text(ctx,label,0,19,11,'#fff9f6','center');
  ctx.restore();
}

// Region 8: distinct backdrop, light, character, foreground and vignette layers.
export function paintBattleStage(ctx: Ctx,art: BattleArt): void {
  ctx.fillStyle='#13061c';ctx.fillRect(0,0,390,844);
  if(ready(art.background)) {
    ctx.drawImage(art.background,0,0,art.background.naturalWidth,art.background.naturalHeight*.57,0,0,390,325);
  }
  ctx.save();
  ctx.fillStyle=gradient(ctx,0,325,[[0,'rgba(35,5,90,.12)'],[.5,'rgba(48,4,87,.35)'],[1,'rgba(40,5,69,.8)']]);ctx.fillRect(0,0,390,325);
  ctx.globalCompositeOperation='screen';
  const halo=ctx.createRadialGradient(222,138,12,222,138,204);halo.addColorStop(0,'rgba(255,204,150,.6)');halo.addColorStop(.5,'rgba(176,72,247,.2)');halo.addColorStop(1,'rgba(100,0,170,0)');ctx.fillStyle=halo;ctx.fillRect(0,0,390,325);
  ctx.restore();
  energy(ctx);
  const boss=art.expression==='attack'?art.attack:art.boss;
  if(ready(boss)) {
    ctx.save();ctx.beginPath();ctx.rect(0,0,390,322);ctx.clip();
    const srcH=boss.naturalHeight*.55;
    const height=405;const width=boss.naturalWidth*height/srcH;
    ctx.drawImage(boss,0,0,boss.naturalWidth,srcH,24,7,width,height);
    ctx.restore();
  }
  microphone(ctx,259,266,-.48,'PRESS','#ad183c',1.15);
  microphone(ctx,308,270,.27,'TV','#2847a2',1.18);
  microphone(ctx,359,269,.52,'NEWS','#234e81',1.2);
  ctx.fillStyle=gradient(ctx,259,70,[[0,'rgba(18,5,29,0)'],[1,'#14051f']]);ctx.fillRect(0,259,390,70);
  // Foreground energy is kept to the sides, leaving the face clear.
  ctx.save();ctx.beginPath();ctx.rect(0,0,36,325);ctx.rect(360,0,30,325);ctx.clip();energy(ctx);ctx.restore();
}

// Regions 1 & 2. All interactive hit targets stay at their previously verified coordinates.
export function paintBattleControls(ctx: Ctx, art: BattleArt): void {
  metalFrame(ctx,8,8,73,30,'#d982ff',7);text(ctx,'關卡 1-1',44,28,13,'','center',true);
  text(ctx,'◆ 戰鬥議場',12,52,10,'#fff0d5');
  metalFrame(ctx,88,8,39,26,'#e19cff',8);text(ctx,'新盤',107.5,26,11,'#fff9e9','center');
  metalFrame(ctx,248,8,84,26,'#d982ff',10);text(ctx,art.expression==='idle'?'表情 · 待機':'表情 · 出招',290,26,11,'#fff8e5','center');
  metalFrame(ctx,339,8,42,26,'#f2b94f',10);
  ctx.save();ctx.fillStyle='#ffe68f';
  if(art.paused) { ctx.beginPath();ctx.moveTo(356,14);ctx.lineTo(367,21);ctx.lineTo(356,28);ctx.closePath();ctx.fill(); }
  else { ctx.fillRect(354,15,4,13);ctx.fillRect(362,15,4,13); }
  ctx.restore();
}

// Region 3 displays actual practice state, never fictional active debuffs.
export function paintBattleIdentity(ctx: Ctx): void {
  ctx.save();ctx.translate(324,67);ctx.rotate(-.055);
  metalFrame(ctx,-57,-24,114,45,'#d97dff',12);
  ctx.save();ctx.scale(1.5,.8);laurel(ctx,0,0,1.55);ctx.restore();text(ctx,'許小心',0,4,25,'','center',true);
  text(ctx,'立 法 戰 將',0,24,10,'#fff1dc','center');text(ctx,'★★★★★',0,40,15,'','center',true);
  ctx.restore();
  metalFrame(ctx,8,184,91,30,'#bc6ef1',5);text(ctx,'轉珠練習',16,204,11);text(ctx,'∞',85,205,21,'','right',true);
  const rows:[string,string,string][]=[['◷','首次交換計時','#69c9ff'],['✦','八方向自由拖曳','#cf8aff'],['◆','美術候選預覽','#f6c64b']];
  rows.forEach(([icon,label,color],i)=>{
    const y=219+i*18;metalFrame(ctx,8,y,105,15,color,4);
    text(ctx,icon,17,y+11,11,color);text(ctx,label,30,y+11,9.5,'#f2e6f8');
  });
}

export function paintBattleTitle(ctx: Ctx): void {
  // Region 4: crest and boss HP, avoiding a large opaque capsule over the character.
  metalFrame(ctx,95,274,215,24,'#b85cff',11);
  laurel(ctx,115,286,.75);laurel(ctx,291,286,.75);
  jewel(ctx,119,285,10,'#9b32e8');text(ctx,'戰 鬥 議 場',210,292,18,'','center',true);
  paintVitalBar(ctx,22,303,346,16,'#f82435','1,250,000 / 1,250,000');
}

export function paintBattleTeam(ctx: Ctx,art: BattleArt): void {
  // Region 5: five separate preview portraits and skill-energy rails.
  const crops=[38,214,392,572,754];
  for(let i=0;i<5;i++) {
    const x=22+i*70;
    metalFrame(ctx,x,328,65,62,['#f9493b','#46c7ff','#75de48','#ffd452','#d565ff'][i],5);
    ctx.save();cut(ctx,x+2,330,61,57,4);ctx.clip();
    if(ready(art.reference))ctx.drawImage(art.reference,crops[i]!,788,149,137,x+1,329,63,59);
    ctx.restore();
    ctx.fillStyle=gradient(ctx,391,5,[[0,'#fff6b8'],[.4,'#f6b32d'],[1,'#59320d']]);ctx.beginPath();ctx.roundRect(x+3,392,59,4,2);ctx.fill();
    sparkle(ctx,x+58,332,2.5);
  }
}

export function paintVitalBar(ctx: Ctx,x: number,y: number,w: number,h: number,color: string,label: string): void {
  metalFrame(ctx,x,y,w,h,color,h/2);
  ctx.save();cut(ctx,x+3,y+3,w-6,h-6,h/2);ctx.clip();
  ctx.fillStyle=gradient(ctx,y,h,[[0,'#fffbd9'],[.18,color],[.48,color],[.58,'#c00f3d'],[1,'#4e0827']]);ctx.fillRect(x+3,y+3,w-6,h-6);
  ctx.fillStyle='rgba(255,255,255,.32)';ctx.fillRect(x+6,y+3,w-12,2);ctx.restore();
  text(ctx,label,x+w/2,y+h-3,h<18?10:11,'#fff8f4','center');
}
export function paintBattlePlayerHp(ctx: Ctx): void {
  paintVitalBar(ctx,35,402,339,15,'#fa369a','238,560 / 238,560');
  jewel(ctx,23,409,10,'#f2369b');text(ctx,'♥',23,414,17,'#ffe0ee','center');
}

// Region 6: only the border changes; the playable 360×300 board remains untouched.
export function paintBoardTrim(ctx: Ctx): void {
  metalFrame(ctx,8,421,374,314,'#b757ed',9);
  for(const [x,y,sx,sy] of [[10,423,1,1],[380,423,-1,1],[10,733,1,-1],[380,733,-1,-1]]) {
    ctx.save();ctx.translate(x!,y!);ctx.scale(sx!,sy!);
    ctx.beginPath();ctx.moveTo(0,16);ctx.lineTo(0,3);ctx.lineTo(3,0);ctx.lineTo(17,0);ctx.lineTo(7,6);ctx.closePath();ctx.fillStyle='#f8d474';ctx.fill();
    ctx.beginPath();ctx.moveTo(3,11);ctx.lineTo(3,3);ctx.lineTo(11,3);ctx.strokeStyle='#fff5c8';ctx.lineWidth=1;ctx.stroke();ctx.restore();
  }
}

// Region 7: separate portrait, skill copy, scene effects and icon. Never a baked fake UI.
export function paintBattleBanner(ctx: Ctx,art: BattleArt): void {
  metalFrame(ctx,8,741,374,88,'#dc48ff',9);
  ctx.save();cut(ctx,11,744,368,82,7);ctx.clip();
  const glow=ctx.createRadialGradient(322,778,2,322,778,145);glow.addColorStop(0,'#793596');glow.addColorStop(.35,'#321347');glow.addColorStop(1,'#140b21');ctx.fillStyle=glow;ctx.fillRect(11,744,368,82);
  ctx.save();ctx.translate(197,525);ctx.scale(.5,.85);energy(ctx);ctx.restore();
  if(ready(art.face)) {
    ctx.drawImage(art.face,0,0,art.face.naturalWidth,art.face.naturalHeight,13,744,78,88);
  }
  // Slanted portrait divider echoes the battle-card composition.
  ctx.beginPath();ctx.moveTo(93,744);ctx.lineTo(78,826);ctx.strokeStyle='#ffd36b';ctx.lineWidth=2;ctx.stroke();
  jewel(ctx,348,781,18,'#9843e8');
  ctx.save();ctx.translate(348,781);ctx.rotate(-.4);ctx.strokeStyle='#fff2d3';ctx.lineWidth=2;
  for(let i=-1;i<=1;i++){ctx.beginPath();ctx.arc(i*6,-i*4,5,Math.PI*.2,Math.PI*1.5);ctx.stroke();}ctx.restore();
  text(ctx,'言 語 攻 擊',105,767,21,'','left',true);
  ctx.strokeStyle='rgba(237,180,78,.5)';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(104,775);ctx.lineTo(318,775);ctx.stroke();
  text(ctx,art.lastCombo>0?`上一回合 ${art.lastCombo} Combo`:'按住符石，沿途連續交換',104,793,11,'#fff2e0');
  text(ctx,'首換起計 5 秒 · 放手結算',104,809,10,'#d7bfe7');
  ctx.restore();
  ctx.save();ctx.font=`9px ${FONT}`;ctx.textAlign='center';ctx.fillStyle='#c3a6cf';ctx.fillText('開發預覽 · 美術待驗收 · 戰鬥數值尚未接上',195,840);ctx.restore();
}
