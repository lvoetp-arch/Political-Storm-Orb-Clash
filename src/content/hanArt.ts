import {GAME_IMAGES} from './gameImages';

/** C008 preview bundle. Dialogue is drawn by the game, not baked into these files. */
export const HAN_ART={
  rally:GAME_IMAGES.han.rally,
  hall:GAME_IMAGES.han.hall,
  background:GAME_IMAGES.han.plaza,
  chamber:GAME_IMAGES.han.chamber,
  actions:GAME_IMAGES.han.actions,
  expressions:GAME_IMAGES.han.expressions,
  props:GAME_IMAGES.han.props,
} as const;

export const HAN_DIALOGUE={
  idle:'一碗滷肉飯，先吃。',
  hall:'委員請就座。',
  bottle:'礦泉水配滷肉飯。',
  moon:'月亮出來了。',
  knee:'用膝蓋走路。',
  fortune:'發大財！',
  shift:'江湖完了，現在進議場。',
  gavel:'氣氛融洽點。',
  ambush:'你是不是來亂的？',
  ink:'君子務本。',
  bull:'一寸光陰一寸金。',
} as const;

/** Idle copy stays up between moves. Each skill replaces it only while that move is playing. */
export function hanQuote(phase:1|2,action:string):string {
  switch(action){
    case 'shift':return HAN_DIALOGUE.shift;
    case 'normal':return phase===2?HAN_DIALOGUE.gavel:HAN_DIALOGUE.bottle;
    case 'moon':return HAN_DIALOGUE.moon;
    case 'knee':return HAN_DIALOGUE.knee;
    case 'fortune':return HAN_DIALOGUE.fortune;
    case 'ambush':return HAN_DIALOGUE.ambush;
    case 'ink':return HAN_DIALOGUE.ink;
    case 'bull':return HAN_DIALOGUE.bull;
    default:return phase===2?HAN_DIALOGUE.hall:HAN_DIALOGUE.idle;
  }
}
