/** User adjustment relative to 0587721: music +15 dB, effects +10 dB; slider proportions unchanged. */
export const AUDIO_MIX={music:.32*10**(15/20),effects:.42*10**(10/20)} as const;
/** File BGM is already mastered, so the slider boost stops at full scale. */
export function musicBusGain(volume:number):number{return Math.min(1,AUDIO_MIX.music*volume);}
