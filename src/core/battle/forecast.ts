import {DIFFICULTIES} from './difficulty';
import { actionName, counterDamageValue, enemyDamageValue, forecastAction, vowComboTarget, lureHeartCount, moveDuration, MIAO_TUNING, HAN_TUNING, type Battle, type EnemyAction } from './round';

export type CombatMoment = { phase:'player'|'counter'|'windup'|'impact'; action:EnemyAction; damage:number; healing:number; counterDamage:number };
export type EnemyForecast = { action:EnemyAction; name:string; timing:string; details:[string,string]; warnings:string[]; damage:number; danger:boolean };
const n=(value:number)=>value.toLocaleString('en-US');
/** UI-only forecast. Never advances a turn, consumes a shield, rolls RNG or mutates the battle. */
export function enemyForecast(battle:Battle,moment:CombatMoment|null=null):EnemyForecast {
  if(moment&&(moment.phase==='counter'||(moment.phase==='player'&&moment.counterDamage>0)))return {action:'counter',name:battle.stage==='han'?(battle.phase===2?'突襲反擊':'膝蓋反擊'):battle.stage==='miao'?'退件反擊':'問 A 答 A+・反擊',timing:moment.phase==='counter'?'受擊後反擊結算':'我方攻擊後・敵方存活才反擊',details:[`我方受傷 ${n(moment.counterDamage)}`,'反擊結束後，存活才繼續敵方行動'],warnings:[],damage:moment.counterDamage,danger:true};
  if(battle.transitionPending)return {action:'none',name:battle.stage==='han'?'造勢收場 → 議事殿堂':battle.stage==='miao'?'質詢下班 → 直播主場':battle.stage==='shen'?'立院篇 → 群眾篇':'西裝篇 → 皇冠篇',timing:'階段轉換・本次不出招',details:['保留盤面與目前 HP',battle.stage==='chiang'?'回復最多 15% HP，清除負面狀態':battle.stage==='miao'?'清除標價與縮時，第二階段擊倒才通關':battle.stage==='han'?'清除封印與縮時，第二階段擊倒才通關':'清除狀態，第二階段擊倒才通關'],warnings:[],damage:0,danger:false};
  const acting=moment?.phase==='windup'||moment?.phase==='impact';
  if(battle.outcome!=='playing'&&!acting)return {action:'none',name:battle.outcome==='won'?'戰鬥勝利':'挑戰結束',timing:'本場已結束',details:['可查看本場戰況紀錄','重試或返回選擇對手'],warnings:[],damage:0,danger:false};
  const action=moment?.action??forecastAction(battle);
  const damage=moment?.phase==='impact'?moment.damage:enemyDamageValue(battle,action);
  let details:[string,string];
  switch(action){
    case 'normal':details=battle.stage==='han'&&battle.phase===1?[`傷害 ${n(damage)}`,`並回復 ${n(HAN_TUNING.bottleHeal)}，不超過上限`]:battle.stage==='han'?[`傷害 ${n(damage)}`,'撕掉我方減傷，下一次普攻 +50%']:battle.stage==='miao'&&battle.phase===1?[`真實傷害 ${n(damage)}`,'不受我方減傷，敵方存活才發動']:battle.stage==='miao'?[`精神傷害 ${n(damage)}`,`並回復 ${n(MIAO_TUNING.lectureHeal)}，不超過上限`]:[`普攻傷害 ${n(damage)}`,battle.boosted?'本次普攻已含強化 +50%':'敵方存活才會發動'];break;
    case 'defense':details=['敵方減傷 50%','並強化下一次普攻傷害 +50%'];break;
    case 'shock':details=[`傷害 ${n(damage)}・加入最多 ${DIFFICULTIES[battle.difficulty].obstacles} 顆障礙`,'鄰格消除可清除障礙'];break;
    case 'ultimate':details=[`傷害 ${n(damage)}`,`命中後，下次轉珠縮為 ${DIFFICULTIES[battle.difficulty].shortenedMoveMs/1000} 秒`];break;
    case 'heal':{
      const percent=(DIFFICULTIES[battle.difficulty].enemyHeal??(battle.phase===1?.08:.1))*100;
      details=[`敵方回復上限 ${n(Math.floor(battle.bossMaxHp*percent/100))}（${percent}%）`,'並獲得減傷 50%'];break;
    }
    case 'convert':details=[`傷害 ${n(damage)}・五色珠循環換色`,'位置、粉珠及障礙不變'];break;
    case 'charge':details=['本次蓄力，不造成傷害',`下次敵方行動傷害 ${n(enemyDamageValue({...battle,charging:true},'alarm'))}`];break;
    case 'alarm':details=[`傷害 ${n(damage)}`,'蓄力完畢，本次消除後爆發'];break;
    case 'counter':details=['啟動減傷 50%・本次不扣血',`之後受擊反擊 ${n(counterDamageValue(battle))}，存活才觸發`];break;
    case 'english':details=['遮蔽 8 格圖案，持續 1 次轉珠','保留屬性文字，可照常移動'];break;
    case 'ocean':details=[`傷害 ${n(damage)}・全盤 30 珠洗牌`,'原有各色數量不變，不自動消除'];break;
    case 'vow':details=[`承諾挑戰：下次達 ${vowComboTarget(battle)} Combo`, '達標親手撤盾；未達標，本次傷害減半'];break;
    case 'gift':details=[`加入最多 ${DIFFICULTIES[battle.difficulty].obstacles} 顆禮物障礙`,'鄰格消除可拆除・虛構遊戲道具'];break;
    case 'suitcase':details=['收走最多 6 顆攻擊珠，再倒出替換珠','保留回復／障礙，不自動消除'];break;
    case 'stand':details=['架起最後防線，本次不扣血',`下次敵方行動強攻 ${n(enemyDamageValue({...battle,charging:true},'stand-hit'))}`];break;
    case 'stand-hit':details=[`最後防線強攻 ${n(damage)}`,'預告後才發動，擊倒對手可中止'];break;
    case 'hike':details=['敵方減傷 50%','並強化下一次普攻傷害 +50%'];break;
    case 'cat':{
      const percent=(DIFFICULTIES[battle.difficulty].enemyHeal??.08)*100;
      details=[`敵方回復上限 ${n(Math.floor(battle.bossMaxHp*percent/100))}（${percent}%）`,'虛構貓奴應援，不加永久護盾'];break;
    }
    case 'ice':details=[`最多 ${lureHeartCount(battle)} 顆攻擊珠改為心珠`,'保留障礙與原有心珠，不自動消除'];break;
    case 'captain':details=['集結風場，本次不扣血',`下次敵方行動強攻 ${n(enemyDamageValue({...battle,charging:true},'captain-hit'))}`];break;
    case 'captain-hit':details=[`隊長強攻 ${n(damage)}`,'預告後才發動，擊倒對手可中止'];break;
    case 'stamp':details=['撕掉我方減傷，本次不扣血',`若這回合打中對手，反擊 ${n(counterDamageValue(battle))}`];break;
    case 'audit':details=['6 顆符石貼上標價牌，鎖 1 回合','鎖定格不能拖曳，下回合解除'];break;
    case 'formula':details=['把 8 顆攻擊珠改成上一回合的主色','心珠與障礙不變，不自動消除'];break;
    case 'leopard':details=['重排 8 顆符石，不自動消除','下一回合轉珠少 1 秒'];break;
    case 'applause':details=['6 顆攻擊珠變成心珠並鎖定 1 回合','心珠不造成攻擊'];break;
    case 'google':details=[`必殺傷害 ${n(damage)}`,'30 顆符石按木水光暗心排序，不自動消除'];break;
    case 'moon':details=['清掉干擾珠，再把 8 顆改成光珠','下一回合轉珠少 1 秒'];break;
    case 'knee':details=['本次不扣血，進入反擊狀態',`若這回合打中對手，反擊 ${n(counterDamageValue(battle))}`];break;
    case 'fortune':details=[`先回復 ${n(HAN_TUNING.fortuneHeal)}，再落下 8 顆元寶`,`元寶還在時，每回合再回復 ${n(HAN_TUNING.fortuneHeal)}`];break;
    case 'ambush':details=[`傷害 ${n(damage)}`,'進入反擊狀態，這回合打中才反擊'];break;
    case 'ink':details=['6 顆符石貼上墨封，鎖 1 回合','其餘珠仍可交換，下回合解除'];break;
    case 'bull':details=[`傷害 ${n(damage)}・全盤 30 珠洗牌`,'原有各色數量不變，不自動消除'];break;
    case 'none':details=['本次沒有敵方行動',''];break;
  }
  if(moment?.phase==='impact') {
    if(damage>0)details=[`本次實際扣血 ${n(moment.damage)}`,details[1]];
    if(action==='heal')details=[`敵方實際回復 ${n(moment.healing)}`,'並獲得減傷 50%'];
    if(action==='cat')details=[`敵方實際回復 ${n(moment.healing)}`,'虛構貓奴應援，不加永久護盾'];
    if(battle.stage==='miao'&&action==='normal'&&battle.phase===2)details=[`本次實際扣血 ${n(moment.damage)}`,`敵方實際回復 ${n(moment.healing)}`];
    if(battle.stage==='han'&&action==='normal'&&battle.phase===1)details=[`本次實際扣血 ${n(moment.damage)}`,`敵方實際回復 ${n(moment.healing)}`];
  }
  const warnings:string[]=[];
  if(battle.party?.ward)warnings.push('我方減傷 30%・下次敵行動結束前');
  if(battle.counterReady)warnings.push(`受擊反擊 ${n(counterDamageValue(battle))}`);
  if(battle.shortMoveTurns>0)warnings.push(`本次轉珠 ${moveDuration(battle)/1000} 秒`);
  if(battle.englishTurns>0)warnings.push('8 格英文遮蔽');
  if(battle.vowTarget)warnings.push(`承諾：本次 ${battle.vowTarget} Combo 撤盾`);
  if(battle.vowResult==='met')warnings.push('達標・履約撤盾');
  if(battle.shield)warnings.push('敵方減傷 50%');
  if((battle.sealTurns??0)>0)warnings.push(battle.stage==='han'?'墨封 6 顆・其餘仍可轉':'標價鎖定・1 回合');
  if((battle.trimTurns??0)>0)warnings.push('轉珠少 1 秒');
  return {action,name:actionName(battle,action),timing:moment?.phase==='windup'?'準備發動・命中時生效':moment?.phase==='impact'?'已生效・顯示本次實際結果':moment?.phase==='player'?'我方結算後・敵方存活才發動':'本次消除後・敵方存活才發動',details,warnings,damage,danger:action==='captain'||action==='captain-hit'||action==='stand'||action==='stand-hit'||action==='alarm'||action==='ocean'||action==='ultimate'||action==='google'||action==='bull'};
}
