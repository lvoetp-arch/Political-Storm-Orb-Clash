import type { PlayerId } from './playerRoster';
/** Local playtest values, not approved final balance. */
export const ABILITY_TUNING={specialtyBonus:.25,convertCount:4,healRatio:.20,wardReduction:.30,cleanseCount:3} as const;
export const PLAYER_ABILITIES={
 voice:{name:'議場風暴',cooldown:4,description:'將最多 4 顆其他攻擊珠轉為宣傳珠，保留回復與障礙。',effect:'convert',target:'FIRE'},
 knowledge:{name:'論述整理',cooldown:4,description:'將最多 4 顆其他攻擊珠轉為論述珠，保留回復與障礙。',effect:'convert',target:'WATER'},
 participation:{name:'群眾應援',cooldown:5,description:'回復共享血量上限的 20%；滿血時不消耗技能。',effect:'heal'},
 procedure:{name:'市政防線',cooldown:5,description:'下次敵方行動結束前，普攻、技能及反擊傷害降低 30%。',effect:'ward'},
 oversight:{name:'王冠整備',cooldown:4,description:'清除縮時、英文遮蔽，並將最多 3 顆障礙轉為監督珠。',effect:'cleanse'},
 promise:{name:'承諾直球',cooldown:4,description:'將最多 4 顆其他攻擊珠轉為法務珠，保留回復與障礙；放手後才結算。',effect:'convert',target:'LIGHT'},
 rally:{name:'隊長應援',cooldown:4,description:'將最多 4 顆其他攻擊珠轉為動員珠，保留回復與障礙；放手後才結算。',effect:'convert',target:'WOOD'},
 pages:{name:'一頁一頁翻給你看',cooldown:4,description:'撕掉盤面鎖定標籤，並將最多 4 顆干擾珠變成木珠。',effect:'pages'},
 soccer:{name:'石虎足球・逆轉絕殺球',cooldown:5,description:'回復共享血量上限的 20%，並讓木珠與心珠大量落下；放手後才結算。',effect:'soccer'},
 cores:{name:'黃芯世上苦人多',cooldown:4,description:'把盤上所有干擾珠轉成光珠，接下來 2 回合心珠治療 ×1.5。',effect:'cores'},
 mind:{name:'單純的心，複雜的腦',cooldown:5,description:'回復共享血量上限的 20%，撕掉鎖定，並給 1 回合 5 秒自由排珠。',effect:'mind'},
} as const satisfies Record<PlayerId,{name:string;cooldown:number;description:string;effect:string;target?:string}>;
