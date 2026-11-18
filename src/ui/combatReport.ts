import { CATEGORY_NAMES, eventAmount, eventSummary, type BattleEvent } from '../core/battle/events';
import type { EnemyForecast } from '../core/battle/forecast';

/** Safe DOM copy; both canvas and report are projections of the same settled events. */
export function renderCombatReport(dialog:HTMLDialogElement,events:readonly BattleEvent[],forecast:EnemyForecast):void {
  dialog.innerHTML='<header class="combat-report-header"><p class="eyebrow">BATTLE RECORD</p><h2 id="combat-report-title">本場戰況紀錄</h2><p class="combat-report-next"></p></header><ol class="combat-report-list" aria-label="傷害與回復紀錄"></ol><footer><p class="combat-report-count"></p><button type="button" data-close-report>返回戰鬥</button></footer>';
  dialog.querySelector('.combat-report-next')!.textContent=`${forecast.timing}｜${forecast.name}`;
  const list=dialog.querySelector('ol')!;
  for(const event of events.slice(-40).reverse()) {
    const row=document.createElement('li');row.className=`combat-entry combat-entry--${event.target}-${event.effect}`;
    row.setAttribute('aria-label',`${eventSummary(event)}，${event.detail}`);
    const heading=document.createElement('div');heading.className='combat-entry-heading';
    const kind=document.createElement('span');kind.className='combat-entry-kind';kind.textContent=`${event.target==='player'?'我方':'敵方'}・${CATEGORY_NAMES[event.category]}`;
    const amount=document.createElement('strong');amount.textContent=eventAmount(event)||'發動';heading.append(kind,amount);
    const source=document.createElement('p');source.textContent=event.source;
    const detail=document.createElement('small');detail.textContent=`第 ${event.turn} 回合・階段 ${event.phase}｜${event.detail}`;
    row.append(heading,source,detail);list.append(row);
  }
  if(!events.length){const empty=document.createElement('li');empty.className='combat-report-empty';empty.textContent='本場尚未結算傷害或回血。敵人出招後，可在這裡查看來源與實際數字。';list.append(empty);}
  dialog.querySelector('.combat-report-count')!.textContent=events.length>40?`顯示最近 40 筆，本場共 ${events.length} 筆`:`本場 ${events.length} 筆｜數字皆為實際扣血或回復`;
}
