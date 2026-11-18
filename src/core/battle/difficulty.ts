/** Local-test balance only. Normal preserves the previously tested encounter values. */
export const DIFFICULTIES = {
  easy: { name: '簡單', hp: .7, damage: .65, description: '較低敵方血量與傷害，輕鬆熟悉招式。' },
  normal: { name: '一般', hp: 1, damage: 1, description: '原有攻防節奏，掌握轉珠與出招時機。' },
  hard: { name: '困難', hp: 1.25, damage: 1.3, description: '更厚的血量、更強的攻勢，考驗連擊規劃。' },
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
