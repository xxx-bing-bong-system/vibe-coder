export class RNG {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0 || 1;
  }

  get seed(): number {
    return this.state;
  }

  next(): number {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  int(min: number, maxInclusive: number): number {
    return Math.floor(this.next() * (maxInclusive - min + 1)) + min;
  }

  float(min: number, max: number): number {
    return this.next() * (max - min) + min;
  }

  pick<T>(arr: readonly T[]): T {
    if (arr.length === 0) throw new Error('RNG.pick: empty array');
    return arr[Math.floor(this.next() * arr.length)]!;
  }

  weighted<T>(entries: ReadonlyArray<{ value: T; weight: number }>): T {
    if (entries.length === 0) throw new Error('RNG.weighted: empty entries');
    let total = 0;
    for (const e of entries) total += e.weight;
    if (total <= 0) throw new Error('RNG.weighted: non-positive total weight');
    let r = this.next() * total;
    for (const e of entries) {
      r -= e.weight;
      if (r <= 0) return e.value;
    }
    return entries[entries.length - 1]!.value;
  }

  roll(percent: number): boolean {
    return this.next() * 100 < percent;
  }

  chance(prob: number): boolean {
    return this.next() < prob;
  }
}

export function randomSeed(): number {
  return (Math.random() * 0xffffffff) >>> 0;
}
