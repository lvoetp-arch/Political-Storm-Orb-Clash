/** Original heroic rock score. No soundtrack melody, sample, voice or recording is used. */
export const HERO_TRACK={id:'storm-rising',name:'風暴集結',bpm:160,steps:128} as const;
const phrases=[
 [76,0,79,81,0,83,79,0,78,0,76,74,76,0,0,0,79,0,83,86,83,0,81,79,78,0,76,78,79,0,0,0],
 [74,0,78,81,78,0,76,74,72,0,74,76,78,0,0,0,76,79,0,83,81,0,79,78,76,0,74,0,76,0,0,0],
 [83,0,86,88,0,86,83,81,79,0,81,83,86,0,0,0,81,0,83,86,83,0,81,79,78,0,79,81,83,0,0,0],
 [79,0,81,83,86,0,83,81,78,0,76,74,78,0,0,0,76,0,79,83,81,79,78,74,76,0,0,0,0,0,0,0],
];
export type HeroNote={midi:number;length:number;gain:number;wave:OscillatorType;endHz?:number};
export function heroNotes(step:number):HeroNote[]{
 const i=step%128,root=[40,36,43,38][Math.floor(i/8)%4]!,melody=phrases[Math.floor(i/32)]![i%32]!;
 const notes:HeroNote[]=[];
 if(melody)notes.push({midi:melody,length:.24,gain:.035,wave:'triangle'});
 if(i%2===0){notes.push({midi:root,length:.13,gain:.018,wave:'sawtooth'},{midi:root+7,length:.13,gain:.012,wave:'sawtooth'});}
 if(i%4===0||i%16===14)notes.push({midi:46,length:.13,gain:.075,wave:'sine',endHz:45});
 if(i%4===2)notes.push({midi:72,length:.07,gain:.025,wave:'triangle',endHz:130});
 notes.push({midi:103,length:.025,gain:i%2===0?.005:.003,wave:'square'});
 return notes;
}
export function synthesizeHeroStep(ctx:BaseAudioContext,destination:AudioNode,step:number,at:number):OscillatorNode[]{
 return heroNotes(step).map(note=>{
  const o=ctx.createOscillator(),g=ctx.createGain(),filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=note.wave==='sawtooth'?1800:6500;
  o.type=note.wave;o.frequency.setValueAtTime(440*2**((note.midi-69)/12),at);if(note.endHz)o.frequency.exponentialRampToValueAtTime(note.endHz,at+note.length);
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(note.gain,at+.005);g.gain.exponentialRampToValueAtTime(.0001,at+note.length);
  o.connect(filter);filter.connect(g);g.connect(destination);o.onended=()=>{o.disconnect();filter.disconnect();g.disconnect();};o.start(at);o.stop(at+note.length+.01);return o;
 });
}
export class HeroMusic {
 private timer:ReturnType<typeof setInterval>|null=null;private voices=new Set<OscillatorNode>();private step=0;private nextAt=0;
 constructor(private ctx:AudioContext,private bus:GainNode){}
 start():void{if(this.timer)return;this.nextAt=this.ctx.currentTime+.04;const tick=()=>{if(this.ctx.state!=='running')return;while(this.nextAt<this.ctx.currentTime+.25){for(const o of synthesizeHeroStep(this.ctx,this.bus,this.step++,this.nextAt)){this.voices.add(o);o.addEventListener('ended',()=>this.voices.delete(o),{once:true});}this.nextAt+=60/HERO_TRACK.bpm/2;}};tick();this.timer=setInterval(tick,100);}
 stop():void{if(this.timer)clearInterval(this.timer);this.timer=null;for(const o of this.voices){try{o.stop();}catch{/* Ended. */}}this.voices.clear();}
}
