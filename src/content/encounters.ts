import type { StageId } from '../core/battle/round';
import { CHARACTER_NAMES } from './characterNames';

/** Existing preview art, not a new asset approval or a playable party roster. */
export const ENCOUNTERS = [
  { id: 'xu', name: CHARACTER_NAMES.xu, tag: '議場攻防', title: '風暴的中心',
    intro: '言語交鋒，攻勢不歇。留意強化與干擾，抓住反攻的空檔。',
    features: ['護盾強化', '障礙干擾', '轉珠限時'], phases: ['戰鬥議場'],
    portrait: new URL('../../art/approved/bosses/xu-qiaoxin/C001-expression-idle-master-v001.png', import.meta.url).href,
    background: '/draft/scenes/press-storm-candidate-v3.png', accent: '#ef95bd',
  },
  { id: 'chiang', name: CHARACTER_NAMES.chiang, tag: '市政攻防', title: '從市政到王冠',
    intro: '「問 A 答 B？這是整體考量！」留意符石轉換與警報蓄力，擊倒西裝主場後，王冠接戰。',
    features: ['問 A 答 B', '蓄力警報', '同場雙階段'], phases: ['西裝・市政發布', '皇冠・王冠主場'],
    portrait: '/draft/chiang-wanan/suit-upper-preview.png',
    background: '/draft/chiang-wanan/civic-press-preview.png', accent: '#8acaff',
  },
  { id: 'shen', name: CHARACTER_NAMES.shen, tag: '立院與群眾', title: '知識與洋流',
    intro: '先迎戰立院的專業質詢，再進入群眾主場。留意受擊反擊與英文遮蔽，迎接台北大洋流。',
    features: ['反擊防禦', '英文遮蔽', '同場雙階段'], phases: ['西裝・立院質詢', '便服・群眾集會'],
    portrait: '/draft/shen-boyang/legislature-professional-closeup-v2.png',
    background: '/draft/shen-boyang/legislature-chamber-v1.png', accent: '#c7a0ff',
  },
  { id: 'wen', name: CHARACTER_NAMES.wen, tag: '承諾攻防', title: '敢問，也敢認帳',
    intro: '破解承諾挑戰讓對手撤盾；拆除禮物，留意行李箱換珠與最後防線。',
    features: ['承諾挑戰', '送禮障礙', '行李箱換珠', '最後防線'], phases: ['議場・承諾攻防'],
    portrait: '/draft/wen-shijian/question-v1.png',
    background: '/draft/wen-shijian/chamber-v1.png', accent: '#f3ba66',
  },
  { id: 'cai', name: CHARACTER_NAMES.cai, tag: '隊長指揮', title: '冷靜布局，團結向前',
    intro: '拆穿控場論述，留意爬山強化、貓奴回血、粉圓冰改心珠，以及台灣隊長的預告強攻。',
    features: ['爬山強化', '貓奴回血', '粉圓冰改心珠', '隊長強攻'], phases: ['隊長指揮廳'],
    portrait: '/draft/cai-yingwen/pointing-v1.png',
    background: '/draft/cai-yingwen/office-v1.png', accent: '#4ec6a6',
  },
] as const;
export function encounter(id: StageId) { return ENCOUNTERS.find(item => item.id === id)!; }
export function parseStage(value: string | null): StageId {
  return value === 'chiang' || value === 'shen' || value === 'wen' || value === 'cai' ? value : 'xu';
}
