import {GAME_IMAGES} from './gameImages';

/** C007 preview bundle. Dialogue is drawn by the game, not baked into these files. */
export const MIAO_ART={
  inquiry:GAME_IMAGES.miao.inquiry,
  stream:GAME_IMAGES.miao.stream,
  actions:GAME_IMAGES.miao.actions,
  background:GAME_IMAGES.miao.chamber,
} as const;

export const MIAO_DIALOGUE={
  idle:'這一題，你來答。',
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
