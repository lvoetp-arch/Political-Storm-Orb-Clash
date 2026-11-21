import { ENCOUNTERS } from '../content/encounters';
import type { StageId } from '../core/battle/round';
import { portraitLayer } from './foyerArtwork';

type Options = { selected: StageId; onSelect: (stage: StageId) => void; onMoving: (moving: boolean) => void };

/** Native touch momentum/snap; desktop pointer dragging uses the same scroll track. */
export function mountOpponentCarousel(host: HTMLElement, options: Options): () => void {
  const lifetime = new AbortController();
  const signal = lifetime.signal;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  host.className = 'opponent-picker';
  host.innerHTML = `
    <div class="opponent-carousel" role="region" aria-roledescription="輪播" aria-label="左右滑動選擇對手" tabindex="0"></div>
    <div class="carousel-navigation"><button class="carousel-arrow" type="button" data-previous aria-label="上一位對手">‹</button><span class="carousel-hint">左右滑動換人</span><button class="carousel-arrow" type="button" data-next aria-label="下一位對手">›</button></div>
    <div class="carousel-dots" role="group" aria-label="選擇對手"></div>
    <p class="sr-only carousel-announcement" role="status" aria-live="polite" aria-atomic="true"></p>`;
  const track = host.querySelector<HTMLElement>('.opponent-carousel')!;
  const previous = host.querySelector<HTMLButtonElement>('[data-previous]')!;
  const next = host.querySelector<HTMLButtonElement>('[data-next]')!;
  const dots: HTMLButtonElement[] = [];
  const slides: HTMLElement[] = [];
  let selected = ENCOUNTERS.findIndex(item => item.id === options.selected);
  let destination = selected;
  let pending: number | null = selected;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let disposed = false;
  let touching = false;
  let nudges = 0;
  let mouse: { id: number; x: number; scroll: number; index: number; time: number } | null = null;
  let width = 0;
  const clamp = (index: number) => Math.max(0, Math.min(ENCOUNTERS.length - 1, index));
  const nearest = () => clamp(Math.round(track.scrollLeft / (track.clientWidth || 1)));
  const update = () => {
    dots.forEach((dot, index) => dot.setAttribute('aria-pressed', String(index === selected)));
    slides.forEach((slide, index) => slide.setAttribute('aria-hidden', String(index !== selected)));
    previous.disabled = destination === 0;next.disabled = destination === ENCOUNTERS.length - 1;
    host.querySelector('.carousel-announcement')!.textContent = `${ENCOUNTERS[selected]!.name}，第 ${selected + 1} 位，共 ${ENCOUNTERS.length} 位`;
    host.dataset.selected = ENCOUNTERS[selected]!.id;
  };
  const moving = (value: boolean) => {
    host.dataset.moving = String(value);options.onMoving(value);
  };
  const settle = () => {
    if(disposed || mouse || touching)return;
    if(width!==track.clientWidth){
      width=track.clientWidth;pending=destination;
      track.scrollTo({left:destination*width,behavior:'instant'});schedule();return;
    }
    const index = pending ?? nearest();
    const target = index * track.clientWidth;
    const error = Math.abs(track.scrollLeft - target);
    // Snap correction must be instant. A smooth correction can fight scroll-snap
    // and leave Start disabled on the later characters.
    if(error > 2) {
      const before = track.scrollLeft;
      track.scrollTo({left:target,behavior:'instant'});
      const still = Math.abs(track.scrollLeft - target);
      if(still > 2 && track.scrollLeft !== before && nudges < 4){nudges += 1;schedule();return;}
    }
    nudges = 0;
    pending=null;destination = index;selected = index;update();moving(false);
    options.onSelect(ENCOUNTERS[index]!.id);
  };
  const schedule = () => {
    clearTimeout(timer);timer = setTimeout(settle, 140);
  };
  const go = (index: number) => {
    destination = clamp(index);pending=destination;nudges=0;moving(true);update();
    track.scrollTo({left:destination * track.clientWidth,behavior:reduced?'instant':'smooth'});
    schedule();
  };
  ENCOUNTERS.forEach((item, index) => {
    const slide = document.createElement('article');
    slide.className = `opponent-slide opponent-${item.id}`;slide.dataset.stage = item.id;
    slide.setAttribute('role','group');slide.setAttribute('aria-roledescription','投影片');
    slide.setAttribute('aria-label',`${item.name}，${index + 1} / ${ENCOUNTERS.length}`);
    slide.innerHTML = `<div class="opponent-scene" aria-hidden="true"></div><div class="carousel-light" aria-hidden="true"></div><div class="opponent-name"><span class="opponent-count">0${index + 1} <i>/ 0${ENCOUNTERS.length}</i></span><h2>${item.name}</h2></div>`;
    (slide.querySelector('.opponent-scene') as HTMLElement).style.backgroundImage = `url("${item.background}")`;
    slide.append(portraitLayer(item.portrait,`carousel-portrait carousel-${item.id}`,item.name));
    slides.push(slide);track.append(slide);
    const dot = document.createElement('button');dot.type='button';
    dot.className='carousel-dot';dot.setAttribute('aria-label',`挑戰${item.name}`);
    dot.addEventListener('click',()=>go(index),{signal});
    dots.push(dot);host.querySelector('.carousel-dots')!.append(dot);
  });
  previous.addEventListener('click',()=>go(destination - 1),{signal});
  next.addEventListener('click',()=>go(destination + 1),{signal});
  track.addEventListener('keydown',event=>{
    const index = event.key==='ArrowLeft'?destination-1:event.key==='ArrowRight'?destination+1:event.key==='Home'?0:event.key==='End'?ENCOUNTERS.length-1:null;
    if(index!==null){event.preventDefault();go(index);}
  },{signal});
  track.addEventListener('scroll',()=>{moving(true);schedule();},{signal,passive:true});
  track.addEventListener('scrollend',()=>{clearTimeout(timer);settle();},{signal});
  // Some mobile Chrome versions turn an outward first-slide swipe into browser
  // Back despite overscroll containment. Cancel only that boundary motion; keep
  // ordinary character swipes on the native scrolling compositor.
  let touchStart: {x:number;y:number} | null = null;
  track.addEventListener('touchstart',event=>{
    const touch=event.touches.length===1?event.touches[0]:null;
    touchStart=touch?{x:touch.clientX,y:touch.clientY}:null;
  },{signal,passive:true});
  track.addEventListener('touchmove',event=>{
    const touch=event.touches.length===1?event.touches[0]:null;
    if(!touchStart||!touch)return;
    const dx=touch.clientX-touchStart.x,dy=touch.clientY-touchStart.y;
    if(Math.abs(dx)<=Math.abs(dy))return;
    const atStart=track.scrollLeft<=1,atEnd=track.scrollLeft>=(ENCOUNTERS.length-1)*width-1;
    if(event.cancelable&&((atStart&&dx>0)||(atEnd&&dx<0)))event.preventDefault();
  },{signal,passive:false});
  track.addEventListener('pointerdown',event=>{
    if(!event.isPrimary)return;
    pending=null;
    if(event.pointerType!=='mouse'){touching=true;moving(true);return;}
    if(event.button!==0)return;
    event.preventDefault();
    mouse={id:event.pointerId,x:event.clientX,scroll:track.scrollLeft,index:nearest(),time:performance.now()};
    track.classList.add('is-dragging');track.setPointerCapture(event.pointerId);moving(true);
  },{signal});
  track.addEventListener('pointermove',event=>{
    if(mouse?.id!==event.pointerId)return;
    track.scrollLeft=mouse.scroll+mouse.x-event.clientX;
  },{signal});
  const endPointer = (event: PointerEvent) => {
    if(event.pointerType!=='mouse'){touching=false;schedule();return;}
    if(mouse?.id!==event.pointerId)return;
    const drag=mouse;mouse=null;
    const delta=drag.x-event.clientX;
    const flick=Math.abs(delta)>12&&Math.abs(delta)/Math.max(1,performance.now()-drag.time)>.45;
    let index=nearest();
    if(event.type==='pointerup'&&index===drag.index&&(Math.abs(delta)>track.clientWidth*.12||flick))index=drag.index+Math.sign(delta);
    track.classList.remove('is-dragging');
    if(track.hasPointerCapture(event.pointerId))track.releasePointerCapture(event.pointerId);
    go(index);
  };
  for(const type of ['pointerup','pointercancel','lostpointercapture'] as const)track.addEventListener(type,endPointer,{signal});
  window.addEventListener('blur',()=>{
    touching=false;
    if(mouse){const id=mouse.id;mouse=null;track.classList.remove('is-dragging');if(track.hasPointerCapture(id))track.releasePointerCapture(id);go(nearest());}
    else schedule();
  },{signal});
  const observer=new ResizeObserver(()=>{
    if(width===track.clientWidth)return;
    width=track.clientWidth;
    // Recenter the intended character after rotation; never animate from the wrong face.
    if(mouse){const id=mouse.id;mouse=null;track.classList.remove('is-dragging');if(track.hasPointerCapture(id))track.releasePointerCapture(id);}
    touching=false;clearTimeout(timer);pending=destination;
    track.scrollTo({left:destination*width,behavior:'instant'});
    settle();
  });
  update();width=track.clientWidth;
  track.scrollTo({left:selected*width,behavior:'instant'});
  observer.observe(track);schedule();
  return ()=>{disposed=true;clearTimeout(timer);observer.disconnect();lifetime.abort();};
}
