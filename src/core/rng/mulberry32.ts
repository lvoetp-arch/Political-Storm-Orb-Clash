export interface Rng {
  next(): number;
  int(maxExclusive: number): number;
  pick<T>(items: readonly T[]): T;
}

export function hashSeed(input: string | number): number {
  if (typeof input === "number") {
    return input >>> 0;
  }
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createMulberry32(seed: string | number): Rng {
  let t = hashSeed(seed);
  const rng: Rng = {
    next() {
      t += 0x6d2b79f5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    },
    int(maxExclusive: number) {
      if (maxExclusive <= 0) {
        throw new Error("rng.int maxExclusive must be > 0");
      }
      return Math.floor(rng.next() * maxExclusive);
    },
    pick<T>(items: readonly T[]): T {
      if (items.length === 0) {
        throw new Error("rng.pick on empty list");
      }
      const item = items[rng.int(items.length)];
      if (item === undefined) {
        throw new Error("rng.pick index out of range");
      }
      return item;
    },
  };
  return rng;
}
