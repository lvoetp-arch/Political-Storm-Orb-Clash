/** Max slider gain: music stays behind feedback even when both sliders are 100%. */
export const AUDIO_MIX={music:.32,effects:.42,duck:.35,attack:.012,release:.2} as const;
/** Hold for the complete cue, then return smoothly. Repeated cues renew the envelope. */
export function duckMusic(ctx:BaseAudioContext,bus:GainNode,level:number,duration:number):void{
 const now=ctx.currentTime,gain=bus.gain;
 if(typeof gain.cancelAndHoldAtTime==='function')gain.cancelAndHoldAtTime(now);
 else {const held=gain.value;gain.cancelScheduledValues(now);gain.setValueAtTime(held,now);}
 gain.linearRampToValueAtTime(level*AUDIO_MIX.duck,now+AUDIO_MIX.attack);
 gain.setValueAtTime(level*AUDIO_MIX.duck,now+Math.max(.05,duration));
 gain.linearRampToValueAtTime(level,now+Math.max(.05,duration)+AUDIO_MIX.release);
}
