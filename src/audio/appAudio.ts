import {readAudioPreferences} from './music';
import {AUDIO_MIX} from './mix';
import {HeroMusic} from './heroMusic';
/** One audio context survives home → selection → team → battle. Never requires a board gesture. */
export class AppAudio {
 private ctx:AudioContext|null=null;private home:HeroMusic|null=null;private bus:GainNode|null=null;
 private screen='home';private disposed=false;private listeners=new AbortController();
 constructor(private status:(blocked:boolean)=>void){
  const unlock=()=>this.unlock();document.addEventListener('pointerdown',unlock,{capture:true,signal:this.listeners.signal});document.addEventListener('keydown',unlock,{capture:true,signal:this.listeners.signal});
  window.addEventListener('game:audio-preferences',unlock,{signal:this.listeners.signal});
  window.addEventListener('game:orientation-blocked',unlock,{signal:this.listeners.signal});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)this.home?.stop();else this.unlock();},{signal:this.listeners.signal});
 }
 context=():AudioContext|null=>{
  if(this.disposed||typeof AudioContext==='undefined')return null;
  try{if(!this.ctx||this.ctx.state==='closed'){
   this.home?.stop();this.bus?.disconnect();this.ctx=new AudioContext();this.bus=this.ctx.createGain();this.bus.connect(this.ctx.destination);this.home=new HeroMusic(this.ctx,this.bus);
   this.ctx.addEventListener('statechange',()=>{if(!this.disposed)this.sync();});
  }return this.ctx;}catch{return null;}
 };
 setScreen(screen:string):void{this.screen=screen;if(screen==='battle')this.home?.stop();this.unlock();}
 unlock=():void=>{
  if(this.disposed)return;
  if(document.hidden||document.documentElement.dataset.portraitBlocked==='true'){this.home?.stop();return;}
  const ctx=this.context();if(!ctx){this.status(false);return;}
  if(ctx.state!=='running')void ctx.resume().then(()=>this.sync()).catch(()=>this.sync());
  this.sync();
 };
 private sync():void{
  if(this.disposed)return;
  const prefs=readAudioPreferences(),audible=!prefs.musicMuted&&prefs.musicVolume>0;
  if(this.bus)this.bus.gain.setTargetAtTime(audible?AUDIO_MIX.music*prefs.musicVolume:0,this.ctx?.currentTime??0,.025);
  const visible=!document.hidden&&document.documentElement.dataset.portraitBlocked!=='true';
  if(this.screen!=='battle'&&audible&&visible&&this.ctx?.state==='running')this.home?.start();else this.home?.stop();
  this.status(this.screen==='home'&&audible&&this.ctx?.state!=='running');
 }
 dispose():void{this.disposed=true;this.listeners.abort();this.home?.stop();this.bus?.disconnect();if(this.ctx&&this.ctx.state!=='closed')void this.ctx.close().catch(()=>{});this.ctx=null;}
}
