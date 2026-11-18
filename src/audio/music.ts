import {BufferedMusicLoop,musicBuffer} from './bufferedLoop';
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
function musicTone(ctx:BaseAudioContext,destination:AudioNode,midi:number,at:number,length:number,gain:number,type:OscillatorType):void {
 const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=440*2**((midi-69)/12);
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(gain,at+.008);if(length>1)g.gain.setValueAtTime(gain,at+length-.08);g.gain.exponentialRampToValueAtTime(.0001,at+length);
 o.connect(g);g.connect(destination);o.start(at);o.stop(at+length);
}
export class MusicPlayer {
 private loop:BufferedMusicLoop;
 constructor(ctx:AudioContext,destination:GainNode,readonly track:number){
  const score=MUSIC_TRACKS[track]!,step=60/score.bpm/2;
  this.loop=new BufferedMusicLoop(ctx,destination,()=>musicBuffer(score.id,ctx.sampleRate,score.melody.length*step,offline=>{
   for(let i=0;i<score.melody.length;i++){
    const at=i*step,melody=score.melody[i]!,root=[48,53,55,48][Math.floor(i/8)%4]!;
    if(melody)musicTone(offline,offline.destination,melody,at,.16,.09,'triangle');
    if(i%4===0)musicTone(offline,offline.destination,root,at,.28,.075,'sine');
    if(i%4===2)musicTone(offline,offline.destination,[64,65,67,64][Math.floor(i/8)%4]!,at,.09,.035,'triangle');
    if(i%8===0)musicTone(offline,offline.destination,root+12,at,8*step-.01,.012,'sine');
   }
  }));
 }
 start():void{this.loop.start();}
 stop():void{this.loop.stop();}
}
