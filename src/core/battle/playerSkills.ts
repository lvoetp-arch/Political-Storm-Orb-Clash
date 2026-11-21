import {cloneBoard,type Board} from '../board';
import type {Rng} from '../rng';
import {ABILITY_TUNING,PLAYER_ABILITIES} from '../../content/playerAbilities';
import type {PlayerId} from '../../content/playerRoster';
import {skillRemaining} from '../team/abilities';
import {TUNING,type Battle} from './round';
import type {PendingEvent} from './events';
export function skillUnavailable(battle:Battle,board:Board,id:PlayerId):string{
 if(battle.outcome!=='playing'||battle.transitionPending)return '本場已結束或正在轉場';
 if(!battle.party?.members.includes(id))return '隊員未出戰';
 const remaining=skillRemaining(battle.party,id,battle.turn);if(remaining)return `冷卻 ${remaining} 回合`;
 const ability=PLAYER_ABILITIES[id];
 if(ability.effect==='convert'&&!board.cells.flat().some(kind=>kind&&kind!=='HEART'&&kind!=='OBSTACLE'&&kind!==ability.target))return '沒有可轉換的攻擊珠';
 if(id==='participation'&&battle.playerHp>=TUNING.playerHp)return '目前已滿血';
 if(id==='procedure'&&battle.party.ward)return '減傷仍在生效';
 if(id==='oversight'&&!battle.shortMoveTurns&&!battle.englishTurns&&!board.cells.flat().includes('OBSTACLE'))return '目前沒有可清除的異常';
 if(id==='pages'&&!(battle.sealTurns&&battle.seals?.length)&&!board.cells.flat().includes('OBSTACLE'))return '目前沒有可翻掉的標籤或干擾珠';
 if(id==='cores'&&!board.cells.flat().includes('OBSTACLE')&&(battle.recoverTurns??0)>0)return '沒有干擾珠，治療加強仍在';
 if(id==='mind'&&battle.playerHp>=TUNING.playerHp&&!(battle.sealTurns&&battle.seals?.length)&&(battle.trimTurns??0)===0&&(battle.shortMoveTurns??0)===0)return '目前已滿血，也沒有可撕掉的限制';
 return '';
}
export function castPlayerSkill(previous:Battle,board:Board,id:PlayerId,rng:Rng):{battle:Battle;board:Board;event:PendingEvent|null;reason:string}{
 const reason=skillUnavailable(previous,board,id);if(reason)return {battle:previous,board,event:null,reason};
 const ability=PLAYER_ABILITIES[id];
 let battle:Battle={...previous,party:{...previous.party!,members:[...previous.party!.members],readyAt:{...previous.party!.readyAt,[id]:previous.turn+ability.cooldown}}};
 const next=cloneBoard(board);let detail='',amount=0;
 if(ability.effect==='convert'){
  const cells:{row:number;col:number}[]=[];board.cells.forEach((row,r)=>row.forEach((kind,c)=>{if(kind&&kind!=='HEART'&&kind!=='OBSTACLE'&&kind!==ability.target)cells.push({row:r,col:c});}));
  let count=0;while(cells.length&&count<ABILITY_TUNING.convertCount){const cell=cells.splice(rng.int(cells.length),1)[0]!;next.cells[cell.row]![cell.col]=ability.target;count++;}
  detail=`轉換 ${count} 顆・回復／障礙不變・首次交換放手後才結算`;
 }else if(id==='pages'){
  let removed=0;next.cells=next.cells.map(row=>row.map(kind=>kind==='OBSTACLE'&&removed++<ABILITY_TUNING.convertCount?'WOOD':kind));
  battle={...battle,seals:[],sealTurns:0};detail=`撕掉鎖定標籤・${Math.min(removed,ABILITY_TUNING.convertCount)} 顆干擾珠改為木珠`;
 }else if(id==='cores'){
  let count=0;next.cells=next.cells.map(row=>row.map(kind=>kind==='OBSTACLE'?(count++, 'LIGHT'):kind));
  battle={...battle,recoverTurns:2};detail=`${count} 顆干擾珠改為光珠・接下來 2 回合心珠治療 ×1.5`;
 }else if(id==='mind'){
  amount=Math.min(TUNING.playerHp-previous.playerHp,Math.floor(TUNING.playerHp*ABILITY_TUNING.healRatio));
  battle={...battle,playerHp:previous.playerHp+amount,seals:[],sealTurns:0,trimTurns:0,shortMoveTurns:0,openMoveTurns:1};
  detail=`回復 ${amount}・撕掉鎖定・下一次轉珠 5 秒`;
 }else if(id==='soccer'){
  amount=Math.min(TUNING.playerHp-previous.playerHp,Math.floor(TUNING.playerHp*ABILITY_TUNING.healRatio));
  battle={...battle,playerHp:previous.playerHp+amount};
  const cells:{row:number;col:number}[]=[];board.cells.forEach((row,r)=>row.forEach((kind,c)=>{if(kind&&kind!=='HEART'&&kind!=='OBSTACLE'&&kind!=='WOOD')cells.push({row:r,col:c});}));
  let count=0;while(cells.length&&count<8){const cell=cells.splice(rng.int(cells.length),1)[0]!;next.cells[cell.row]![cell.col]=count%2?'HEART':'WOOD';count++;}
  detail=`回復 ${amount}・落下 ${count} 顆木珠／心珠・放手後才結算`;
 }else if(id==='participation'){
  amount=Math.min(TUNING.playerHp-previous.playerHp,Math.floor(TUNING.playerHp*ABILITY_TUNING.healRatio));battle={...battle,playerHp:previous.playerHp+amount};detail='實際回復已扣除溢補';
 }else if(id==='procedure'){
  battle.party!.ward=true;detail='減傷 30%・持續至下次敵方行動結束，含受擊反擊';
 }else{
  let removed=0;next.cells=next.cells.map(row=>row.map(kind=>kind==='OBSTACLE'&&removed++<ABILITY_TUNING.cleanseCount?'DARK':kind));
  const count=Math.min(removed,ABILITY_TUNING.cleanseCount);battle={...battle,shortMoveTurns:0,englishTurns:0};detail=[...(previous.shortMoveTurns?['清除縮時']:[]),...(previous.englishTurns?['清除英文遮蔽']:[]),...(count?[`移除 ${count} 顆障礙（轉監督珠）`]:[])].join('・');
 }
 return {battle,board:next,event:{turn:previous.turn+1,phase:previous.phase,target:'player',effect:id==='participation'||id==='soccer'||id==='mind'?'heal':'status',category:'player-skill',source:ability.name,amount,detail},reason:''};
}
