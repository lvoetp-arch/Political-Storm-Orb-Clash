import {normalizeTeam,playerMember,type PlayerId} from '../../content/playerRoster';
import {ABILITY_TUNING} from '../../content/playerAbilities';
import type {OrbKind} from '../board';
export type PartyState={members:PlayerId[];readyAt:Partial<Record<PlayerId,number>>;ward:boolean};
export function createParty(members:readonly string[]):PartyState{return {members:normalizeTeam(members),readyAt:{},ward:false};}
export function specialtyMultiplier(party:PartyState|undefined,kind:OrbKind):number{
 return kind!=='HEART'&&kind!=='OBSTACLE'&&party?.members.some(id=>playerMember(id).kind===kind)?1+ABILITY_TUNING.specialtyBonus:1;
}
export function skillRemaining(party:PartyState|undefined,id:PlayerId,turn:number):number{return Math.max(0,(party?.readyAt[id]??0)-turn);}
export function wardMultiplier(party:PartyState|undefined):number{return party?.ward?1-ABILITY_TUNING.wardReduction:1;}
