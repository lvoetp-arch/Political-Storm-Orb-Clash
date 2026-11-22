import {GAME_IMAGES} from './gameImages';

/** C007 preview bundle. Dialogue is drawn by the game, not baked into these files. */
export const MIAO_ART={
  inquiry:GAME_IMAGES.miao.inquiry,
  stream:GAME_IMAGES.miao.stream,
  actions:GAME_IMAGES.miao.actions,
  props:GAME_IMAGES.miao.props,
  background:GAME_IMAGES.miao.chamber,
  streamRoom:GAME_IMAGES.miao.streamRoom,
} as const;

export const MIAO_DIALOGUE={
  idle:'這一題，你來答。',
  live:'今晚開播。',
  math:'1加1等於多少？',
  stamp:'這份，退件！',
  audit:'放大鏡拿來。',
  formula:'照格式填進去。',
  lecture:'坐好，聽我講。',
  leopard:'15號，上場。',
  applause:'給他掌聲。',
  google:'全部排好。',
  shift:'議會下班了。',
} as const;

/** Idle copy stays up between moves. Each skill replaces it only while that move is playing. */
export function miaoQuote(phase:1|2,action:string):string {
 switch(action){
  case 'shift':return MIAO_DIALOGUE.shift;
  case 'normal':return phase===2?MIAO_DIALOGUE.lecture:MIAO_DIALOGUE.math;
  case 'stamp':return MIAO_DIALOGUE.stamp;
  case 'audit':return MIAO_DIALOGUE.audit;
  case 'formula':return MIAO_DIALOGUE.formula;
  case 'leopard':return MIAO_DIALOGUE.leopard;
  case 'applause':return MIAO_DIALOGUE.applause;
  case 'google':return MIAO_DIALOGUE.google;
  default:return phase===2?MIAO_DIALOGUE.live:MIAO_DIALOGUE.idle;
 }
}
