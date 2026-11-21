import assert from 'node:assert/strict';
import {startTeam} from './team-flow-helper.mjs';
const names={xu:'小心心',chiang:'小灣灣',shen:'小洋洋'};
/** Exercise the same leave/selection flow as players; never mutate game runtime. */
export async function chooseOpponent(page,stage) {
  await page.getByRole('button',{name:'返回選擇對手',exact:true}).click();
  const confirm=page.getByRole('button',{name:'放棄本場並返回',exact:true});
  if(await confirm.isVisible())await confirm.click();
  await page.getByRole('button',{name:`挑戰${names[stage]}`,exact:true}).click();
  await page.getByRole('button',{name:new RegExp(`開始挑戰${names[stage]}・`)}).click();
  await startTeam(page);
  await page.locator('canvas[data-battle]').waitFor();
}
export async function noInBattleSelector(page) {
  assert.equal(await page.getByRole('combobox',{name:'選擇關卡'}).count(),0);
}
