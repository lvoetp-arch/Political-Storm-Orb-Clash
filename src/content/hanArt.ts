import {GAME_IMAGES} from './gameImages';

/** C008 preview bundle. Dialogue is drawn by the game, not baked into these files. */
export const HAN_ART={
  rally:GAME_IMAGES.han.rally,
  hall:GAME_IMAGES.han.hall,
  background:GAME_IMAGES.han.plaza,
  actions:GAME_IMAGES.han.actions,
  expressions:GAME_IMAGES.han.expressions,
  props:GAME_IMAGES.han.props,
} as const;

export const HAN_DIALOGUE={
  idle:'一碗滷肉飯，先吃。',
  bottle:'一碗滷肉飯。',
  moon:'月亮出來了。',
  knee:'用膝蓋走路。',
  fortune:'發大財！',
  shift:'江湖完了，現在進議場。',
  gavel:'氣氛融洽點。',
  ambush:'你是不是來亂的？',
  ink:'君子務本。',
  bull:'一寸光陰一寸金。',
} as const;
