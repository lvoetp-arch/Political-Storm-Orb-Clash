import type { PlayerId } from './playerRoster';
/** Local playtest values, not approved final balance. */
export const ABILITY_TUNING={specialtyBonus:.25,convertCount:4,healRatio:.20,wardReduction:.30,cleanseCount:3} as const;
export const PLAYER_ABILITIES={
 voice:{name:'議場風暴',cooldown:4,description:'將最多 4 顆其他攻擊珠轉為宣傳珠，保留回復與障礙。',effect:'convert',target:'FIRE'},
 knowledge:{name:'論述整理',cooldown:4,description:'將盤面上最多 4 顆攻擊珠轉化為水珠，保留回復與障礙。',effect:'convert',target:'WATER'},
 participation:{name:'群眾應援',cooldown:5,description:'立即回復隊伍血量上限的 20%；滿血時不消耗技能。',effect:'heal'},
 procedure:{name:'市政防線',cooldown:5,description:'下次敵方行動結束前，普攻、技能及反擊傷害降低 30%。',effect:'ward'},
 oversight:{name:'王冠整備',cooldown:4,description:'清除縮時、英文遮蔽，並將最多 3 顆障礙轉為監督珠。',effect:'cleanse'},
 promise:{name:'承諾直球',cooldown:4,description:'將最多 4 顆其他攻擊珠轉為法務珠，保留回復與障礙；放手後才結算。',effect:'convert',target:'LIGHT'},
 rally:{name:'隊長應援',cooldown:4,description:'將最多 4 顆其他攻擊珠轉為動員珠，保留回復與障礙；放手後才結算。',effect:'convert',target:'WOOD'},
} as const satisfies Record<PlayerId,{name:string;cooldown:number;description:string;effect:string;target?:string}>;
