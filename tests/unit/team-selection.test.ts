import {describe,it,expect} from 'vitest';
import {validTeam,toggleMember,loadTeam,saveTeam,TEAM_STORAGE_KEY} from '../../src/core/team/selection';
const available=['a','b','c','d','e'];
describe('roster-independent three-member selection foundation',()=>{
 it('requires three available IDs and can validate either duplicate policy',()=>{
  expect(validTeam(['a','b','c'],available)).toBe(true);
  for(const input of [null,{},['a'],['a','b','z'],['a','b','b'],['a','b',1],['a','b','c','d']])expect(validTeam(input,available)).toBe(false);
  expect(validTeam(['a','a','b'],available,{size:3,allowDuplicates:true})).toBe(true);
 });
 it('selects in order, deselects, rejects a fourth and does not mutate input',()=>{
  const selected=['a','b'];expect(toggleMember(selected,'c',available)).toEqual(['a','b','c']);expect(selected).toEqual(['a','b']);
  expect(toggleMember(['a','b','c'],'d',available)).toEqual(['a','b','c']);expect(toggleMember(selected,'a',available)).toEqual(['b']);expect(toggleMember(selected,'z',available)).toEqual(selected);
 });
 it('persists a validated team without any character ownership field',()=>{
  const memory=new Map<string,string>();const storage={getItem:(key:string)=>memory.get(key)??null,setItem:(key:string,value:string)=>{memory.set(key,value);}};
  expect(loadTeam(storage,available)).toBeNull();expect(saveTeam(storage,['a','c','e'],available)).toBe(true);expect(loadTeam(storage,available)).toEqual(['a','c','e']);
  expect(JSON.parse(memory.get(TEAM_STORAGE_KEY)!)).toEqual({version:1,members:['a','c','e']});
  expect(loadTeam(storage,['a','c'])).toBeNull();expect(saveTeam(storage,['a','z','e'],available)).toBe(false);
 });
 it('handles unavailable storage, corruption and obsolete versions without throwing',()=>{
  for(const raw of ['', '{bad', 'null', '[]', '{"version":2,"members":["a","b","c"]}', '{"version":1,"members":["a","b"]}'])expect(loadTeam({getItem:()=>raw},available)).toBeNull();
  expect(loadTeam(undefined,available)).toBeNull();expect(loadTeam({getItem:()=>{throw Error('blocked');}},available)).toBeNull();expect(saveTeam({setItem:()=>{throw Error('quota');}},['a','b','c'],available)).toBe(false);
 });
});

import {PLAYER_ROSTER,PLAYER_IDS,DEFAULT_TEAM,normalizeTeam,playerMember} from '../../src/content/playerRoster';
describe('player roster integration',()=>{
 it('normalizes invalid saved parties into a fresh three-member compatibility party',()=>{
  expect(new Set(PLAYER_IDS).size).toBe(11);expect(normalizeTeam(['voice','oversight','procedure'])).toEqual(['voice','oversight','procedure']);
  const fallback=normalizeTeam(['unknown','voice','oversight']);expect(fallback).toEqual(DEFAULT_TEAM);fallback.pop();expect(DEFAULT_TEAM).toHaveLength(3);
 });
 it('uses five distinct specialties across four opponent identities',()=>{
  expect(new Set(PLAYER_IDS.map(id=>playerMember(id).character))).toEqual(new Set(['xu','chiang','shen','wen','cai','miao','han']));expect(new Set(PLAYER_IDS.map(id=>playerMember(id).kind)).size).toBe(5);
 });
});

describe('opponent identity party correction',()=>{
 it('maps every party slot to an existing opponent costume and source art',()=>{
  expect(new Set(PLAYER_ROSTER.map(row=>row.name))).toEqual(new Set(['小心心','小灣灣','小洋洋','問世間','辣台妹','喵雅雅','韓小魚']));
  expect(new Set(PLAYER_ROSTER.map(row=>row.name+row.variant)).size).toBe(11);
  for(const row of PLAYER_ROSTER){expect(row.portrait).not.toContain('atlas');expect(row.portrait).not.toContain('team-and-rail');expect(row.crop).toHaveLength(4);}
 });
 it('default preview party contains all three opponents, and distinct costumes can share a character',()=>{
  expect(new Set(DEFAULT_TEAM.map(id=>playerMember(id).character)).size).toBe(3);expect(validTeam(['voice','procedure','oversight'],PLAYER_IDS)).toBe(true);
 });
});
