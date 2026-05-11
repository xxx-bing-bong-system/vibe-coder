import { describe, expect, it } from 'vitest';
import { rollLoot } from '../src/systems/LootSystem';
import { RNG } from '../src/systems/RNG';
import { EPIC_PLUS } from '../src/types/loot';

describe('LootSystem', () => {
  it('returns the requested number of items', () => {
    const rng = new RNG(101);
    const out = rollLoot('bug_drops', { pityCount: 0 }, rng, 5);
    expect(out.result.items).toHaveLength(5);
  });

  it('forces an Epic+ drop when pity threshold is hit', () => {
    const rng = new RNG(7);
    const out = rollLoot('bug_drops', { pityCount: 999 }, rng, 1);
    expect(out.result.pityTriggered).toBe(true);
    expect(EPIC_PLUS).toContain(out.result.items[0]!.rarity);
    expect(out.newPityCount).toBe(0);
  });

  it('resets pity counter when an Epic+ drops naturally', () => {
    // seed-tuned; if RNG impl changes this might need a different seed
    let rng = new RNG(1);
    let pity = 0;
    let foundReset = false;
    for (let i = 0; i < 5000 && !foundReset; i++) {
      const out = rollLoot('bug_drops', { pityCount: pity }, rng, 1);
      if (EPIC_PLUS.includes(out.result.items[0]!.rarity)) {
        foundReset = out.newPityCount === 0;
        break;
      }
      pity = out.newPityCount;
    }
    expect(foundReset).toBe(true);
    rng; // silence linter
  });

  it('non-pity rolls usually return junk/common (the joke)', () => {
    const rng = new RNG(3);
    let lowTier = 0;
    const N = 2000;
    for (let i = 0; i < N; i++) {
      const out = rollLoot('bug_drops', { pityCount: 0 }, rng, 1);
      const r = out.result.items[0]!.rarity;
      if (r === 'Trash' || r === 'Common' || r === 'Uncommon') lowTier += 1;
    }
    expect(lowTier / N).toBeGreaterThan(0.9);
  });

  it('throws on unknown table id', () => {
    const rng = new RNG(1);
    expect(() => rollLoot('does_not_exist', { pityCount: 0 }, rng, 1)).toThrow();
  });
});
