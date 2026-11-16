/** Presentation regions follow the user's 1–8 component diagram. Coordinates are logical 390×844. */
export type BattleArt = {
  plaque: HTMLImageElement;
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
  ctx.shadowColor='#07000e';ctx.shadowBlur=4;ctx.shadowOffsetY=2;
  ctx.beginPath();ctx.roundRect(x,y,w,h,corner);ctx.fillStyle=gradient(ctx,y,h,[[0,'#5b485a'],[.15,'#24172a'],[.5,'#090710'],[1,'#211127']]);ctx.fill();
  ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  ctx.strokeStyle=gradient(ctx,y,h,[[0,'#fff4ad'],[.3,'#ba7d25'],[.55,'#f6d66b'],[1,'#744514']]);ctx.lineWidth=1.7;ctx.stroke();
  ctx.beginPath();ctx.roundRect(x+2,y+2,w-4,h-4,Math.max(2,corner-2));ctx.strokeStyle='rgba(255,245,205,.25)';ctx.lineWidth=.6;ctx.stroke();
  ctx.fillStyle=accent;ctx.globalAlpha=.18;ctx.fillRect(x+corner,y+h-3,w-corner*2,1);ctx.restore();
}

function plaque(ctx: Ctx,art: BattleArt,x: number,y: number,w: number,h: number): void {
  if(ready(art.plaque))ctx.drawImage(art.plaque,x,y,w,h);
  else metalFrame(ctx,x,y,w,h);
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
  ctx.beginPath();ctx.roundRect(-13,-33,26,39,12);ctx.fillStyle=gradient(ctx,-33,39,[[0,'#65546e'],[.25,'#211b29'],[1,'#06050b']]);ctx.fill();
  ctx.save();ctx.beginPath();ctx.roundRect(-13,-33,26,39,12);ctx.clip();
  ctx.strokeStyle='rgba(223,202,237,.12)';ctx.lineWidth=.6;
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
    ctx.save();
    // Depth of field and lower local contrast apply only to the far layer, never the face or HUD.
    ctx.filter='blur(2px) saturate(70%) brightness(62%) contrast(85%)';
    ctx.drawImage(art.background,0,0,art.background.naturalWidth,art.background.naturalHeight,-3,-3,396,331);
    ctx.restore();
  }
  ctx.save();
  const separation=ctx.createRadialGradient(215,138,30,215,138,207);
  separation.addColorStop(0,'rgba(9,10,35,.42)');
  separation.addColorStop(.65,'rgba(13,10,38,.24)');
  separation.addColorStop(1,'rgba(16,5,33,0)');
  ctx.fillStyle=separation;ctx.fillRect(0,0,390,325);
  ctx.fillStyle=gradient(ctx,0,325,[[0,'rgba(12,8,32,.06)'],[.5,'rgba(22,8,38,.04)'],[1,'rgba(24,5,37,.65)']]);ctx.fillRect(0,0,390,325);
  // Restrict energy streaks to the outer edges and keep them behind the character.
  ctx.beginPath();ctx.rect(0,0,30,325);ctx.rect(365,0,25,325);ctx.clip();
  ctx.globalAlpha=.3;energy(ctx);ctx.restore();
  const boss=art.expression==='attack'?art.attack:art.boss;
  if(ready(boss)) {
    ctx.save();ctx.beginPath();ctx.rect(0,0,390,322);ctx.clip();
    const srcH=boss.naturalHeight*.55;
    const height=458;const width=boss.naturalWidth*height/srcH;
    // Process only the displayed portrait layer, once when the stage cache rebuilds.
    // A small alpha erosion removes colored matte fringes without blurring facial detail.
    const scale=ctx.getTransform().a;
    const portrait=document.createElement('canvas');
    portrait.width=Math.round(390*scale);portrait.height=Math.round(325*scale);
    const painter=portrait.getContext('2d');
    if(painter) {
      painter.scale(scale,scale);painter.imageSmoothingQuality='high';
      painter.drawImage(boss,0,0,boss.naturalWidth,srcH,6,4,width,height);
      const pixels=painter.getImageData(0,0,portrait.width,portrait.height);
      const original=new Uint8ClampedArray(pixels.data);
      const radius=Math.ceil(scale*.5);
      for(let y=radius;y<portrait.height-radius;y++) for(let x=radius;x<portrait.width-radius;x++) {
        const i=(y*portrait.width+x)*4;
        if(!original[i+3])continue;
        let alpha=original[i+3]!;
        for(let offset=1;offset<=radius;offset++) {
          alpha=Math.min(alpha,original[i-offset*4+3]!,original[i+offset*4+3]!,
            original[i-offset*portrait.width*4+3]!,original[i+offset*portrait.width*4+3]!);
        }
        if(original[i+1]!>original[i]!*1.12 && original[i+1]!>original[i+2]!*1.08 &&
          original[i+1]!-Math.min(original[i]!,original[i+2]!)>35)alpha=0;
        pixels.data[i+3]=alpha;
      }
      painter.putImageData(pixels,0,0);
      ctx.imageSmoothingQuality='high';ctx.filter='contrast(104%) saturate(98%)';
      ctx.shadowColor='rgba(3,2,12,.85)';ctx.shadowBlur=7*scale;ctx.shadowOffsetY=3*scale;
      ctx.drawImage(portrait,0,0,390,325);
    }
    ctx.restore();
  }
  ctx.save();ctx.filter='brightness(65%) saturate(70%) contrast(115%)';
  microphone(ctx,252,278,-.46,'PRESS','#ad183c',1.25);
  microphone(ctx,304,278,.27,'TV','#2847a2',1.3);
  microphone(ctx,355,279,.52,'NEWS','#234e81',1.35);
  ctx.restore();
  ctx.fillStyle=gradient(ctx,259,70,[[0,'rgba(18,5,29,0)'],[1,'#14051f']]);ctx.fillRect(0,259,390,70);
  // No additive light is drawn over the face or foreground: it would flatten their contrast.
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
export function paintBattleIdentity(ctx: Ctx,art: BattleArt): void {
  // Rich painted crest, with live names kept separate from the artwork.
  ctx.save();ctx.translate(315,72);ctx.rotate(-.09);
  plaque(ctx,art,-74,-32,148,63);
  text(ctx,'許小心',0,6,27,'','center',true);
  text(ctx,'立 法 戰 將',0,30,10,'#fff1dc','center');
  text(ctx,'★★★★★',0,46,15,'','center',true);ctx.restore();

  // Comic speech burst sits in the negative space beside the face, never on top of it.
  ctx.save();ctx.translate(49,143);ctx.rotate(-.09);
  ctx.beginPath();
  const points=[[-44,-27],[-29,-26],[-24,-36],[-11,-29],[1,-37],[10,-28],[29,-33],[27,-21],[43,-22],[37,-7],[48,0],[37,9],[43,24],[26,23],[21,33],[9,28],[-2,36],[-13,28],[-28,34],[-28,23],[-44,25],[-39,9],[-49,2],[-39,-9]];
  points.forEach(([x,y],i)=>i?ctx.lineTo(x!,y!):ctx.moveTo(x!,y!));ctx.closePath();
  ctx.shadowColor='#f847e4';ctx.shadowBlur=6;ctx.fillStyle='#fff9e7';ctx.fill();ctx.shadowBlur=0;
  ctx.lineWidth=2.5;ctx.strokeStyle='#241022';ctx.stroke();
  ctx.lineWidth=.7;ctx.strokeStyle='#f3b735';ctx.stroke();
  ctx.font=`900 14px ${FONT}`;ctx.textAlign='center';ctx.fillStyle='#161020';
  ctx.fillText(art.expression==='attack'?'這回合，':'準備好了？',0,-7);
  ctx.fillText(art.expression==='attack'?'換我發言！':'換你出招！',0,13);ctx.restore();

  metalFrame(ctx,8,201,83,29,'#bc6ef1',6);text(ctx,'練習回合',15,220,10);text(ctx,'∞',84,222,23,'','right',true);
  const rows:[string,string,string][]=[['◷','轉珠時間 5 秒','#69c9ff'],['✦','八方向連續交換','#cf8aff']];
  rows.forEach(([icon,label,color],i)=>{
    const y=236+i*18;metalFrame(ctx,8,y,106,15,color,4);
    text(ctx,icon,17,y+11,11,color);text(ctx,label,30,y+11,9.5,'#f2e6f8');
  });
}

export function paintBattleTitle(ctx: Ctx,art: BattleArt): void {
  // Painted boss crest replaces the old geometric capsule.
  plaque(ctx,art,76,268,245,37);
  text(ctx,'戰 鬥 議 場',200,294,19,'','center',true);
  paintVitalBar(ctx,22,305,346,14,'#f82435','1,250,000 / 1,250,000');
}

export function paintBattleTeam(ctx: Ctx,art: BattleArt): void {
  // Region 5: five separate preview portraits and skill-energy rails.
  const crops=[38,214,392,572,754];
  for(let i=0;i<5;i++) {
    const x=22+i*70;
    ctx.save();ctx.shadowBlur=7;ctx.shadowColor=['#f9493b','#46c7ff','#75de48','#ffd452','#d565ff'][i]!;
    ctx.fillStyle='#3b1c15';ctx.beginPath();ctx.roundRect(x,328,65,62,5);ctx.fill();ctx.restore();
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
export function paintBoardTrim(ctx: Ctx,art: BattleArt): void {
  if(!ready(art.reference)){metalFrame(ctx,8,421,374,314,'#b757ed',9);return;}
  // Sample only the clean vertical gold rail, then rotate it for the horizontal edges.
  // Reusing the source top edge would include baked HP/orb pixels from the reference.
  const rail = (x: number,y: number,length: number,rotation: number) => {
    ctx.save();ctx.translate(x,y);ctx.rotate(rotation);
    ctx.drawImage(art.reference,25,1050,8,330,0,0,7,length);ctx.restore();
  };
  rail(8,428,300,0);rail(375,428,300,0);
  rail(15,428,360,-Math.PI/2);rail(375,728,360,Math.PI/2);
  for(const [x,y] of [[12,425],[378,425],[12,731],[378,731]]) {
    ctx.save();ctx.translate(x!,y!);ctx.rotate(Math.PI/4);
    ctx.fillStyle=gradient(ctx,-3,6,[[0,'#fff3a5'],[.45,'#e8ad29'],[1,'#8a480d']]);
    ctx.fillRect(-3,-3,6,6);ctx.strokeStyle='#fff8c2';ctx.lineWidth=.5;ctx.strokeRect(-3,-3,6,6);ctx.restore();
  }
}

// Region 7: separate portrait, skill copy, scene effects and icon. Never a baked fake UI.
export function paintBattleBanner(ctx: Ctx,art: BattleArt): void {
  // Wide illustrated enamel and gold scrolls; copy and portrait are separate layers.
  plaque(ctx,art,0,735,390,102);
  if(ready(art.face)) {
    ctx.save();ctx.beginPath();ctx.moveTo(12,745);ctx.lineTo(98,745);ctx.lineTo(80,824);ctx.lineTo(12,824);ctx.closePath();ctx.clip();
    ctx.drawImage(art.face,0,0,art.face.naturalWidth,art.face.naturalHeight,7,738,93,104);ctx.restore();
  }
  ctx.save();ctx.translate(103,755);ctx.transform(1,0,-.15,1,0,0);
  text(ctx,'言語攻擊',0,17,24,'','left',true);ctx.restore();
  text(ctx,art.lastCombo>0?`上一回合 ${art.lastCombo} Combo`:'按住符石，沿途連續交換',104,794,11,'#fff2e0');
  text(ctx,'首換起計 5 秒 · 放手結算',104,810,10,'#d7bfe7');
  jewel(ctx,340,788,15,'#9843e8');
}
