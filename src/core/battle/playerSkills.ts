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
 return '';
}
export function castPlayerSkill(previous:Battle,board:Board,id:PlayerId,rng:Rng):{battle:Battle;board:Board;event:PendingEvent|null;reason:string;cells:{row:number;col:number}[]}{
 const reason=skillUnavailable(previous,board,id);if(reason)return {battle:previous,board,event:null,reason,cells:[]};
 const ability=PLAYER_ABILITIES[id];
 let battle:Battle={...previous,party:{...previous.party!,members:[...previous.party!.members],readyAt:{...previous.party!.readyAt,[id]:previous.turn+ability.cooldown}}};
 const next=cloneBoard(board);let detail='',amount=0;const touched:{row:number;col:number}[]=[];
 if(ability.effect==='convert'){
  const cells:{row:number;col:number}[]=[];board.cells.forEach((row,r)=>row.forEach((kind,c)=>{if(kind&&kind!=='HEART'&&kind!=='OBSTACLE'&&kind!==ability.target)cells.push({row:r,col:c});}));
  let count=0;while(cells.length&&count<ABILITY_TUNING.convertCount){const cell=cells.splice(rng.int(cells.length),1)[0]!;next.cells[cell.row]![cell.col]=ability.target;touched.push(cell);count++;}
  detail=id==='knowledge'?`轉換 ${count} 顆攻擊珠為水珠・回復／障礙不變・首次交換放手後才結算`:`轉換 ${count} 顆・回復／障礙不變・首次交換放手後才結算`;
 }else if(id==='participation'){
  amount=Math.min(TUNING.playerHp-previous.playerHp,Math.floor(TUNING.playerHp*ABILITY_TUNING.healRatio));battle={...battle,playerHp:previous.playerHp+amount};detail='立即回復隊伍血量上限的 20%・已扣除溢補';
 }else if(id==='procedure'){
  battle.party!.ward=true;detail='減傷 30%・持續至下次敵方行動結束，含受擊反擊';
 }else{
  let removed=0;next.cells=next.cells.map((row,r)=>row.map((kind,c)=>{if(kind==='OBSTACLE'&&removed++<ABILITY_TUNING.cleanseCount){touched.push({row:r,col:c});return 'DARK';}return kind;}));
  const count=Math.min(removed,ABILITY_TUNING.cleanseCount);battle={...battle,shortMoveTurns:0,englishTurns:0,memeTurns:0};detail=[...(previous.shortMoveTurns||previous.memeTurns?['清除縮時']:[]),...(previous.englishTurns?['清除英文遮蔽']:[]),...(count?[`移除 ${count} 顆障礙（轉監督珠）`]:[])].join('・');
 }
 return {battle,board:next,event:{turn:previous.turn+1,phase:previous.phase,target:'player',effect:id==='participation'?'heal':'status',category:'player-skill',source:ability.name,amount,detail},reason:'',cells:touched};
}
