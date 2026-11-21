import {AUDIO_MIX,musicBusGain} from './mix';
import {MusicPlayer,nextMusicTrack,readAudioPreferences,MUSIC_TRACKS} from './music';
import type { EnemyAction } from '../core/battle/round';

export type SoundCue = 'match' | 'player-hit' | 'heal' | 'won' | 'lost' | `${Exclude<EnemyAction,'none'>}-${'windup'|'impact'}`;
type Note = { hz:number; end?:number; at:number; length:number; gain:number; wave?:OscillatorType };
const note=(hz:number,at=0,length=.16,gain=.22,end?:number):Note=>({hz,at,length,gain,end});
function score(cue:SoundCue):Note[] {
  switch(cue) {
    case 'vow-windup':return [note(330,0,.2,.16),note(494,.18,.22,.16)];
    case 'vow-impact':return [note(659,0,.3,.18),note(330,.12,.25,.14)];
    case 'gift-windup':return [note(523,0,.12,.15),note(659,.13,.14,.15)];
    case 'gift-impact':return [note(784,0,.12,.18),note(392,.12,.18,.14)];
    case 'suitcase-windup':return [note(130,0,.45,.18,390),note(195,.15,.3,.12,585)];
    case 'suitcase-impact':return [note(587,0,.18,.16),note(440,.14,.18,.16),note(330,.28,.2,.16)];
    case 'stand-windup':return [note(147,0,.55,.2,294),note(220,.25,.4,.16,440)];
    case 'stand-impact':return [note(294,0,.35,.18),note(440,.1,.3,.16)];
    case 'stand-hit-windup':return [note(220,0,.45,.2,880),note(330,.15,.4,.16,990)];
    case 'stand-hit-impact':return [note(145,0,.35,.3,50),note(587,.05,.28,.18,147)];
    case 'hike-windup':return [note(196,0,.28,.16),note(294,.16,.24,.16),note(392,.32,.22,.14)];
    case 'hike-impact':return [note(523,0,.28,.16),note(659,0,.3,.12)];
    case 'cat-windup':return [note(659,0,.14,.14),note(784,.12,.16,.14),note(988,.24,.18,.12)];
    case 'cat-impact':return [note(1047,0,.22,.16),note(784,.1,.2,.12)];
    case 'ice-windup':return [note(523,0,.16,.15),note(440,.14,.16,.14),note(659,.28,.18,.14)];
    case 'ice-impact':return [note(880,0,.18,.16),note(659,.1,.2,.14)];
    case 'captain-windup':return [note(174,0,.5,.2,348),note(220,.2,.4,.16,440)];
    case 'captain-impact':return [note(349,0,.32,.18),note(523,.1,.28,.14)];
    case 'captain-hit-windup':return [note(220,0,.45,.2,880),note(330,.15,.4,.16,990)];
    case 'captain-hit-impact':return [note(145,0,.35,.3,50),note(698,.05,.28,.18,147)];
    case 'counter-windup':return [note(392,0,.2,.16),note(587,.16,.2,.16)];
    case 'counter-impact':return [note(784,0,.25,.18),note(988,.08,.2,.15)];
    case 'english-windup':return [note(440,0,.16,.14),note(554,.14,.16,.14),note(659,.28,.16,.14)];
    case 'english-impact':return [note(880,0,.22,.18),note(554,.1,.2,.16)];
    case 'ocean-windup':return [note(130,0,.6,.18,520),note(195,.2,.5,.14,780)];
    case 'ocean-impact':return [note(260,0,.5,.3,45),note(520,.06,.35,.16,130)];
    case 'heal-windup': return [note(523,0,.2,.15),note(659,.12,.2,.13)];
    case 'heal-impact': return [note(784,0,.3,.17),note(1047,.08,.25,.12)];
    case 'convert-windup': return [note(330,0,.16,.18),note(440,.15,.16,.18)];
    case 'convert-impact': return [note(554,0,.22,.19),note(370,.08,.2,.14)];
    case 'charge-windup': return [note(220,0,.4,.15,440),note(330,.15,.3,.12,660)];
    case 'charge-impact': return [note(440,0,.25,.18),note(330,.16,.25,.18)];
    case 'alarm-windup': return [note(330,0,.3,.2,660),note(660,.3,.3,.2,330)];
    case 'alarm-impact': return [note(150,0,.35,.35,45),note(660,0,.2,.15,220)];
    case 'stamp-windup': return [note(196,0,.12,.16),note(130,.1,.16,.18)];
    case 'stamp-impact': return [note(98,0,.2,.28,60),note(784,.04,.08,.1)];
    case 'audit-windup': return [note(880,0,.12,.12),note(1174,.1,.1,.1)];
    case 'audit-impact': return [note(1318,0,.16,.14),note(880,.08,.14,.12)];
    case 'formula-windup': return [note(392,0,.14,.14),note(494,.12,.14,.14)];
    case 'formula-impact': return [note(523,0,.18,.16),note(659,.1,.16,.14)];
    case 'leopard-windup': return [note(146,0,.2,.16,292),note(220,.12,.16,.14)];
    case 'leopard-impact': return [note(110,0,.22,.24,55),note(330,.08,.14,.14)];
    case 'applause-windup': return [note(523,0,.08,.12),note(523,.1,.08,.12),note(659,.2,.1,.12)];
    case 'applause-impact': return [note(784,0,.16,.14),note(988,.1,.14,.12)];
    case 'google-windup': return [note(440,0,.2,.14),note(880,.16,.24,.14)];
    case 'google-impact': return [note(220,0,.3,.2,660),note(880,.08,.22,.16)];
    case 'moon-windup': return [note(392,0,.22,.14),note(523,.16,.24,.12)];
    case 'moon-impact': return [note(659,0,.28,.14),note(784,.1,.22,.1)];
    case 'knee-windup': return [note(196,0,.16,.16),note(146,.12,.18,.16)];
    case 'knee-impact': return [note(110,0,.2,.22,55),note(330,.08,.12,.12)];
    case 'fortune-windup': return [note(523,0,.12,.16),note(659,.1,.14,.16),note(784,.2,.16,.14)];
    case 'fortune-impact': return [note(880,0,.18,.16),note(1046,.08,.16,.12)];
    case 'ambush-windup': return [note(440,0,.1,.14),note(880,.08,.12,.12)];
    case 'ambush-impact': return [note(160,0,.18,.24,50),note(660,.04,.1,.1)];
    case 'ink-windup': return [note(220,0,.24,.14),note(174,.16,.22,.12)];
    case 'ink-impact': return [note(130,0,.28,.18,70)];
    case 'bull-windup': return [note(98,0,.3,.2,196),note(146,.18,.24,.16)];
    case 'bull-impact': return [note(73,0,.32,.28,40),note(220,.06,.16,.12)];
    case 'match': return [note(660,0,.09,.16),note(990,.055,.1,.12)];
    case 'heal': return [note(523,0,.18,.15),note(659,.09,.2,.12),note(784,.18,.22,.1)];
    case 'player-hit': return [note(190,0,.18,.3,60),note(760,0,.07,.08,280)];
    case 'normal-windup': return [note(260,0,.16,.15,420)];
    case 'normal-impact': return [note(145,0,.17,.3,55)];
    case 'defense-windup': return [note(220,0,.2,.18),note(330,.12,.2,.17),note(440,.25,.22,.16)];
    case 'defense-impact': return [note(440,0,.28,.16),note(660,0,.32,.12),note(880,0,.35,.08)];
    case 'shock-windup': return [note(90,0,.48,.22,300)];
    case 'shock-impact': return [note(210,0,.3,.38,42),note(92,.045,.26,.24,38),note(1320,0,.06,.06,260)];
    case 'ultimate-windup': return [784,880,1047,988,880,784].map((hz,i)=>note(hz,i*.13,.16,.13));
    case 'ultimate-impact': return [note(392,0,.35,.16),note(494,.04,.32,.12),note(587,.08,.3,.1)];
    case 'won': return [523,659,784,1047].map((hz,i)=>note(hz,i*.12,.23,.15));
    case 'lost': return [330,294,220].map((hz,i)=>note(hz,i*.16,.22,.14));
  }
}

/** Original synthesized cues; exported so browser acceptance can render actual PCM offline. */
export function synthesizeCue(ctx:BaseAudioContext,destination:AudioNode,cue:SoundCue,at=ctx.currentTime):OscillatorNode[] {
  const notes=score(cue);
  // A brief upper-mid attack makes phone speakers articulate without a sustained shrill tone.
  if(cue==='match'||cue==='player-hit'||cue.endsWith('-impact'))notes.push(note(cue==='match'?1760:1320,0,.035,.055));
  return notes.map(n=>{
    const osc=ctx.createOscillator();const envelope=ctx.createGain();
    const start=at+n.at,end=start+n.length;
    osc.type=n.wave??(n.hz>=220?'triangle':'sine');osc.frequency.setValueAtTime(n.hz,start);
    if(n.end)osc.frequency.exponentialRampToValueAtTime(n.end,end);
    envelope.gain.setValueAtTime(0,start);
    envelope.gain.linearRampToValueAtTime(n.gain,start+.008);
    envelope.gain.exponentialRampToValueAtTime(.0001,end);
    osc.connect(envelope);envelope.connect(destination);
    osc.onended=()=>{osc.disconnect();envelope.disconnect();};
    osc.start(start);osc.stop(end+.01);return osc;
  });
}

const KEY='political-storm.sound-muted';
export class BattleAudio {
  muted=false;
  private ctx:AudioContext|null=null;
  private master:GainNode|null=null;
  private musicBus:GainNode|null=null;
  private musicLevel=0;
  private music:MusicPlayer|null=null;
  private track=0;
  private trackChosen=false;
  private lastPlayedAt=-Infinity;
  private musicFinished=false;
  private voices=new Set<OscillatorNode>();
  private paused=false;
  private played=0;
  private lastCue:SoundCue|null=null;
  private available=typeof AudioContext!=='undefined';
  constructor(private contextProvider?:()=>AudioContext|null) {try {this.muted=localStorage.getItem(KEY)==='true';} catch {/* Storage may be disabled. */}}
  /** Try at scene entry and on gestures; the browser controls whether resume is permitted. */
  unlock():void {
    const prefs=readAudioPreferences();
    if(this.paused||!this.available) return;
    if(this.muted){this.silence();return;}
    try {
      if(!this.trackChosen){this.track=nextMusicTrack();this.trackChosen=true;}
      if(!this.ctx||this.ctx.state==='closed'||!this.master||!this.musicBus) {this.music?.stop();this.master?.disconnect();this.musicBus?.disconnect();this.ctx=this.contextProvider?this.contextProvider():new AudioContext();if(!this.ctx)return;this.master=this.ctx.createGain();this.master.gain.value=AUDIO_MIX.effects*prefs.effectsVolume;this.master.connect(this.ctx.destination);this.musicBus=this.ctx.createGain();this.musicLevel=prefs.musicMuted?0:musicBusGain(prefs.musicVolume);this.musicBus.gain.value=this.musicLevel;this.musicBus.connect(this.ctx.destination);this.music=new MusicPlayer(this.ctx,this.musicBus,this.track);}
      if(this.master)this.master.gain.value=AUDIO_MIX.effects*prefs.effectsVolume;
      if(this.musicBus){this.musicLevel=prefs.musicMuted?0:musicBusGain(prefs.musicVolume);this.musicBus.gain.value=this.musicLevel;}
      if(this.ctx.state!=='closed') void this.ctx.resume().then(()=>{if(!this.muted&&!this.paused&&!this.musicFinished&&!prefs.musicMuted&&prefs.musicVolume>0)this.music?.start();}).catch(()=>{});
    } catch {this.stop();}
  }
  setMuted(muted:boolean):void {
    this.muted=muted;
    try {localStorage.setItem(KEY,String(muted));} catch {/* Gameplay still works. */}
    if(muted) this.silence(); else this.unlock();
  }
  /** The battle switch silences effects and music. A later gesture must not bring the music back. */
  private silence():void {
    this.music?.stop();
    if(this.musicBus)this.musicBus.gain.value=0;
    if(this.master)this.master.gain.value=0;
    this.stop();
  }
  setPaused(paused:boolean):void {
    this.paused=paused;
    if(paused) {this.music?.stop();this.stop();if(this.ctx?.state==='running')void this.ctx.suspend().catch(()=>{});}
    else this.unlock();
  }
  stop():void {
    for(const osc of this.voices) {try {osc.stop();osc.disconnect();} catch {/* Already finished. */}}
    this.voices.clear();
  }
  play(cue:SoundCue):void {
    if(this.muted||this.paused||this.ctx?.state!=='running'||!this.master) return;
    const important=cue==='won'||cue==='lost';
    if(important)this.stop();
    if(!important&&(this.voices.size>24||this.ctx.currentTime-this.lastPlayedAt<.055)) return;
    this.lastPlayedAt=this.ctx.currentTime;
    try {
      const voices=synthesizeCue(this.ctx,this.master,cue);
      for(const osc of voices) {this.voices.add(osc);osc.addEventListener('ended',()=>this.voices.delete(osc),{once:true});}
      this.played++;this.lastCue=cue;
    } catch {this.stop();}
  }
  newEncounter():void {this.musicFinished=false;this.music?.stop();this.track=nextMusicTrack();this.trackChosen=true;if(this.ctx&&this.musicBus)this.music=new MusicPlayer(this.ctx,this.musicBus,this.track);}
  finishEncounter():void {this.musicFinished=true;this.music?.stop();}
  dispose():void {
    this.paused=true;this.music?.stop();this.stop();
    this.master?.disconnect();this.musicBus?.disconnect();
    if(!this.contextProvider&&this.ctx&&this.ctx.state!=='closed')void this.ctx.close().catch(()=>{});
    this.ctx=null;this.master=null;this.available=false;
  }
  snapshot() {return {muted:this.muted,paused:this.paused,supported:this.available,state:this.ctx?.state??'uninitialized',voices:this.voices.size,played:this.played,lastCue:this.lastCue,musicGain:this.musicBus?.gain.value??0,musicTrack:MUSIC_TRACKS[this.track]!.id,preferences:readAudioPreferences()};}
}
