import { actionName, type Battle, type EnemyAction, type Round } from './round';
import type { ResolveWave } from '../board';

export type EventCategory='attack'|'normal'|'skill'|'counter'|'heart'|'phase-heal'|'status'|'player-skill';
export type BattleEvent={id:number;turn:number;phase:1|2;target:'player'|'enemy';effect:'damage'|'heal'|'status';category:EventCategory;source:string;amount:number;detail:string};
export type PendingEvent=Omit<BattleEvent,'id'>;
export const CATEGORY_NAMES:Record<EventCategory,string>={attack:'我方攻擊',normal:'普攻',skill:'技能',counter:'反擊',heart:'心珠回血','phase-heal':'轉場回血',status:'狀態','player-skill':'我方技能'};
const frame=(battle:Battle)=>({turn:battle.turn,phase:battle.phase});
export function playerEvents(round:Round,waves:ResolveWave[],before?:Battle):PendingEvent[]{
  const events:PendingEvent[]=[];
  if(round.battle.vowResult==='met')events.push({...frame(round.battle),target:'enemy',effect:'status',category:'status',source:'願賭服輸・履約撤盾',amount:0,detail:'達成承諾 Combo，本次先撤盾再結算攻擊'});
  if(round.damage>0)events.push({...frame(round.battle),target:'enemy',effect:'damage',category:'attack',source:'我方消珠攻擊',amount:round.damage,detail:`${waves.reduce((sum,w)=>sum+w.groups.filter(g=>g.kind!=='OBSTACLE').length,0)} Combo・${before?.shield&&round.battle.vowResult!=='met'?'敵方減傷 50%・':''}實際傷害已扣除溢傷`});
  if(waves.some(w=>w.groups.some(g=>g.kind==='HEART')))events.push({...frame(round.battle),target:'player',effect:'heal',category:'heart',source:'心珠消除',amount:round.healing,detail:round.healing?'已扣除溢出的治療量':'已滿血，實際回復 0'});
  return events;
}
export function counterEvent(round:Round):PendingEvent|null {
  return round.counterDamage>0?{...frame(round.battle),target:'player',effect:'damage',category:'counter',source:round.battle.stage==='han'?(round.battle.phase===2?'突襲反擊':'膝蓋反擊'):round.battle.stage==='miao'?'退件反擊':'問 A 答 A+',amount:round.counterDamage,detail:'敵方存活且本次受傷後觸發'}:null;
}
export function enemyEvents(before:Battle,after:Battle,action:EnemyAction,damage:number):PendingEvent[]{
  if(before.outcome!=='playing'||before.transitionPending||action==='none'||((action==='alarm'||action==='stand-hit'||action==='captain-hit')&&!before.charging))return [];
  const source=actionName(before,action);
  if(damage>0){
    const events:PendingEvent[]=[{...frame(after),target:'player',effect:'damage',category:action==='normal'?'normal':'skill',source,amount:damage,detail:after.outcome!=='playing'?'實際扣血・本場結束':action==='convert'?'附帶五色循環換色':action==='shock'?'附帶障礙珠':action==='ultimate'?'下次轉珠縮為 3 秒':action==='ocean'?'原有 30 珠洗牌':action==='google'?'並將盤面排序，不自動消除':before.stage==='miao'&&before.phase===1&&action==='normal'?'真實傷害，不受減傷':'本次實際扣血'}];
    if(before.stage==='miao'&&before.phase===2&&action==='normal')events.push({...frame(after),target:'enemy',effect:'heal',category:'skill',source,amount:Math.max(0,after.bossHp-before.bossHp),detail:after.bossHp===before.bossHp?'已滿血，實際回復 0':'回復不超過最大 HP'});
    if(before.stage==='han'&&before.phase===1&&action==='normal')events.push({...frame(after),target:'enemy',effect:'heal',category:'skill',source,amount:Math.max(0,after.bossHp-before.bossHp),detail:after.bossHp===before.bossHp?'已滿血，實際回復 0':'回復不超過最大 HP'});
    return events;
  }
  if(action==='heal'||action==='cat'||action==='fortune')return [{...frame(after),target:'enemy',effect:'heal',category:'skill',source,amount:Math.max(0,after.bossHp-before.bossHp),detail:action==='fortune'?(after.bossHp===before.bossHp?'已滿血，實際回復 0':'元寶還在時，每回合再回復'):action==='cat'?(after.bossHp===before.bossHp?'已滿血，實際回復 0':'回復不超過最大 HP・虛構貓奴應援'):after.bossHp===before.bossHp?'已滿血，實際回復 0・減傷 50%':'回復不超過最大 HP・減傷 50%'}];
  const detail=action==='vow'?`下次 ${after.vowTarget} Combo 撤盾；未達標僅本回合減傷 50%`:action==='gift'?'送入可鄰消拆除的禮物障礙（虛構道具）':action==='suitcase'?'收走最多 6 顆攻擊珠並替換；不自動消除':action==='ice'?'部分攻擊珠改為心珠；不自動消除':action==='stand'?'最後防線蓄勢，下次敵行動必定強攻':action==='captain'?'隊長蓄勢，下次敵行動必定強攻':action==='hike'?'減傷 50%・下一次普攻強化 50%':action==='counter'?'減傷 50%・受擊反擊待命（啟動不扣血）':action==='english'?'8 格圖案遮蔽，持續 1 次有效轉珠':action==='charge'?'蓄力中，下次敵方行動爆發':action==='defense'?'減傷 50%・下一次普攻強化 50%':action==='stamp'?'撕掉減傷，受擊才反擊':action==='audit'?'6 顆標價鎖定 1 回合':action==='formula'?'8 顆改為上一回合主色，不自動消除':action==='leopard'?'重排 8 顆，下回合少 1 秒':action==='applause'?'6 顆改為心珠並鎖定 1 回合':'本次沒有 HP 變化';
  return [{...frame(after),target:'enemy',effect:'status',category:'status',source,amount:0,detail}];
}
export function phaseHealingEvent(before:Battle,after:Battle):PendingEvent|null {
  if(before.stage!=='chiang'||!before.transitionPending||after.phase===before.phase)return null;
  const amount=after.playerHp-before.playerHp;
  return amount>0?{...frame(after),target:'player',effect:'heal',category:'phase-heal',source:'西裝 → 皇冠轉場',amount,detail:'回復最多上限 HP 的 15%，不溢補'}:null;
}
export function eventAmount(event:BattleEvent|PendingEvent):string {return event.effect==='status'?'':`${event.effect==='heal'?'+':'−'}${event.amount.toLocaleString('en-US')}`;}
export function eventSummary(event:BattleEvent|PendingEvent):string {
  return `${event.target==='player'?'我方':'敵方'} ${CATEGORY_NAMES[event.category]} ${eventAmount(event)}｜${event.source}`;
}

export function latestHealthEvent(events:readonly BattleEvent[],target?:BattleEvent['target']):BattleEvent|undefined {
  for(let i=events.length-1;i>=0;i--){const event=events[i]!;if(event.effect!=='status'&&(!target||event.target===target))return event;}
  return undefined;
}
