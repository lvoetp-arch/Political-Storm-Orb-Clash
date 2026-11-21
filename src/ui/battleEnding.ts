import {WEN_DIALOGUE} from '../content/wenArt';
import {CAI_DIALOGUE} from '../content/caiArt';
import {XU_DIALOGUE} from '../content/xuArt';
import { summarizeBattle } from '../core/battle/summary';
import { CATEGORY_NAMES, type BattleEvent } from '../core/battle/events';
import { DIFFICULTIES } from '../core/battle/difficulty';
import { metalFrame } from './battlePresentation';
import type { Portraits } from './portraitRig';
import type { Battle } from '../core/battle/round';
import { bossName, sceneName } from '../core/battle/round';
import { keyedSprite } from './keyedSprite';

export type EndingStats = {bestCombo:number;healing:number};
export function paintBattleEnding(ctx:CanvasRenderingContext2D,battle:Battle,stats:EndingStats,portraits:Portraits,background:HTMLImageElement,cityPortrait?:HTMLImageElement|HTMLCanvasElement,events:readonly BattleEvent[]=[]):void {
  const won=battle.outcome==='won';const accent=won?'#ffe28a':'#e7a4ff';
  ctx.save();
  ctx.fillStyle=won?'#150e15':'#120b23';ctx.fillRect(0,0,390,844);
  if(background.complete&&background.naturalWidth) {
    ctx.save();ctx.globalAlpha=won?.42:.24;ctx.drawImage(background,0,0,390,520);ctx.restore();
  }
  const halo=ctx.createRadialGradient(195,260,10,195,260,290);
  halo.addColorStop(0,won?'rgba(255,198,66,.6)':'rgba(151,43,226,.55)');halo.addColorStop(1,'transparent');
  ctx.fillStyle=halo;ctx.fillRect(0,0,390,550);
  // Fixed decorations: no perpetual particle loop on the result screen.
  ctx.strokeStyle=won?'#efb54d':'#753f94';ctx.lineWidth=1;
  for(let i=0;i<12;i++) {
    const a=i*Math.PI/6;ctx.beginPath();ctx.moveTo(195+Math.cos(a)*125,260+Math.sin(a)*125);ctx.lineTo(195+Math.cos(a)*270,260+Math.sin(a)*270);ctx.stroke();
  }
  ctx.textAlign='center';ctx.fillStyle='#f8e4bd';ctx.font='900 13px sans-serif';ctx.fillText(bossName(battle)+' · '+DIFFICULTIES[battle.difficulty].name+' · '+sceneName(battle),195,75);
  ctx.font='900 40px sans-serif';ctx.strokeStyle='#1b1024';ctx.lineWidth=6;
  const title=won?'戰 鬥 勝 利':'挑 戰 失 敗';ctx.strokeText(title,195,124);ctx.fillStyle=accent;ctx.fillText(title,195,124);
  const portrait=portraits[won?'idle':'forceful'];
  if((cityPortrait instanceof HTMLCanvasElement?cityPortrait.width:cityPortrait?.naturalWidth)||(portrait.complete&&portrait.naturalWidth)) {
    ctx.save();ctx.beginPath();ctx.roundRect(28,150,334,280,18);ctx.clip();
    ctx.globalAlpha=won?.82:1;
    // Approved bust fallback; no new defeat/smirk facial artwork is claimed.
    const city=cityPortrait instanceof HTMLCanvasElement?cityPortrait:cityPortrait?keyedSprite(cityPortrait):null;
    if(city)ctx.drawImage(city,18,146,354,city.height/city.width*354);else ctx.drawImage(portrait,18,146,354,317);
    const fade=ctx.createLinearGradient(0,340,0,432);fade.addColorStop(0,'transparent');fade.addColorStop(1,won?'#211620':'#1a102b');ctx.fillStyle=fade;ctx.fillRect(28,340,334,92);ctx.restore();
  }
  metalFrame(ctx,48,380,294,45,won?'#f4b442':'#be70e5',10);
  ctx.fillStyle=accent;ctx.font='900 21px sans-serif';ctx.fillText(battle.stage==='han'?(won?'議場落幕 · 兩階段通關':`${bossName(battle)} · ${battle.phase===1?'造勢':'議事'}守關`):battle.stage==='miao'?(won?'課堂落幕 · 兩階段通關':`${bossName(battle)} · ${battle.phase===1?'質詢':'直播'}守關`):battle.stage==='cai'?(won?'指揮廳落幕 · 本局通關':`${bossName(battle)} · 守住指揮廳`):battle.stage==='shen'?(won?'洋流平息 · 兩階段通關':`${bossName(battle)} · ${battle.phase===1?'立院':'群眾'}守關`):battle.stage==='chiang'?(won?'王冠落幕 · 兩階段通關':`${bossName(battle)} · ${battle.phase===1?'西裝':'皇冠'}守關`):won?'議場攻防 · 本局通關':`${bossName(battle)} · 守住議場`,195,409);
  ctx.font='900 15px sans-serif';ctx.fillStyle='#fff3de';
  ctx.fillText(battle.stage==='han'?(won?'「這一碗，你吃完了。」':'「下一場，再來。」'):battle.stage==='miao'?(won?'「這一題，你答得更好。」':'「下一頁，再來。」'):battle.stage==='cai'?(won?`「${CAI_DIALOGUE.hike}」`:'「隊伍還在，下一局再來。」'):battle.stage==='wen'?(won?`「${WEN_DIALOGUE.fulfilled}」`:'「承諾還在，下一局再來。」'):battle.stage==='shen'?(won?'「這一題，你答得更好。」':'「問 A 答 A+，下一題再來！」'):battle.stage==='xu'?(won?'「這一波，你拆掉了。」':`「${XU_DIALOGUE.idle}」`):won?'「這回合，你的攻勢贏了。」':'「發言還沒結束，再來一局？」',195,458);
  ctx.font='12px sans-serif';ctx.fillStyle='#d8c5df';ctx.fillText(won?'攻防告一段落，下一次再分高下。':'整理節奏、消除障礙，下一局扳回來。',195,482);
  const summary=summarizeBattle(events);
  metalFrame(ctx,22,500,346,182,won?'#c79545':'#8f4fac',12);
  const number=(value:number)=>value.toLocaleString('en-US');
  ctx.textAlign='left';ctx.fillStyle='#e8d6e9';ctx.font='bold 12px sans-serif';
  ctx.fillText(`回合 ${battle.turn} · 最高 ${stats.bestCombo} Combo · 造成傷害 ${number(battle.damageDealt)}`,35,521);
  ctx.fillStyle='#ffb7bd';ctx.font='900 16px sans-serif';ctx.fillText(`實際受傷 ${number(summary.damageTaken)}`,35,546);
  ctx.textAlign='right';ctx.font='11px sans-serif';ctx.fillStyle='#dfc4dd';ctx.fillText('主要來源 · 佔全部受傷',354,546);
  summary.sources.slice(0,3).forEach((row,i)=>{
    const y=568+i*24;
    ctx.fillStyle='#5c3048';ctx.fillRect(35,y+4,319,3);ctx.fillStyle=i===0?'#ffad79':'#ba89e4';ctx.fillRect(35,y+4,319*row.amount/summary.damageTaken,3);
    ctx.textAlign='left';ctx.font='bold 12px sans-serif';ctx.fillStyle='#fff1db';ctx.fillText(`${CATEGORY_NAMES[row.category]} · ${row.source}`,35,y,205);
    ctx.textAlign='right';ctx.fillStyle=accent;ctx.fillText(`${number(row.amount)} · ${row.percent}%`,354,y);
  });
  if(!summary.sources.length){ctx.textAlign='left';ctx.fillStyle='#e8d6e9';ctx.font='13px sans-serif';ctx.fillText('本場無受傷紀錄',35,578);}
  ctx.textAlign='left';ctx.font='11px sans-serif';ctx.fillStyle='#9fe6bc';
  ctx.fillText(`回復珠 ${number(summary.heartHealing)} · 技能回血 ${number(summary.skillHealing)}`,35,650);
  ctx.fillStyle='#d8c4dc';ctx.fillText(`轉場 ${number(summary.phaseHealing)} · 敵方回血 ${number(summary.enemyHealing)}`,35,671);
  ctx.textAlign='center';ctx.font='11px sans-serif';ctx.fillStyle='#a995b3';ctx.fillText('同一局保留盤面種子 · 換盤可試不同開局',195,832);
  ctx.restore();
}
