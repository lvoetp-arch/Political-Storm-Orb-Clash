import type { StageId } from '../core/battle/round';
import { CHARACTER_NAMES } from './characterNames';
import { GAME_IMAGES } from './gameImages';

/** Existing preview art, not a new asset approval or a playable party roster. */
export const ENCOUNTERS = [
  { id: 'xu', name: CHARACTER_NAMES.xu, tag: '議場攻防', title: '風暴的中心',
    intro: '言語交鋒，攻勢不歇。留意強化與干擾，抓住反攻的空檔。',
    features: ['護盾強化', '障礙干擾', '轉珠限時'], phases: ['戰鬥議場'],
    portrait: GAME_IMAGES.xu.idle,
    background: GAME_IMAGES.xu.background, accent: '#ef95bd',
  },
  { id: 'chiang', name: CHARACTER_NAMES.chiang, tag: '市政攻防', title: '從市政到王冠',
    intro: '「問 A 答 B？這是整體考量！」留意符石轉換與警報蓄力，擊倒西裝主場後，王冠接戰。',
    features: ['問 A 答 B', '蓄力警報', '同場雙階段'], phases: ['西裝・市政發布', '皇冠・王冠主場'],
    portrait: GAME_IMAGES.chiang.suit,
    background: GAME_IMAGES.chiang.background, accent: '#8acaff',
  },
  { id: 'shen', name: CHARACTER_NAMES.shen, tag: '立院與群眾', title: '知識與洋流',
    intro: '先迎戰立院的專業質詢，再進入群眾主場。留意受擊反擊與英文遮蔽，迎接台北大洋流。',
    features: ['反擊防禦', '英文遮蔽', '同場雙階段'], phases: ['西裝・立院質詢', '便服・群眾集會'],
    portrait: GAME_IMAGES.shen.suitPortrait,
    background: GAME_IMAGES.shen.chamber, accent: '#c7a0ff',
  },
] as const;
export function encounter(id: StageId) { return ENCOUNTERS.find(item => item.id === id)!; }
export function parseStage(value: string | null): StageId {
  return value === 'chiang' || value === 'shen' ? value : 'xu';
}
