/** Portrait-only phone UX; ordinary Chrome tabs may reject native orientation locking. */
export function mountPortraitOrientation(host:HTMLElement):()=>void {
 const lifetime=new AbortController(),overlay=document.createElement('section');
 overlay.className='portrait-orientation';overlay.hidden=true;overlay.setAttribute('role','alert');
 overlay.innerHTML='<div aria-hidden="true" class="portrait-phone">↻</div><h1>請將手機轉回直式</h1><p>遊戲採直式操作，本場進度會保留。</p>';
 document.body.append(overlay);
 let blocked=false;
 const update=()=>{
  const phone=(navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches)&&Math.min(innerWidth,innerHeight)<=600;
  const next=phone&&innerWidth>innerHeight;
  overlay.hidden=!next;host.inert=next;
  document.documentElement.dataset.portraitBlocked=String(next);
  if(next!==blocked){blocked=next;window.dispatchEvent(new CustomEvent('game:orientation-blocked',{detail:blocked}));}
 };
 const lock=()=>{
  if(navigator.maxTouchPoints===0&&!matchMedia('(pointer:coarse)').matches)return;
  const orientation=screen.orientation as ScreenOrientation&{lock?:(value:string)=>Promise<void>};
  try{void orientation?.lock?.('portrait-primary').catch(()=>{});}catch{/* Fallback remains available without fullscreen. */}
 };
 window.addEventListener('resize',update,{signal:lifetime.signal});
 screen.orientation?.addEventListener('change',update,{signal:lifetime.signal});
 document.addEventListener('pointerdown',lock,{once:true,signal:lifetime.signal});update();
 return ()=>{lifetime.abort();overlay.remove();host.inert=false;delete document.documentElement.dataset.portraitBlocked;};
}
