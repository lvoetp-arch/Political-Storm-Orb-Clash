/** Dismiss the start-button home notice so later screens stay clickable. */
export async function dismissHomeNotice(page){
 await page.locator('#boot').waitFor({state:'hidden'}).catch(()=>{});
 const notice=page.locator('dialog.home-notice');
 try{await notice.waitFor({state:'attached',timeout:3000});}catch{return;}
 const open=await notice.evaluate(el=>el instanceof HTMLDialogElement&&el.open).catch(()=>false);
 if(!open)return;
 await page.getByRole('button',{name:'我知道了',exact:true}).click();
 await notice.waitFor({state:'hidden'});
}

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
