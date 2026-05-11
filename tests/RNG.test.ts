import { describe, expect, it } from 'vitest';
import { RNG } from '../src/systems/RNG';

describe('RNG', () => {
  it('is deterministic for a given seed', () => {
    const a = new RNG(12345);
    const b = new RNG(12345);
    for (let i = 0; i < 100; i++) {
      expect(a.next()).toBe(b.next());
    }
  });

  it('produces different streams for different seeds', () => {
    const a = new RNG(1);
    const b = new RNG(2);
    let same = 0;
    for (let i = 0; i < 50; i++) {
      if (a.next() === b.next()) same += 1;
    }
    expect(same).toBeLessThan(5);
  });

  it('int returns within bounds', () => {
    const r = new RNG(99);
    for (let i = 0; i < 1000; i++) {
      const v = r.int(3, 7);
      expect(v).toBeGreaterThanOrEqual(3);
      expect(v).toBeLessThanOrEqual(7);
    }
  });

  it('weighted distribution roughly matches weights', () => {
    const r = new RNG(42);
    const counts: Record<string, number> = { a: 0, b: 0, c: 0 };
    for (let i = 0; i < 10000; i++) {
      const v = r.weighted([
        { value: 'a', weight: 70 },
        { value: 'b', weight: 20 },
        { value: 'c', weight: 10 },
      ]);
      counts[v]! += 1;
    }
    expect(counts.a! / 10000).toBeGreaterThan(0.65);
    expect(counts.a! / 10000).toBeLessThan(0.75);
    expect(counts.b! / 10000).toBeGreaterThan(0.16);
    expect(counts.b! / 10000).toBeLessThan(0.24);
    expect(counts.c! / 10000).toBeGreaterThan(0.07);
    expect(counts.c! / 10000).toBeLessThan(0.13);
  });

  it('roll percent', () => {
    const r = new RNG(7);
    let hits = 0;
    for (let i = 0; i < 10000; i++) {
      if (r.roll(25)) hits += 1;
    }
    expect(hits / 10000).toBeGreaterThan(0.22);
    expect(hits / 10000).toBeLessThan(0.28);
  });

  it('pick throws on empty array', () => {
    const r = new RNG(1);
    expect(() => r.pick([])).toThrow();
  });
});
