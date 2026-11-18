/** Use the actual team UI; no runtime state setters or production backdoors. */
export async function startTeam(page){
 await page.getByRole('heading',{name:'集結你的夢幻陣容',exact:true}).waitFor();
 for(const id of ['voice','knowledge','participation','procedure','oversight']){
  if(await page.locator('.team-member[aria-pressed="true"]').count()===3)break;
  const button=page.locator(`[data-member="${id}"]`);
  if(await button.getAttribute('aria-pressed')!=='true')await button.click();
 }
 await page.locator('.team-start').click();
}
