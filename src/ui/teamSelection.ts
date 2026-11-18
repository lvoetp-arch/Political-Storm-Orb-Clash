import {PLAYER_ABILITIES} from '../content/playerAbilities';
import { PLAYER_ROSTER, PLAYER_IDS, playerMember } from '../content/playerRoster';
import { TEAM_SIZE, validTeam, toggleMember } from '../core/team/selection';
import { CIVIC_DESIGNS } from '../orbs/civicDesign';
import './teamSelection.css';
export function mountTeamSelection(host:HTMLElement,options:{selected:readonly string[];opponent:string;difficulty:string;onChange:(members:string[])=>void;onStart:(members:string[])=>void;onBack:()=>void}):()=>void{
 let selected=options.selected.filter(id=>PLAYER_IDS.includes(id));
 const shell=document.createElement('main');shell.className='team-screen';
 shell.innerHTML=`<header class="team-header"><button type="button" class="team-back">← 選擇對手</button><span>YOUR TEAM</span></header><div class="team-intro"><p class="eyebrow">三人協力 · 自由組隊</p><h1 tabindex="-1">組成你的隊伍</h1><p class="team-encounter"></p></div><section aria-label="出戰三人"><div class="team-slots"></div><p class="team-progress" role="status" aria-live="polite"></p></section><section class="team-roster" aria-label="全部可用隊員"></section><p class="team-rules">所有隊員直接開放。三人共享血量；專長珠傷害 +25%，每人一個主動技能。五色皆可攻擊，回復珠回血。</p><div class="team-actions"><p class="team-notice" role="status"></p><button class="primary team-start" type="button">開始挑戰 ↗</button></div>`;
 host.append(shell);shell.querySelector('.team-encounter')!.textContent=`${options.opponent} · ${options.difficulty}`;
 const change=()=>{options.onChange([...selected]);render();};
 const imageFor=(id:string)=>{
  const member=playerMember(id),image=document.createElement('span');image.className='team-portrait';image.setAttribute('aria-hidden','true');
  // Existing preview atlas crop; its current civic badge is retained on selection cards.
  image.style.backgroundImage='url("/assets/ui/team-and-rail-atlas-v2.png")';
  image.style.backgroundPosition=`${member.cropX/ (941-149)*100}% ${788/(1671-137)*100}%`;
  image.style.backgroundSize=`${941/149*100}% ${1671/137*100}%`;return image;
 };
 const render=()=>{
  const slots=shell.querySelector('.team-slots')!;slots.replaceChildren();
  for(let i=0;i<TEAM_SIZE;i++){
   const id=selected[i],slot=document.createElement('button');slot.type='button';slot.className='team-slot';
   if(id){const member=playerMember(id);slot.style.setProperty('--member-color',member.color);slot.setAttribute('aria-label',`移除第 ${i+1} 位 ${member.name}`);slot.append(imageFor(id));const label=document.createElement('span');label.textContent=`${i+1} · ${member.name} ×`;slot.append(label);slot.addEventListener('click',()=>{selected=selected.filter((_,index)=>index!==i);change();});}
   else{slot.disabled=true;slot.textContent=`${i+1} ＋`;slot.setAttribute('aria-label',`第 ${i+1} 位待選擇`);}slots.append(slot);
  }
  shell.querySelector('.team-progress')!.textContent=selected.length===TEAM_SIZE?'三人到齊，準備出戰':`已選 ${selected.length} / ${TEAM_SIZE} 位隊員`;
  const roster=shell.querySelector('.team-roster')!;roster.replaceChildren();
  for(const member of PLAYER_ROSTER){
   const button=document.createElement('button');button.type='button';button.className='team-member';button.dataset.member=member.id;button.style.setProperty('--member-color',member.color);button.setAttribute('aria-pressed',String(selected.includes(member.id)));button.setAttribute('aria-label',`選擇${member.name}`);
   button.disabled=selected.length===TEAM_SIZE&&!selected.includes(member.id);
   const copy=document.createElement('span');copy.className='team-member-copy';const title=document.createElement('strong');title.textContent=member.name;const sub=document.createElement('small');sub.textContent=`${CIVIC_DESIGNS[member.kind].label} +25%`;const skill=document.createElement('small');skill.textContent=`${PLAYER_ABILITIES[member.id].name} · CD ${PLAYER_ABILITIES[member.id].cooldown}`;button.title=PLAYER_ABILITIES[member.id].description;copy.append(title,sub,skill);
   const check=document.createElement('span');check.className='team-member-check';check.textContent=selected.includes(member.id)?'✓':'＋';check.setAttribute('aria-hidden','true');
   button.append(imageFor(member.id),copy,check);button.addEventListener('click',()=>{selected=toggleMember(selected,member.id,PLAYER_IDS);change();shell.querySelector<HTMLButtonElement>(`[data-member="${member.id}"]`)?.focus({preventScroll:true});});roster.append(button);
  }
  (shell.querySelector('.team-start') as HTMLButtonElement).disabled=!validTeam(selected,PLAYER_IDS);
 };
 shell.querySelector('.team-start')!.addEventListener('click',()=>{if(validTeam(selected,PLAYER_IDS))options.onStart([...selected]);});
 shell.querySelector('.team-back')!.addEventListener('click',options.onBack);render();shell.querySelector<HTMLElement>('h1')!.focus({preventScroll:true});
 return ()=>shell.remove();
}
