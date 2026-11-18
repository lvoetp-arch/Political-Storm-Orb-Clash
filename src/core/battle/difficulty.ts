/** Local-test balance only. Normal preserves the previously tested encounter values. */
export const DIFFICULTIES = {
  easy: { name: '簡單', hp: .7, damage: .65, obstacles:2, shortenedMoveMs:4000, enemyHeal:.06, description: '較低血量與傷害、較少障礙，縮時後仍有 4 秒。' },
  normal: { name: '一般', hp: 1, damage: 1, obstacles:3, shortenedMoveMs:3000, enemyHeal:null, description: '原有攻防節奏，掌握轉珠與出招時機。' },
  hard: { name: '困難', hp: 1.25, damage: 1.3, obstacles:4, shortenedMoveMs:2500, enemyHeal:.12, description: '障礙增加、縮時後 2.5 秒，需應對補給與蓄力。' },
} as const;
export type Difficulty = keyof typeof DIFFICULTIES;
export function parseDifficulty(value: string | null): Difficulty {
  return value === 'easy' || value === 'hard' ? value : 'normal';
}
export function difficultyHp(value: number, difficulty: Difficulty): number {
  return Math.floor(value * DIFFICULTIES[difficulty].hp);
}
export function difficultyDamage(value: number, difficulty: Difficulty): number {
  return Math.floor(value * DIFFICULTIES[difficulty].damage);
}
