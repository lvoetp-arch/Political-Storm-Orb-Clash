/** Original provisional scores written for this project; no sampled music or voices. */
export const MUSIC_TRACKS=[
 {id:'corridor',name:'議事廊道',bpm:112,melody:[72,0,76,79,0,76,74,0,72,76,0,79,81,79,76,0,74,0,77,81,0,77,76,74,72,0,67,0,72,0,0,0]},
 {id:'question',name:'提問接力',bpm:120,melody:[67,72,0,74,76,0,74,72,0,67,72,0,76,79,0,76,69,0,72,76,0,74,72,69,67,0,71,74,72,0,0,0]},
 {id:'shuffle',name:'街角小步舞',bpm:104,melody:[76,0,79,76,74,0,72,0,67,72,0,76,74,0,0,0,77,0,81,77,76,0,74,0,72,0,67,71,72,0,0,0]},
] as const;
let previous=-1;
export function nextMusicTrack():number {previous=(previous+1)%MUSIC_TRACKS.length;return previous;}
export type AudioPreferences={musicVolume:number;effectsVolume:number;musicMuted:boolean};
const KEY='political-storm.audio-preferences';
export function readAudioPreferences():AudioPreferences {
 try{const p=JSON.parse(localStorage.getItem(KEY)??'{}');return {musicVolume:volume(p.musicVolume,.35),effectsVolume:volume(p.effectsVolume,.7),musicMuted:p.musicMuted===true};}catch{return {musicVolume:.35,effectsVolume:.7,musicMuted:false};}
}
const volume=(n:unknown,fallback:number)=>typeof n==='number'&&Number.isFinite(n)?Math.max(0,Math.min(1,n)):fallback;
export function saveAudioPreferences(p:AudioPreferences):void{try{localStorage.setItem(KEY,JSON.stringify(p));}catch{/* Storage never gates play. */}}
export class MusicPlayer {
 private timer:ReturnType<typeof setInterval>|null=null;
 private voices=new Set<OscillatorNode>();
 private step=0;private nextAt=0;
 constructor(private ctx:AudioContext,private destination:GainNode,readonly track:number){}
 start():void{
  if(this.timer)return;this.nextAt=this.ctx.currentTime+.04;
  const tick=()=>{while(this.nextAt<this.ctx.currentTime+.25){this.schedule(this.nextAt,this.step++);this.nextAt+=60/MUSIC_TRACKS[this.track]!.bpm/2;}};
  tick();this.timer=setInterval(tick,100);
 }
 private tone(midi:number,at:number,length:number,gain:number,type:OscillatorType):void{
  const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.value=440*2**((midi-69)/12);
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(gain,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+length);
  o.connect(g);g.connect(this.destination);this.voices.add(o);o.onended=()=>{this.voices.delete(o);o.disconnect();g.disconnect();};o.start(at);o.stop(at+length+.01);
 }
 private schedule(at:number,step:number):void{
  const score=MUSIC_TRACKS[this.track]!,melody=score.melody[step%score.melody.length]!;
  if(melody)this.tone(melody,at,.16,.09,'triangle');
  if(step%4===0)this.tone([48,53,55,48][Math.floor(step/8)%4]!,at,.28,.075,'sine');
  if(step%4===2)this.tone([64,65,67,64][Math.floor(step/8)%4]!,at,.09,.035,'triangle');
 }
 stop():void{if(this.timer)clearInterval(this.timer);this.timer=null;for(const o of this.voices){try{o.stop();}catch{/* Already ended. */}}this.voices.clear();}
}
