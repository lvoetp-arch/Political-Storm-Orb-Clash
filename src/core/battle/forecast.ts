import {DIFFICULTIES} from './difficulty';
import { actionName, counterDamageValue, enemyDamageValue, forecastAction, vowComboTarget, lureHeartCount, moveDuration, type Battle, type EnemyAction } from './round';

export type CombatMoment = { phase:'player'|'counter'|'windup'|'impact'; action:EnemyAction; damage:number; healing:number; counterDamage:number };
export type EnemyForecast = { action:EnemyAction; name:string; timing:string; details:[string,string]; warnings:string[]; damage:number; danger:boolean };
const n=(value:number)=>value.toLocaleString('en-US');
/** UI-only forecast. Never advances a turn, consumes a shield, rolls RNG or mutates the battle. */
export function enemyForecast(battle:Battle,moment:CombatMoment|null=null):EnemyForecast {
  if(moment&&(moment.phase==='counter'||(moment.phase==='player'&&moment.counterDamage>0)))return {action:'counter',name:'問 A 答 A+・反擊',timing:moment.phase==='counter'?'受擊後反擊結算':'我方攻擊後・敵方存活才反擊',details:[`我方受傷 ${n(moment.counterDamage)}`,'反擊結束後，存活才繼續敵方行動'],warnings:[],damage:moment.counterDamage,danger:true};
  if(battle.transitionPending)return {action:'none',name: battle.stage==='shen'?'立院篇 → 群眾篇':'西裝篇 → 皇冠篇',timing:'階段轉換・本次不出招',details:['保留盤面與目前 HP',battle.stage==='shen'?'玩家血量不回復・清除護盾、反擊待命與英文遮蔽':battle.stage==='chiang'?'回復最多 15% HP，清除負面狀態':'清除狀態，第二階段擊倒才通關'],warnings:[],damage:0,danger:false};
  const acting=moment?.phase==='windup'||moment?.phase==='impact';
  if(battle.outcome!=='playing'&&!acting)return {action:'none',name:battle.outcome==='won'?'戰鬥勝利':'挑戰結束',timing:'本場已結束',details:['可查看本場戰況紀錄','重試或返回選擇對手'],warnings:[],damage:0,danger:false};
  const action=moment?.action??forecastAction(battle);
  const damage=moment?.phase==='impact'?moment.damage:enemyDamageValue(battle,action);
  let details:[string,string];
  switch(action){
    case 'normal':details=[`普攻傷害 ${n(damage)}`,battle.boosted?'本次普攻已含強化 +50%':'敵方存活才會發動'];break;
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
    case 'counter':details=['啟動減傷 50%・本次不扣血',battle.stage==='shen'&&battle.phase===2?`受擊反擊 ${n(counterDamageValue(battle))}・未擊倒則保留待命`:`受擊反擊 ${n(counterDamageValue(battle))}・未攻擊則待命保留`];break;
    case 'english':details=['固定 8 格被 A／B／C／D 蓋住，持續 1 次轉珠','格子上仍保留屬性文字，可照常移動'];break;
    case 'ocean':details=[`傷害 ${n(damage)}・全盤 30 珠洗牌`,'原有各色數量不變，不自動消除'];break;
    case 'meme':details=['本次不扣血・全場短暫停格','下一回合轉珠時間減少 1.5 秒'];break;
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
    case 'none':details=['本次沒有敵方行動',''];break;
  }
  if(moment?.phase==='impact') {
    if(damage>0)details=[`本次實際扣血 ${n(moment.damage)}`,details[1]];
    if(action==='heal')details=[`敵方實際回復 ${n(moment.healing)}`,'並獲得減傷 50%'];
    if(action==='cat')details=[`敵方實際回復 ${n(moment.healing)}`,'虛構貓奴應援，不加永久護盾'];
  }
  const warnings:string[]=[];
  if(battle.party?.ward)warnings.push('我方減傷 30%・下次敵行動結束前');
  if(battle.counterReady)warnings.push(`受擊反擊 ${n(counterDamageValue(battle))}`);
  if(battle.shortMoveTurns>0||(battle.memeTurns??0)>0)warnings.push(`本次轉珠 ${moveDuration(battle)/1000} 秒`);
  if(battle.englishTurns>0)warnings.push('8 格英文遮蔽');
  if(battle.vowTarget)warnings.push(`承諾：本次 ${battle.vowTarget} Combo 撤盾`);
  if(battle.vowResult==='met')warnings.push('達標・履約撤盾');
  if(battle.shield)warnings.push('敵方減傷 50%');
  return {action,name:actionName(battle,action),timing:moment?.phase==='windup'?'準備發動・命中時生效':moment?.phase==='impact'?'已生效・顯示本次實際結果':moment?.phase==='player'?'我方結算後・敵方存活才發動':'本次消除後・敵方存活才發動',details,warnings,damage,danger:action==='captain'||action==='captain-hit'||action==='stand'||action==='stand-hit'||action==='alarm'||action==='ocean'||action==='ultimate'};
}
