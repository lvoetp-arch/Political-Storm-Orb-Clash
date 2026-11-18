import type { BattleEvent, EventCategory } from './events';
export type DamageSource={source:string;category:EventCategory;amount:number;percent:number};
export function summarizeBattle(events:readonly BattleEvent[]) {
  const sources=new Map<string,DamageSource>();
  let damageTaken=0,heartHealing=0,phaseHealing=0,enemyHealing=0,skillHealing=0;
  for(const event of events){
    if(event.target==='player'&&event.effect==='damage'){
      damageTaken+=event.amount;
      const key=JSON.stringify([event.category,event.source]);
      const row=sources.get(key)??{source:event.source,category:event.category,amount:0,percent:0};
      row.amount+=event.amount;sources.set(key,row);
    }
    if(event.effect==='heal'){
      if(event.target==='enemy')enemyHealing+=event.amount;
      else if(event.category==='player-skill')skillHealing+=event.amount;
      else if(event.category==='heart')heartHealing+=event.amount;
      else if(event.category==='phase-heal')phaseHealing+=event.amount;
    }
  }
  const ranked=[...sources.values()].filter(row=>row.amount>0).sort((a,b)=>b.amount-a.amount||a.source.localeCompare(b.source,'zh-Hant')).map(row=>({...row,percent:damageTaken?Math.round(row.amount/damageTaken*100):0}));
  return {damageTaken,heartHealing,phaseHealing,enemyHealing,skillHealing,sources:ranked};
}
