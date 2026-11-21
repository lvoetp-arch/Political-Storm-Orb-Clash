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
  { id: 'wen', name: CHARACTER_NAMES.wen, tag: '承諾攻防', title: '敢問，也敢認帳',
    intro: '破解承諾挑戰讓對手撤盾；拆除禮物，留意行李箱換珠與最後防線。',
    features: ['承諾挑戰', '送禮障礙', '行李箱換珠', '最後防線'], phases: ['議場・承諾攻防'],
    portrait: GAME_IMAGES.wen.question,
    background: GAME_IMAGES.wen.chamber, accent: '#f3ba66',
  },
  { id: 'miao', name: CHARACTER_NAMES.miao, tag: '質詢與補課', title: '把政治變成課堂',
    intro: '先拆質詢主場的標價與退件，再進深夜直播。留意 35 分鐘回血、石虎亂盤，以及搜尋必殺。',
    features: ['真實數學題', '退件反擊', '標價鎖定', '同場雙階段'], phases: ['西裝・議會質詢', '便服・深夜直播'],
    portrait: GAME_IMAGES.miao.inquiry,
    background: GAME_IMAGES.miao.chamber, accent: '#b388ff',
  },
  { id: 'cai', name: CHARACTER_NAMES.cai, tag: '隊長指揮', title: '冷靜布局，團結向前',
    intro: '拆穿控場論述，留意爬山強化、貓奴回血、粉圓冰改心珠，以及台灣隊長的預告強攻。',
    features: ['爬山強化', '貓奴回血', '粉圓冰改心珠', '隊長強攻'], phases: ['隊長指揮廳'],
    portrait: GAME_IMAGES.cai.pointing,
    background: GAME_IMAGES.cai.office, accent: '#4ec6a6',
  },
  { id: 'han', name: CHARACTER_NAMES.han, tag: '造勢與議事', title: '庶民造勢，進了議場',
    intro: '先拆造勢場的月亮與元寶，再進議事殿堂。留意受擊反擊、全場封印，以及老牛洗牌。',
    features: ['月亮清障', '元寶回血', '受擊反擊', '同場雙階段'], phases: ['捲袖・庶民造勢', '西裝・國會殿堂'],
    portrait: GAME_IMAGES.han.rally,
    background: GAME_IMAGES.han.plaza, accent: '#f0b429',
  },
] as const;
export function encounter(id: StageId) { return ENCOUNTERS.find(item => item.id === id)!; }
export function parseStage(value: string | null): StageId {
  return value === 'chiang' || value === 'shen' || value === 'wen' || value === 'cai' || value === 'miao' || value === 'han' ? value : 'xu';
}
