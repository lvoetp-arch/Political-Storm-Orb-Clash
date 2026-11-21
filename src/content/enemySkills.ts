import type {EnemyAction,StageId} from '../core/battle/round';
export const ENEMY_CONFIG_VERSION='enemy-library-v1';
export type EnemySkill={action:Exclude<EnemyAction,'none'>;weight:number;cooldown:number;earliest:number};
const normal:EnemySkill={action:'normal',weight:6,cooldown:0,earliest:1};
const skill=(action:EnemySkill['action'],cooldown:number,earliest:number,weight=2):EnemySkill=>({action,weight,cooldown,earliest});
/** Local preview skills already implemented and rendered; no new art or new ability approval implied. */
export const ENEMY_SKILL_POOLS:Record<StageId,Record<1|2,readonly EnemySkill[]>>={
 xu:{1:[normal,skill('defense',3,3),skill('shock',3,4),skill('ultimate',5,6)],2:[]},
 chiang:{1:[normal,skill('heal',4,3),skill('convert',3,3),skill('charge',5,4)],2:[normal,skill('heal',4,3),skill('convert',3,3),skill('charge',4,4)]},
 wen:{1:[normal,skill('vow',3,3),skill('gift',3,3),skill('suitcase',3,4),skill('stand',5,6)],2:[]},
 cai:{1:[normal,skill('hike',3,3),skill('cat',3,3),skill('ice',3,4),skill('captain',5,6)],2:[]},
 miao:{1:[normal,skill('stamp',3,2),skill('audit',3,3),skill('formula',4,4)],2:[normal,skill('leopard',3,2),skill('applause',3,3),skill('google',5,5)]},
 han:{1:[normal,skill('moon',3,2),skill('knee',3,3),skill('fortune',4,4)],2:[normal,skill('ambush',3,2),skill('ink',4,3),skill('bull',5,5)]},
 shen:{1:[normal,skill('counter',3,3),skill('english',3,4)],2:[normal,skill('counter',3,3),skill('english',3,4),skill('ocean',5,5)]},
};
