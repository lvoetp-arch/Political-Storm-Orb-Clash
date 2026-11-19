import {playerPortraitLayer} from './playerPortrait';
import {PLAYER_ABILITIES} from '../content/playerAbilities';
import { PLAYER_ROSTER, PLAYER_IDS, playerMember } from '../content/playerRoster';
import { TEAM_SIZE, validTeam, toggleMember } from '../core/team/selection';
import { CIVIC_DESIGNS } from '../orbs/civicDesign';
import './teamSelection.css';
export function mountTeamSelection(host:HTMLElement,options:{selected:readonly string[];opponent:string;difficulty:string;onChange:(members:string[])=>void;onStart:(members:string[])=>void;onBack:()=>void}):()=>void{
 let selected=options.selected.filter(id=>PLAYER_IDS.includes(id));
 const shell=document.createElement('main');shell.className='team-screen';
 shell.innerHTML=`<header class="team-header"><button type="button" class="team-back">← 選擇對手</button><span class="team-brand">✦ STORM ALLIANCE</span></header><div class="team-intro"><p class="eyebrow">群星集結 · 三人出戰</p><h1 tabindex="-1">集結你的夢幻陣容</h1><p class="team-encounter"></p></div><section aria-label="出戰三人"><div class="team-slots"></div><p class="team-progress" role="status" aria-live="polite"></p></section><div class="team-roster-heading"><h2>選擇出戰造型</h2><span>${PLAYER_ROSTER.length} 種造型 · 左右滑動 ↔</span></div><section class="team-roster" aria-label="全部可用隊員"></section><p class="team-rules">所有造型直接開放 · 三人共享血量 · 專長 +25%<br>五色皆可攻擊，每位隊友皆有專屬主動技。</p><div class="team-actions"><p class="team-notice" role="status"></p><button class="primary team-start" type="button">集結出戰 <span aria-hidden="true">✦</span></button></div>`;
 host.append(shell);shell.querySelector('.team-encounter')!.textContent=`${options.opponent} · ${options.difficulty}`;
 const change=()=>{options.onChange([...selected]);render();};
 const imageFor=playerPortraitLayer;
 const render=()=>{
  const slots=shell.querySelector('.team-slots')!;slots.replaceChildren();
  for(let i=0;i<TEAM_SIZE;i++){
   const id=selected[i],slot=document.createElement('button');slot.type='button';slot.className='team-slot';
   if(id){const member=playerMember(id);slot.style.setProperty('--member-color',member.color);slot.setAttribute('aria-label',`移除第 ${i+1} 位 ${member.name}・${member.variant}`);slot.style.setProperty("--scene",`url("${member.background}")`);slot.append(imageFor(id));const label=document.createElement('span');label.textContent=`${member.name} ×`;const variant=document.createElement('small');variant.textContent=member.variant;label.append(variant);slot.append(label);slot.addEventListener('click',()=>{selected=selected.filter((_,index)=>index!==i);change();});}
   else{slot.disabled=true;slot.innerHTML=`<b>${["Ⅰ","Ⅱ","Ⅲ"][i]}</b><span>＋ 選擇隊友</span>`;slot.setAttribute('aria-label',`第 ${i+1} 位待選擇`);}slots.append(slot);
  }
  shell.querySelector('.team-progress')!.textContent=selected.length===TEAM_SIZE?'✦ 三人集結完成 · 準備掀起風暴':`出戰席位 ${selected.length} / ${TEAM_SIZE} · 點擊角色卡加入`;
  const roster=shell.querySelector('.team-roster')!;const scrollLeft=roster.scrollLeft;roster.replaceChildren();
  for(const member of PLAYER_ROSTER){
   const button=document.createElement('button');button.type='button';button.className='team-member';button.dataset.member=member.id;button.style.setProperty('--member-color',member.color);button.setAttribute('aria-pressed',String(selected.includes(member.id)));button.setAttribute('aria-label',`選擇${member.name}・${member.variant}`);button.style.setProperty('--scene',`url("${member.background}")`);
   button.disabled=selected.length===TEAM_SIZE&&!selected.includes(member.id);
   const copy=document.createElement('span');copy.className='team-member-copy';const title=document.createElement('strong');title.textContent=member.name;const variant=document.createElement("em");variant.textContent=member.variant;const sub=document.createElement('small');sub.textContent=`${CIVIC_DESIGNS[member.kind].label} +25%`;const skill=document.createElement('small');skill.textContent=`${PLAYER_ABILITIES[member.id].name} · CD ${PLAYER_ABILITIES[member.id].cooldown}`;button.title=PLAYER_ABILITIES[member.id].description;copy.append(variant,title,sub,skill);
   const check=document.createElement('span');check.className='team-member-check';check.textContent=selected.includes(member.id)?'✓ 已出戰':'＋ 加入陣容';check.setAttribute('aria-hidden','true');
   button.append(imageFor(member.id,true),copy,check);button.addEventListener('click',()=>{selected=toggleMember(selected,member.id,PLAYER_IDS);change();shell.querySelector<HTMLButtonElement>(`[data-member="${member.id}"]`)?.focus({preventScroll:true});});roster.append(button);
  }
  roster.scrollLeft=scrollLeft;
  (shell.querySelector('.team-start') as HTMLButtonElement).disabled=!validTeam(selected,PLAYER_IDS);
 };
 shell.querySelector('.team-start')!.addEventListener('click',()=>{if(validTeam(selected,PLAYER_IDS))options.onStart([...selected]);});
 shell.querySelector('.team-back')!.addEventListener('click',options.onBack);render();shell.querySelector<HTMLElement>('h1')!.focus({preventScroll:true});
 return ()=>shell.remove();
}
