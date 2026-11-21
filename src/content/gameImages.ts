/** Runtime URLs for the compressed game set. Masters stay in art/ and must not be imported. */
export const GAME_IMAGES = {
  homeCover: '/assets/game/home/ensemble-cover.webp',
  plaque: '/assets/game/ui/plaque.webp',
  atlas: '/assets/ui/team-and-rail-atlas-v2.png',
  xu: {
    idle: '/assets/game/xu/expression-idle.webp',
    attack: '/assets/game/xu/expression-attack.webp',
    forceful: '/assets/game/xu/expression-forceful.webp',
    body: '/assets/game/xu/idle-body.webp',
    background: '/assets/game/xu/press-storm.webp',
  },
  chiang: {
    suit: '/assets/game/chiang/suit.webp',
    crown: '/assets/game/chiang/crown.webp',
    background: '/assets/game/chiang/civic-press.webp',
    advisor: '/assets/game/chiang/advisor.webp',
  },
  shen: {
    suitPortrait: '/assets/game/shen/legislature-closeup.webp',
    chamber: '/assets/game/shen/legislature-chamber.webp',
    rallySpeaker: '/assets/game/shen/rally-speaker.webp',
    plaza: '/assets/game/shen/rally-plaza.webp',
    ocean: '/assets/game/shen/civic-ocean.webp',
  },
} as const;
