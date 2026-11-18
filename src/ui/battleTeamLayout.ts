/** Match region 6's visible frame: logical x=8…382 on the 390px canvas. */
export const TEAM_LAYOUT={left:8,width:374,gap:8,top:328,height:67} as const;
export function teamSlot(index:number){const width=(TEAM_LAYOUT.width-TEAM_LAYOUT.gap*2)/3;return {x:TEAM_LAYOUT.left+index*(width+TEAM_LAYOUT.gap),y:TEAM_LAYOUT.top,width,height:TEAM_LAYOUT.height};}
