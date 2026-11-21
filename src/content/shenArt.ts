import { GAME_IMAGES } from './gameImages';

/** Pixel crops of the supplied skill tables. Portraits stay on their existing files. */
export const SHEN_SKILL_ART = GAME_IMAGES.shen.skills;

export const SHEN_LINES = {
  1: {
    normal: '「我們先把法條跟邏輯定義清楚，一條一條來檢視！」',
    counter: '「我們不做一堵牆，問A的時候，會回答A+++++！」',
    english: '「今天的問題都很 light，大家放輕鬆一點！」',
    meme: '「我終於學會年輕人的流行語了……他好壞！嘟嘟嘟！」',
  },
  2: {
    normal: '「是同一批人沒錯，因為都是台灣人，一群台灣人跟著走！」',
    counter: '「市民想聽的是具體解方，不是重複長官講過的話，我直接回答A+++++！」',
    english: '「這個其實很 light，我們用國際標準來看看就清楚了！」',
    ocean: '「台北大洋流啟動！匯聚所有市民的力量，一起航向更好的台北！」',
  },
  ally: {
    knowledge: '「重點我幫大家畫好了，直接看結論！」',
    participation: '「謝謝現場每一位站出來的朋友，我們繼續往前走！」',
  },
  transition: '「我本來就不是以外表取勝——對手可能比我帥，但論能力我不會輸！」',
} as const;

export type ShenSkillKey = keyof typeof SHEN_SKILL_ART;
