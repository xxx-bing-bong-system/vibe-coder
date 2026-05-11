import { describe, expect, it } from 'vitest';
import {
  resolve,
  type BattleAction,
  type BattleState,
} from '../src/systems/BattleResolver';
import { RNG } from '../src/systems/RNG';

function freshState(): BattleState {
  return {
    player: { name: 'u', hp: 20, maxHp: 20, atk: 4, def: 1 },
    enemy: { name: 'Bug', hp: 8, maxHp: 8, atk: 2, def: 0 },
    turn: 0,
    over: false,
  };
}

describe('BattleResolver', () => {
  it('Code damages enemy', () => {
    const s = freshState();
    const rng = new RNG(1);
    const before = s.enemy.hp;
    resolve(s, { kind: 'Code' }, rng);
    expect(s.enemy.hp).toBeLessThan(before);
  });

  it('Flee ends battle with flee result', () => {
    const s = freshState();
    const rng = new RNG(1);
    resolve(s, { kind: 'Flee' }, rng);
    expect(s.over).toBe(true);
    expect(s.result).toBe('flee');
  });

  it('ShipIt produces all three outcome categories across many trials', () => {
    let triple = 0;
    let normal = 0;
    let selfDmg = 0;
    const rng = new RNG(99);
    for (let i = 0; i < 4000; i++) {
      const s = freshState();
      const { events } = resolve(s, { kind: 'ShipIt' }, rng);
      const isCrit = events.some((e) => e.kind === 'crit');
      const isSelf = events.some((e) => e.kind === 'self-damage');
      if (isCrit) triple += 1;
      else if (isSelf) selfDmg += 1;
      else normal += 1;
    }
    expect(triple / 4000).toBeGreaterThan(0.28);
    expect(triple / 4000).toBeLessThan(0.42);
    expect(normal / 4000).toBeGreaterThan(0.42);
    expect(normal / 4000).toBeLessThan(0.58);
    expect(selfDmg / 4000).toBeGreaterThan(0.1);
    expect(selfDmg / 4000).toBeLessThan(0.2);
  });

  it('battle ends in win when enemy reaches 0 hp', () => {
    const s = freshState();
    s.enemy.hp = 1;
    const rng = new RNG(1);
    const action: BattleAction = { kind: 'Code' };
    resolve(s, action, rng);
    expect(s.over).toBe(true);
    expect(s.result).toBe('win');
  });

  it('does nothing when state is already over', () => {
    const s = freshState();
    s.over = true;
    s.result = 'flee';
    const rng = new RNG(1);
    const enemyHpBefore = s.enemy.hp;
    const out = resolve(s, { kind: 'Code' }, rng);
    expect(s.enemy.hp).toBe(enemyHpBefore);
    expect(out.events).toHaveLength(0);
  });
});
