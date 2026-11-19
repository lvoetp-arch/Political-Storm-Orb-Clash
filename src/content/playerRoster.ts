import {CHARACTER_NAMES} from './characterNames';
import type { CivicKind } from '../orbs/civicDesign';
import { validTeam } from '../core/team/selection';
/** Existing opponent identities and approved-in-session preview artwork; no generic teammates. */
export const PLAYER_ROSTER=[
 {id:'voice',name:CHARACTER_NAMES.xu,variant:'議場風暴',character:'xu',kind:'FIRE',color:'#d74875',portrait:new URL('../../art/approved/bosses/xu-qiaoxin/C001-expression-idle-master-v001.png',import.meta.url).href,background:'/draft/scenes/press-storm-candidate-v3.png',crop:[.08,0,.9,1]},
 {id:'knowledge',name:CHARACTER_NAMES.shen,variant:'立院西裝',character:'shen',kind:'WATER',color:'#347fe0',portrait:'/draft/shen-boyang/legislature-professional-closeup-v2.png',background:'/draft/shen-boyang/legislature-chamber-v1.png',crop:[.16,.11,.68,.89]},
 {id:'participation',name:CHARACTER_NAMES.shen,variant:'群眾便服',character:'shen',kind:'WOOD',color:'#23a891',portrait:'/draft/shen-boyang/rally-speaker-v1.png',background:'/draft/shen-boyang/rally-plaza-v1.png',crop:[.12,0,.75,.63]},
 {id:'procedure',name:CHARACTER_NAMES.chiang,variant:'市政西裝',character:'chiang',kind:'LIGHT',color:'#c39436',portrait:'/draft/chiang-wanan/suit-upper-preview.png',background:'/draft/chiang-wanan/civic-press-preview.png',crop:[.19,0,.65,.63]},
 {id:'oversight',name:CHARACTER_NAMES.chiang,variant:'王冠主場',character:'chiang',kind:'DARK',color:'#8a4dd9',portrait:'/draft/chiang-wanan/crown-upper-preview.png',background:'/draft/chiang-wanan/civic-press-preview.png',crop:[.12,0,.75,.84]},
 {id:'promise',name:CHARACTER_NAMES.wen,variant:'承諾攻防',character:'wen',kind:'LIGHT',color:'#e1a441',portrait:'/draft/wen-shijian/question-v1.png',background:'/draft/wen-shijian/chamber-v1.png',crop:[.1,0,.8,.92]},
 {id:'rally',name:CHARACTER_NAMES.cai,variant:'台灣隊長',character:'cai',kind:'WOOD',color:'#2aa37a',portrait:'/draft/cai-yingwen/pointing-v1.png',background:'/draft/cai-yingwen/office-v1.png',crop:[.08,0,.84,.92]},
] as const satisfies readonly {id:string;name:string;variant:string;character:string;kind:CivicKind;color:string;portrait:string;background:string;crop:readonly [number,number,number,number]}[];
export type PlayerId=typeof PLAYER_ROSTER[number]['id'];
export const PLAYER_IDS:readonly string[]=PLAYER_ROSTER.map(member=>member.id);
export const DEFAULT_TEAM:readonly PlayerId[]=['voice','procedure','knowledge'];
export function playerMember(id:string){return PLAYER_ROSTER.find(member=>member.id===id)!;}
export function normalizeTeam(value:unknown):PlayerId[]{return validTeam(value,PLAYER_IDS)?[...value] as PlayerId[]:[...DEFAULT_TEAM];}
