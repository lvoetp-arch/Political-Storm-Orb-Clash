import {CHARACTER_NAMES} from './characterNames';
import type { CivicKind } from '../orbs/civicDesign';
import { validTeam } from '../core/team/selection';
import { GAME_IMAGES } from './gameImages';
/** Existing opponent identities and approved-in-session preview artwork; no generic teammates. */
export const PLAYER_ROSTER=[
 {id:'voice',name:CHARACTER_NAMES.xu,variant:'議場風暴',character:'xu',kind:'FIRE',color:'#d74875',portrait:GAME_IMAGES.xu.idle,background:GAME_IMAGES.xu.background,crop:[.08,0,.9,1]},
 {id:'knowledge',name:CHARACTER_NAMES.shen,variant:'立院西裝',character:'shen',kind:'WATER',color:'#347fe0',portrait:GAME_IMAGES.shen.suitPortrait,background:GAME_IMAGES.shen.chamber,crop:[.16,.11,.68,.89]},
 {id:'participation',name:CHARACTER_NAMES.shen,variant:'群眾便服',character:'shen',kind:'WOOD',color:'#23a891',portrait:GAME_IMAGES.shen.rallySpeaker,background:GAME_IMAGES.shen.plaza,crop:[.12,0,.75,.63]},
 {id:'procedure',name:CHARACTER_NAMES.chiang,variant:'市政西裝',character:'chiang',kind:'LIGHT',color:'#c39436',portrait:GAME_IMAGES.chiang.suit,background:GAME_IMAGES.chiang.background,crop:[.19,0,.65,.63]},
 {id:'oversight',name:CHARACTER_NAMES.chiang,variant:'王冠主場',character:'chiang',kind:'DARK',color:'#8a4dd9',portrait:GAME_IMAGES.chiang.crown,background:GAME_IMAGES.chiang.background,crop:[.12,0,.75,.84]},
] as const satisfies readonly {id:string;name:string;variant:string;character:string;kind:CivicKind;color:string;portrait:string;background:string;crop:readonly [number,number,number,number]}[];
export type PlayerId=typeof PLAYER_ROSTER[number]['id'];
export const PLAYER_IDS:readonly string[]=PLAYER_ROSTER.map(member=>member.id);
export const DEFAULT_TEAM:readonly PlayerId[]=['voice','procedure','knowledge'];
export function playerMember(id:string){return PLAYER_ROSTER.find(member=>member.id===id)!;}
export function normalizeTeam(value:unknown):PlayerId[]{return validTeam(value,PLAYER_IDS)?[...value] as PlayerId[]:[...DEFAULT_TEAM];}
