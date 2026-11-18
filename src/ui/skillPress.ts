/** A release after a long press is inspection, never an activation. */
export function bindSkillPress(button:HTMLButtonElement,options:{busy:()=>boolean;cast:()=>void;show:()=>void;hide:()=>void}):{cancel:()=>void;dispose:()=>void}{
 const lifetime=new AbortController(),signal=lifetime.signal;
 let press:{id:number;x:number;y:number;held:boolean}|null=null,timer:ReturnType<typeof setTimeout>|undefined,suppressUntil=0;
 const clearTimer=()=>{if(timer!==undefined)clearTimeout(timer);timer=undefined;};
 const cancel=()=>{clearTimer();if(press){suppressUntil=performance.now()+500;const id=press.id;press=null;if(button.hasPointerCapture(id))button.releasePointerCapture(id);}options.hide();};
 button.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||press||button.disabled||options.busy()||(event.pointerType==='mouse'&&event.button!==0))return;
  event.preventDefault();press={id:event.pointerId,x:event.clientX,y:event.clientY,held:false};button.setPointerCapture(event.pointerId);
  timer=setTimeout(()=>{if(!press||options.busy())return;press.held=true;options.show();},450);
 },{signal});
 button.addEventListener('pointermove',event=>{if(press?.id===event.pointerId&&Math.hypot(event.clientX-press.x,event.clientY-press.y)>12)cancel();},{signal});
 button.addEventListener('pointerup',event=>{
  if(press?.id!==event.pointerId)return;event.preventDefault();const inspect=press.held;clearTimer();press=null;suppressUntil=performance.now()+500;
  if(button.hasPointerCapture(event.pointerId))button.releasePointerCapture(event.pointerId);options.hide();
  if(!inspect&&!options.busy())options.cast();
 },{signal});
 for(const name of ['pointercancel','lostpointercapture'] as const)button.addEventListener(name,cancel,{signal});
 button.addEventListener('click',event=>{event.preventDefault();if(event.detail===0&&!press&&!options.busy()&&performance.now()>=suppressUntil)options.cast();},{signal});
 button.addEventListener('contextmenu',event=>event.preventDefault(),{signal});
 button.addEventListener('keydown',event=>{if(event.key==='F1'){event.preventDefault();options.show();}if(event.key==='Escape'){event.preventDefault();cancel();}},{signal});
 button.addEventListener('blur',cancel,{signal});window.addEventListener('blur',cancel,{signal});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();},{signal});
 return {cancel,dispose:()=>{cancel();lifetime.abort();}};
}
