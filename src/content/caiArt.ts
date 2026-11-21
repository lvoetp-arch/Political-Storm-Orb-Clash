import { GAME_IMAGES } from './gameImages';

/** C006 preview bundle. Text and gameplay are independent of these no-text files. */
export const CAI_ART={
 pointing:GAME_IMAGES.cai.pointing,
 actions:GAME_IMAGES.cai.actions,
 expressions:GAME_IMAGES.cai.expressions,
 props:GAME_IMAGES.cai.props,
 background:GAME_IMAGES.cai.office,
 mountain:GAME_IMAGES.cai.mountain,
 crowd:GAME_IMAGES.cai.crowd,
 arrows:GAME_IMAGES.cai.arrows,
} as const;
export const CAI_DIALOGUE={
 idle:'冷靜布局，團結向前。',
 cat:'我們很好，別亂造謠。',
 ice:'先吃碗粉圓冰，再把節奏找回來。',
 hike:'山會告訴我們答案。',
 captain:'台灣隊，出發！',
} as const;
