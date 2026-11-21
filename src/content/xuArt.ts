import { GAME_IMAGES } from './gameImages';

/** C001 battle-only preview. Selection uses the idle game export. No flags or slogans in these files. */
export const XU_ART={
 actions:GAME_IMAGES.xu.actions,
 props:GAME_IMAGES.xu.props,
} as const;
/** Design-sheet game lines, not verified real speech. */
export const XU_DIALOGUE={
 idle:'不服就幹！',
 aerial:'空戰突襲！',
 tissue:'衛生紙護住！',
 badger:'緊咬不放！',
 flute:'問題都好爛？',
} as const;
