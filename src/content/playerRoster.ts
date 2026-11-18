import type { CivicKind } from '../orbs/civicDesign';
import { validTeam } from '../core/team/selection';
/** Existing preview portraits. Role labels identify members; specialties and active skills use playerAbilities.ts. */
export const PLAYER_ROSTER=[
 {id:'voice',name:'發聲隊員',kind:'FIRE',cropX:38,color:'#c24725'},
 {id:'knowledge',name:'查證隊員',kind:'WATER',cropX:214,color:'#167aab'},
 {id:'participation',name:'參與隊員',kind:'WOOD',cropX:392,color:'#16845d'},
 {id:'procedure',name:'問責隊員',kind:'LIGHT',cropX:572,color:'#a47716'},
 {id:'oversight',name:'監督隊員',kind:'DARK',cropX:754,color:'#8954b0'},
] as const satisfies readonly {id:string;name:string;kind:CivicKind;cropX:number;color:string}[];
export type PlayerId=typeof PLAYER_ROSTER[number]['id'];
export const PLAYER_IDS:readonly string[]=PLAYER_ROSTER.map(member=>member.id);
export const DEFAULT_TEAM:readonly PlayerId[]=['voice','knowledge','participation'];
export function playerMember(id:string){return PLAYER_ROSTER.find(member=>member.id===id)!;}
export function normalizeTeam(value:unknown):PlayerId[]{return validTeam(value,PLAYER_IDS)?[...value] as PlayerId[]:[...DEFAULT_TEAM];}
