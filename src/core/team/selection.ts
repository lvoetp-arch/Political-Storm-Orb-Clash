/** Roster-independent selection helpers. IDs never grant ownership or unlock content. */
export const TEAM_SIZE=3;
export type TeamRules={size:number;allowDuplicates:boolean};
export const THREE_MEMBER_RULES:TeamRules={size:TEAM_SIZE,allowDuplicates:false};
export function validTeam(value:unknown,availableIds:readonly string[],rules:TeamRules=THREE_MEMBER_RULES):value is string[]{
  return Array.isArray(value)&&value.length===rules.size&&value.every(id=>typeof id==='string'&&availableIds.includes(id))&&(rules.allowDuplicates||new Set(value).size===value.length);
}
export function toggleMember(selected:readonly string[],id:string,availableIds:readonly string[],rules:TeamRules=THREE_MEMBER_RULES):string[]{
  if(!availableIds.includes(id))return [...selected];
  if(selected.includes(id))return selected.filter(member=>member!==id);
  return selected.length<rules.size?[...selected,id]:[...selected];
}
export interface TeamStorage {getItem(key:string):string|null;setItem(key:string,value:string):void}
export const TEAM_STORAGE_KEY='political-storm:last-team:v1';
/** Missing, blocked, obsolete or malformed storage returns to selection, never locks a roster. */
export function loadTeam(storage:Pick<TeamStorage,'getItem'>|undefined,availableIds:readonly string[],rules:TeamRules=THREE_MEMBER_RULES):string[]|null{
  try{
    const raw=storage?.getItem(TEAM_STORAGE_KEY);if(!raw)return null;
    const record:unknown=JSON.parse(raw);
    if(typeof record!=='object'||record===null||!('version' in record)||record.version!==1||!('members' in record))return null;
    return validTeam(record.members,availableIds,rules)?[...record.members]:null;
  }catch{return null;}
}
export function saveTeam(storage:Pick<TeamStorage,'setItem'>|undefined,members:readonly string[],availableIds:readonly string[],rules:TeamRules=THREE_MEMBER_RULES):boolean{
  if(!storage||!validTeam(members,availableIds,rules))return false;
  try{storage.setItem(TEAM_STORAGE_KEY,JSON.stringify({version:1,members}));return true;}catch{return false;}
}
