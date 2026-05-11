import { BALANCE } from '../config/balance';
import { isGodMode } from './GodMode';
import { RNG } from './RNG';

export type BattleAction =
  | { kind: 'Code' }
  | { kind: 'ShipIt' }
  | { kind: 'Flee' };

export interface BattleSide {
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  name: string;
}

export interface BattleState {
  player: BattleSide;
  enemy: BattleSide;
  turn: number;
  over: boolean;
  result?: 'win' | 'lose' | 'flee';
}

export type BattleEvent =
  | { kind: 'log'; text: string }
  | { kind: 'damage'; target: 'player' | 'enemy'; amount: number }
  | { kind: 'miss'; target: 'player' | 'enemy' }
  | { kind: 'crit'; target: 'player' | 'enemy' }
  | { kind: 'self-damage'; amount: number }
  | { kind: 'end'; result: 'win' | 'lose' | 'flee' };

export interface ResolveResult {
  state: BattleState;
  events: BattleEvent[];
}

function clampHp(side: BattleSide): void {
  if (side.hp < 0) side.hp = 0;
  if (side.hp > side.maxHp) side.hp = side.maxHp;
}

function applyDamage(target: BattleSide, raw: number, role: 'player' | 'enemy'): number {
  if (isGodMode()) {
    if (role === 'player') {
      return 0;
    }
    target.hp = 0;
    return target.maxHp;
  }
  const dealt = Math.max(1, raw - target.def);
  target.hp -= dealt;
  clampHp(target);
  return dealt;
}

function enemyTurn(state: BattleState, rng: RNG, events: BattleEvent[]): void {
  if (state.over) return;
  if (state.enemy.hp <= 0) return;
  const raw = state.enemy.atk + rng.int(0, 1);
  const dealt = applyDamage(state.player, raw, 'player');
  events.push({ kind: 'damage', target: 'player', amount: dealt });
  events.push({ kind: 'log', text: `${state.enemy.name} attacks for ${dealt}.` });
  if (state.player.hp <= 0) {
    state.over = true;
    state.result = 'lose';
    events.push({ kind: 'end', result: 'lose' });
  }
}

export function resolve(
  state: BattleState,
  action: BattleAction,
  rng: RNG
): ResolveResult {
  if (state.over) return { state, events: [] };

  const events: BattleEvent[] = [];

  if (action.kind === 'Flee') {
    state.over = true;
    state.result = 'flee';
    events.push({ kind: 'log', text: 'u rage-quit. respect.' });
    events.push({ kind: 'end', result: 'flee' });
    return { state, events };
  }

  if (action.kind === 'Code') {
    const raw =
      state.player.atk +
      BALANCE.battle.codeBaseDmg +
      rng.int(0, BALANCE.battle.codeVariance);
    const dealt = applyDamage(state.enemy, raw, 'enemy');
    events.push({ kind: 'damage', target: 'enemy', amount: dealt });
    events.push({ kind: 'log', text: `u ship clean code for ${dealt}.` });
  } else if (action.kind === 'ShipIt') {
    const r = rng.next();
    const cfg = BALANCE.battle.shipIt;
    if (r < cfg.tripleChance) {
      const raw = (state.player.atk + BALANCE.battle.codeBaseDmg) * cfg.tripleMultiplier;
      const dealt = applyDamage(state.enemy, raw, 'enemy');
      events.push({ kind: 'crit', target: 'enemy' });
      events.push({ kind: 'damage', target: 'enemy', amount: dealt });
      events.push({
        kind: 'log',
        text: `users LOVE it. ${dealt} damage. viral on hn.`,
      });
    } else if (r < cfg.tripleChance + cfg.normalChance) {
      const raw = state.player.atk + BALANCE.battle.codeBaseDmg;
      const dealt = applyDamage(state.enemy, raw, 'enemy');
      events.push({ kind: 'damage', target: 'enemy', amount: dealt });
      events.push({ kind: 'log', text: `it ships. ${dealt} damage. mid response.` });
    } else {
      const selfDmg = isGodMode() ? 0 : cfg.selfDmgAmount;
      state.player.hp -= selfDmg;
      clampHp(state.player);
      events.push({ kind: 'self-damage', amount: selfDmg });
      events.push({ kind: 'log', text: `prod is down. -${selfDmg} hp.` });
      if (state.player.hp <= 0) {
        state.over = true;
        state.result = 'lose';
        events.push({ kind: 'end', result: 'lose' });
        return { state, events };
      }
    }
  }

  if (state.enemy.hp <= 0) {
    state.over = true;
    state.result = 'win';
    events.push({ kind: 'log', text: `${state.enemy.name} fixed.` });
    events.push({ kind: 'end', result: 'win' });
    return { state, events };
  }

  enemyTurn(state, rng, events);
  state.turn += 1;
  return { state, events };
}
