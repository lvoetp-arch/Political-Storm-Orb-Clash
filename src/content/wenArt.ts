import { GAME_IMAGES } from './gameImages';

/** C004 preview bundle. Text and gameplay are independent of these no-text files. */
export const WEN_ART={
 question:GAME_IMAGES.wen.question,
 actions:GAME_IMAGES.wen.actions,
 expressions:GAME_IMAGES.wen.expressions,
 props:GAME_IMAGES.wen.props,
 background:GAME_IMAGES.wen.chamber,
} as const;
export const WEN_DIALOGUE={
 idle:'敢問，也敢認帳。',
 suitcase:'行李箱準備好了，這盤珠子打包帶走！',
 fulfilled:'喔，這個問到我的死穴。',
 ultimate:'Over My Dead Body!!',
} as const;
