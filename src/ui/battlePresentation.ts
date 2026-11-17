import { DIFFICULTIES } from '../core/battle/difficulty';
import {paintCityAdvisor,paintCityAdvisorTag} from './cityAdvisor';
import {paintShenPortrait} from './shenPresentation';
import {drawOrbShape} from '../orbs/drawOrb';
import {CIVIC_KINDS} from '../orbs/civicDesign';
import { paintCityPortrait, keyedSprite } from './keyedSprite';
import { forecastAction, bossName, sceneName, actionName, moveDuration } from '../core/battle/round';
import { cleanPortraitAlpha, paintPortraitRig, EXPRESSION_LABELS, type Expression, type Portraits } from "./portraitRig";
import { sharpenPortrait } from "./portraitSharpen";
/** Presentation regions follow the user's 1–8 component diagram. Coordinates are logical 390×844. */
export type BattleArt = {
  shenSuitPortrait:HTMLImageElement;
  shenChamber:HTMLImageElement;
  shenBackground:HTMLImageElement;
  shenPortrait:HTMLImageElement;
  cityAdvisor:HTMLImageElement;
  cityBackground:HTMLImageElement;
  cityBodies:{suit:HTMLImageElement;crown:HTMLImageElement};
  board: import('../core/board').Board;
  debug: boolean;
  battle: import('../core/battle/round').Battle;
  look: 'baseline' | 'balanced' | 'crisp';
  plaque: HTMLImageElement;
  background: HTMLImageElement;
  reference: HTMLImageElement;
  boss: HTMLImageElement;
  portraits: Portraits;
  expression: Expression;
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
  const background=art.battle.stage==='shen'?(art.battle.phase===1?art.shenChamber:art.shenBackground):art.battle.stage==='chiang'?art.cityBackground:art.background;
  if(ready(background)) {
    ctx.save();
    if(art.look === 'balanced')ctx.filter='brightness(90%)';
    if(art.battle.stage==='chiang'&&art.battle.phase===2)ctx.filter='brightness(85%) hue-rotate(30deg)';
    ctx.drawImage(background,0,0,background.naturalWidth,background.naturalHeight,0,0,390,325);
    ctx.restore();
  }
  ctx.save();
  ctx.fillStyle=gradient(ctx,0,325,[[0,'rgba(35,5,90,0)'],[.5,'rgba(48,4,87,.06)'],[1,'rgba(40,5,69,.55)']]);ctx.fillRect(0,0,390,325);
  ctx.globalCompositeOperation='screen';
  const halo=ctx.createRadialGradient(222,138,12,222,138,204);halo.addColorStop(0,'rgba(255,204,150,.6)');halo.addColorStop(.5,'rgba(176,72,247,.2)');halo.addColorStop(1,'rgba(100,0,170,0)');ctx.fillStyle=halo;ctx.fillRect(0,0,390,325);
  ctx.restore();
  energy(ctx);
  const portrait=art.portraits[art.expression];
  if(art.battle.stage==='shen') {
    paintShenPortrait(ctx,art.battle.phase===1?art.shenSuitPortrait:art.shenPortrait,art.look==='baseline'?0:.2,art.battle.phase);
  } else if(art.battle.stage==='chiang') {
    if(art.battle.phase===2)paintCityAdvisor(ctx,art.cityAdvisor);
    paintCityPortrait(ctx,art.cityBodies[art.battle.phase===1?'suit':'crown'],art.battle.phase,art.look==='baseline'?0:.2);
    if(art.battle.phase===2)paintCityAdvisorTag(ctx,art.cityAdvisor);
  } else if(ready(portrait)) {
    ctx.save();ctx.beginPath();ctx.rect(0,0,390,322);ctx.clip();
    const scale=ctx.getTransform().a;
    const surface=document.createElement('canvas');
    surface.width=Math.round(390*scale);surface.height=Math.round(325*scale);
    const painter=surface.getContext('2d');
    if(painter) {
      painter.scale(scale,scale);
      paintPortraitRig(painter,art.boss,portrait);
      const pixels=painter.getImageData(0,0,surface.width,surface.height);
      cleanPortraitAlpha(pixels.data);
      if(art.look !== 'baseline')sharpenPortrait(pixels.data,surface.width,surface.height,.2);
      painter.putImageData(pixels,0,0);
      ctx.drawImage(surface,0,0,390,325);
    }
    ctx.restore();
  }
  if(art.battle.stage!=='shen') {
  microphone(ctx,252,278,-.46,'PRESS','#ad183c',1.25);
  microphone(ctx,304,278,.27,'TV','#2847a2',1.3);
  microphone(ctx,355,279,.52,'NEWS','#234e81',1.35);
  }
  ctx.fillStyle=gradient(ctx,259,70,[[0,'rgba(18,5,29,0)'],[1,'#14051f']]);ctx.fillRect(0,259,390,70);
  // Foreground energy is kept to the sides, leaving the face clear.
  ctx.save();ctx.beginPath();ctx.rect(0,0,36,325);ctx.rect(360,0,30,325);ctx.clip();energy(ctx);ctx.restore();
}

// Regions 1 & 2. All interactive hit targets stay at their previously verified coordinates.
export function paintBattleControls(ctx: Ctx, art: BattleArt): void {
  metalFrame(ctx,8,8,73,30,'#d982ff',7);text(ctx,(art.battle.stage==='chiang'||art.battle.stage==='shen')?`階段 ${art.battle.phase}/2`:'關卡 1-1',44,28,13,'','center',true);
  text(ctx,'◆ '+sceneName(art.battle),12,52,10,'#fff0d5');
  text(ctx,DIFFICULTIES[art.battle.difficulty].name,377,52,10,'#fff0d5','right');
  metalFrame(ctx,88,8,39,26,'#e19cff',8);text(ctx,'重來',107.5,26,11,'#fff9e9','center');
  metalFrame(ctx,248,8,84,26,'#d982ff',10);text(ctx,art.debug?'表情 · '+EXPRESSION_LABELS[art.expression]:'第 '+(art.battle.turn+1)+' 回合',290,26,11,'#fff8e5','center');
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
  text(ctx,bossName(art.battle),0,6,27,'','center',true);
  text(ctx,art.battle.stage==='shen'?(art.battle.phase===1?'立 院 學 霸':'洋 流 演 說 家'):art.battle.stage==='chiang'?(art.battle.phase===1?'市 政 戰 將':'王 冠 主 場'):'立 法 戰 將',0,30,10,'#fff1dc','center');
  text(ctx,'★★★★★',0,46,15,'','center',true);ctx.restore();

  // Comic speech burst sits in the negative space beside the face, never on top of it.
  ctx.save();ctx.translate(49,art.battle.stage==='chiang'?162:143);ctx.rotate(-.09);
  ctx.beginPath();
  const points=[[-44,-27],[-29,-26],[-24,-36],[-11,-29],[1,-37],[10,-28],[29,-33],[27,-21],[43,-22],[37,-7],[48,0],[37,9],[43,24],[26,23],[21,33],[9,28],[-2,36],[-13,28],[-28,34],[-28,23],[-44,25],[-39,9],[-49,2],[-39,-9]];
  points.forEach(([x,y],i)=>i?ctx.lineTo(x!,y!):ctx.moveTo(x!,y!));ctx.closePath();
  ctx.shadowColor='#f847e4';ctx.shadowBlur=6;ctx.fillStyle='#fff9e7';ctx.fill();ctx.shadowBlur=0;
  ctx.lineWidth=2.5;ctx.strokeStyle='#241022';ctx.stroke();
  ctx.lineWidth=.7;ctx.strokeStyle='#f3b735';ctx.stroke();
  ctx.font=`900 14px ${FONT}`;ctx.textAlign='center';ctx.fillStyle='#161020';
  if(art.battle.stage==='xu') {
    ctx.font=`900 12px ${FONT}`;
    ctx.fillText('照片牌發動！',0,-12);
    ctx.fillText('輿論風暴',0,6);
    ctx.fillText('開場！',0,24);
  } else if(art.battle.stage==='shen') {
    ctx.font=`900 10.5px ${FONT}`;
    ['這不是單一事件！','而是系統性的','認知作戰威脅！'].forEach((line,i)=>ctx.fillText(line,0,-12+i*18));
  } else if(art.battle.phase===2) {
    // Keep the defining crown-stage line visible; charge warnings have their own HUD row.
    ctx.font=`900 10.5px ${FONT}`;
    ['問 A 答 B？','這是整體考量！','你們要有','更高的視野！'].forEach((line,i)=>ctx.fillText(line,0,-20+i*15));
  } else {
    ctx.fillText('臺北隊！',0,-7);
    ctx.fillText('全力以赴！',0,13);
  }
  ctx.restore();

  metalFrame(ctx,8,201,83,29,'#bc6ef1',6);text(ctx,'戰鬥回合',15,220,10);text(ctx,String(art.battle.turn+1),84,222,23,'','right',true);
  const rows:[string,string,string][]=[['◷',`轉珠${moveDuration(art.battle)/1000}秒${art.battle.shortMoveTurns?' · 1回合':''}`,art.battle.shortMoveTurns?'#ff96dc':'#69c9ff'],['✦',art.battle.stage==='shen'&&art.battle.counterReady?'A+ 待命 · 受擊反擊':art.battle.stage==='shen'&&art.battle.englishTurns?'英文遮蔽 · 1 回合':art.battle.charging?'警報蓄力 · 下回合':art.battle.shield?(art.battle.stage==='chiang'?'鮮乳護盾 · 減傷':'戰鬥藍：減傷 50%'):art.board.cells.flat().includes('OBSTACLE')?`障礙${art.board.cells.flat().filter(k=>k==='OBSTACLE').length} · 鄰消清除`:'八方向連續交換','#cf8aff']];
  rows.forEach(([icon,label,color],i)=>{
    const y=236+i*18;metalFrame(ctx,8,y,106,15,color,4);
    text(ctx,icon,17,y+11,11,color);text(ctx,label,30,y+11,9.5,'#f2e6f8');
  });
}

export function paintBattleTitle(ctx: Ctx,art: BattleArt): void {
  // Painted boss crest replaces the old geometric capsule.
  plaque(ctx,art,76,268,245,37);
  text(ctx,sceneName(art.battle),200,294,19,'','center',true);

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
    // Explicit element badge remains consistent even when SVG loads fall back to vectors.
    ctx.fillStyle='#24162c';ctx.fillRect(x+1,329,25,25);drawOrbShape(ctx,CIVIC_KINDS[i]!,x+14,342,12);
    ctx.fillStyle=gradient(ctx,391,5,[[0,'#fff6b8'],[.4,'#f6b32d'],[1,'#59320d']]);ctx.beginPath();ctx.roundRect(x+3,392,59,4,2);ctx.fill();
    sparkle(ctx,x+58,332,2.5);
  }
}

export function paintVitalBar(ctx: Ctx,x: number,y: number,w: number,h: number,color: string,label: string,ratio = 1): void {
  metalFrame(ctx,x,y,w,h,color,h/2);
  ctx.save();cut(ctx,x+3,y+3,w-6,h-6,h/2);ctx.clip();
  ctx.fillStyle=gradient(ctx,y,h,[[0,'#fffbd9'],[.18,color],[.48,color],[.58,'#c00f3d'],[1,'#4e0827']]);ctx.fillRect(x+3,y+3,(w-6)*Math.max(0,Math.min(1,ratio)),h-6);
  ctx.fillStyle='rgba(255,255,255,.32)';ctx.fillRect(x+6,y+3,w-12,2);ctx.restore();
  text(ctx,label,x+w/2,y+h-3,h<18?10:11,'#fff8f4','center');
}
export function paintBattlePlayerHp(ctx: Ctx,hp: number,maxHp: number,ratio = hp/maxHp): void {
  paintVitalBar(ctx,35,402,339,15,'#fa369a',`${hp.toLocaleString('en-US')} / ${maxHp.toLocaleString('en-US')}`,ratio);
  drawOrbShape(ctx,'HEART',23,409,12.8);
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
  const avatar=art.portraits[art.expression];
  const cityAvatar=art.battle.stage==='shen'?keyedSprite(art.battle.phase===1?art.shenSuitPortrait:art.shenPortrait):art.battle.stage==='chiang'?keyedSprite(art.cityBodies[art.battle.phase===1?'suit':'crown']):null;
  if(cityAvatar||ready(avatar)) {
    ctx.save();ctx.beginPath();ctx.moveTo(12,745);ctx.lineTo(98,745);ctx.lineTo(80,824);ctx.lineTo(12,824);ctx.closePath();ctx.clip();
    if(cityAvatar&&art.battle.stage==='shen')ctx.drawImage(cityAvatar,cityAvatar.width*(art.battle.phase===1?.12:.15),cityAvatar.height*(art.battle.phase===1?.04:0),cityAvatar.width*(art.battle.phase===1?.76:.64),cityAvatar.height*(art.battle.phase===1?.77:.55),7,738,93,104);else if(cityAvatar)ctx.drawImage(cityAvatar,cityAvatar.width*(art.battle.phase===1?.34:.26),cityAvatar.height*(art.battle.phase===1?0:.04),cityAvatar.width*.43,cityAvatar.height*.48,7,738,93,104);else ctx.drawImage(avatar,460,65,650,780,7,738,93,104);ctx.restore();
  }
  ctx.save();ctx.translate(103,755);ctx.transform(1,0,-.15,1,0,0);
  text(ctx,art.battle.outcome!=='playing'?'再戰一次':'敵 人 預 告',0,17,24,'','left',true);ctx.restore();
  text(ctx,art.battle.outcome!=='playing'?'點底部重試本局':`下次：${actionName(art.battle,forecastAction(art.battle))}`,104,794,10,'#fff2e0');
  text(ctx,art.battle.outcome!=='playing'?'點此重試':art.debug?'點此預覽三段神態演出':art.battle.stage==='shen'?(art.battle.counterReady?'A+ 反擊待命 · 受擊後回擊':art.battle.englishTurns?'字母遮蔽 1 回合 · 保留屬性標籤':forecastAction(art.battle)==='counter'?'下回合架起反擊防禦':forecastAction(art.battle)==='english'?'字母將遮蔽 8 格圖案':forecastAction(art.battle)==='ocean'?'人浪→海嘯 · 全盤 30 珠重排':art.battle.phase===1?'第 1 階段 · 擊倒後便服群眾接戰':'第 2 階段 · 擊倒才正式通關'):art.battle.charging?'蓄力中！下次敵方行動將爆發':art.battle.stage==='chiang'?(art.battle.phase===1?'第 1 階段 · 擊倒後皇冠版接戰':'第 2 階段 · 擊倒才正式通關'):art.battle.shortMoveTurns?'轉珠縮為 3 秒 · 用完此回合解除':art.battle.shield?'護盾減傷 50% · 下次普攻強化':forecastAction(art.battle)==='shock'?'傷害＋3 顆障礙 · 鄰消可清除':forecastAction(art.battle)==='ultimate'?'全隊傷害 · 下回合轉珠縮為 3 秒':'按住符石，沿途連續交換',104,810,10,'#d7bfe7');
  drawOrbShape(ctx,'DARK',340,788,19);
}
