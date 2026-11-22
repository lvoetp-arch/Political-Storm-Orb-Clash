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
 {id:'promise',name:CHARACTER_NAMES.wen,variant:'承諾攻防',character:'wen',kind:'LIGHT',color:'#e1a441',portrait:GAME_IMAGES.wen.question,background:GAME_IMAGES.wen.chamber,crop:[.1,0,.8,.92]},
 {id:'rally',name:CHARACTER_NAMES.cai,variant:'台灣隊長',character:'cai',kind:'WOOD',color:'#2aa37a',portrait:GAME_IMAGES.cai.pointing,background:GAME_IMAGES.cai.office,crop:[.08,0,.84,.92]},
 {id:'pages',name:CHARACTER_NAMES.miao,variant:'質詢西裝',character:'miao',kind:'LIGHT',color:'#c9a227',portrait:GAME_IMAGES.miao.inquiry,background:GAME_IMAGES.miao.chamber,crop:[.12,0,.76,.92]},
 {id:'soccer',name:CHARACTER_NAMES.miao,variant:'深夜直播',character:'miao',kind:'WOOD',color:'#7a4dff',portrait:GAME_IMAGES.miao.stream,background:GAME_IMAGES.miao.streamRoom,crop:[.1,0,.8,.92]},
 {id:'cores',name:CHARACTER_NAMES.han,variant:'捲袖造勢',character:'han',kind:'LIGHT',color:'#e2a31a',portrait:GAME_IMAGES.han.rally,background:GAME_IMAGES.han.plaza,crop:[.12,0,.76,.92]},
 {id:'mind',name:CHARACTER_NAMES.han,variant:'議事金句',character:'han',kind:'DARK',color:'#3d4e88',portrait:GAME_IMAGES.han.hall,background:GAME_IMAGES.han.chamber,crop:[.1,0,.8,.92]},
] as const satisfies readonly {id:string;name:string;variant:string;character:string;kind:CivicKind;color:string;portrait:string;background:string;crop:readonly [number,number,number,number]}[];
export type PlayerId=typeof PLAYER_ROSTER[number]['id'];
export const PLAYER_IDS:readonly string[]=PLAYER_ROSTER.map(member=>member.id);
export const DEFAULT_TEAM:readonly PlayerId[]=['voice','procedure','knowledge'];
export function playerMember(id:string){return PLAYER_ROSTER.find(member=>member.id===id)!;}
export function normalizeTeam(value:unknown):PlayerId[]{return validTeam(value,PLAYER_IDS)?[...value] as PlayerId[]:[...DEFAULT_TEAM];}
