import {playerMember} from '../content/playerRoster';
import {keyedSprite} from './keyedSprite';
/** Reuse character artwork once per URL; never overwrite or regenerate the source. */
const images=new Map<string,HTMLImageElement>();
const portraits=new Map<string,HTMLCanvasElement>();
const pending=new Map<string,Promise<HTMLCanvasElement>>();
export function clearPlayerPortraitCache():void {portraits.clear();pending.clear();}
export function playerImage(id:string):HTMLImageElement{
 const member=playerMember(id);let image=images.get(member.portrait);
 if(!image){image=new Image();image.src=member.portrait;images.set(member.portrait,image);}return image;
}
export function playerPortrait(id:string):HTMLCanvasElement|null{
 if(portraits.has(id))return portraits.get(id)!;
 const image=playerImage(id),sprite=keyedSprite(image,0);if(!sprite)return null;
 const member=playerMember(id),[x,y,w,h]=member.crop,canvas=document.createElement('canvas');canvas.width=640;canvas.height=Math.round(sprite.height*h/(sprite.width*w)*canvas.width);
 const ctx=canvas.getContext('2d');if(!ctx)return null;
 ctx.drawImage(sprite,sprite.width*x,sprite.height*y,sprite.width*w,sprite.height*h,0,0,canvas.width,canvas.height);portraits.set(id,canvas);return canvas;
}
export function portraitReady(id:string):Promise<HTMLCanvasElement>{
 if(!pending.has(id))pending.set(id,playerImage(id).decode().then(()=>{const portrait=playerPortrait(id);if(!portrait)throw Error('Portrait unavailable');return portrait;}));return pending.get(id)!;
}
export function playerPortraitLayer(id:string,roster=false):HTMLElement{
 const layer=document.createElement('span');layer.className='team-portrait';layer.setAttribute('aria-hidden','true');
 const sourceForLayer=roster&&id==='knowledge'?playerImage(id).decode().then(()=>{const source=keyedSprite(playerImage(id),0);if(!source)throw Error('Portrait unavailable');return source;}):portraitReady(id);
 void sourceForLayer.then(source=>{const canvas=document.createElement('canvas');canvas.width=640;canvas.height=Math.round(source.height/source.width*canvas.width);canvas.getContext('2d')!.drawImage(source,0,0,canvas.width,canvas.height);canvas.setAttribute('aria-hidden','true');layer.replaceChildren(canvas);layer.dataset.ready='true';}).catch(()=>{layer.textContent=playerMember(id).name;layer.dataset.ready='false';});return layer;
}
