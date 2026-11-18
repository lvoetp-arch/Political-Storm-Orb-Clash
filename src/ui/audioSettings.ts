import {readAudioPreferences,saveAudioPreferences} from '../audio/music';
/** Settings before an encounter; no modal interruption of battle. */
export function mountAudioSettings(host:HTMLElement):void{
 const prefs=readAudioPreferences(),details=document.createElement('details');details.className='audio-settings';
 const summary=document.createElement('summary');summary.textContent='聲音設定';details.append(summary);
 Object.assign(details.style,{position:'absolute',zIndex:'20',right:'12px',top:'12px',padding:'10px',maxWidth:'calc(100vw - 24px)',color:'#26364c',background:'#fff9ed',border:'1px solid #c8a860',borderRadius:'12px'});
 for(const [key,label] of [['musicVolume','背景音樂'],['effectsVolume','戰鬥音效']] as const){
  const row=document.createElement('label');row.style.display='block';row.style.margin='12px 0';
  const input=document.createElement('input');input.type='range';input.min='0';input.max='1';input.step='.05';input.value=String(prefs[key]);input.setAttribute('aria-label',`${label}音量`);
  const number=document.createElement('span');number.textContent=` ${Math.round(prefs[key]*100)}%`;
  input.addEventListener('input',()=>{prefs[key]=Number(input.value);number.textContent=` ${Math.round(prefs[key]*100)}%`;saveAudioPreferences(prefs);window.dispatchEvent(new Event('game:audio-preferences')); });
  row.append(label,' ',input,number);details.append(row);
 }
 const row=document.createElement('label'),mute=document.createElement('input');mute.type='checkbox';mute.checked=prefs.musicMuted;
 mute.addEventListener('change',()=>{prefs.musicMuted=mute.checked;saveAudioPreferences(prefs);window.dispatchEvent(new Event('game:audio-preferences')); });row.append(mute,' 背景音樂靜音');details.append(row);
 const note=document.createElement('small');note.textContent='音樂音量立即套用；首頁為原創熱血合成曲。戰鬥上方音效鍵獨立控制音效。';details.append(document.createElement('br'),note);
 const version=document.createElement('small');version.textContent=`版本 ${import.meta.env.VITE_BUILD_REVISION??'dev'}`;version.style.display='block';details.append(version);host.append(details);
}
