import { BALANCE } from '../config/balance';
import { ITEMS } from '../data/items';
import { LOOT_TABLES } from '../data/lootTables';
import { EPIC_PLUS, type LootEntry, type LootTable } from '../types/loot';
import type { Item } from '../types/item';
import { RNG } from './RNG';

export interface LootRollResult {
  items: Item[];
  pityTriggered: boolean;
}

export interface LootContext {
  pityCount: number;
}

export interface LootRollOutcome {
  result: LootRollResult;
  newPityCount: number;
}

function getTable(tableId: string): LootTable {
  const table = LOOT_TABLES[tableId];
  if (!table) throw new Error(`Unknown loot table: ${tableId}`);
  return table;
}

function getItem(id: string): Item {
  const item = ITEMS[id];
  if (!item) throw new Error(`Unknown item id: ${id}`);
  return item;
}

function pickEpicPlusEntry(table: LootTable, rng: RNG): LootEntry {
  const epicPlus = table.entries.filter((e) => EPIC_PLUS.includes(e.rarity));
  const pool = epicPlus.length > 0 ? epicPlus : table.entries;
  return rng.weighted(pool.map((e) => ({ value: e, weight: e.weight })));
}

export function rollLoot(
  tableId: string,
  ctx: LootContext,
  rng: RNG,
  rollCount = 1
): LootRollOutcome {
  const table = getTable(tableId);
  const pityThreshold = table.pityThreshold ?? BALANCE.loot.defaultPityThreshold;

  let pity = ctx.pityCount;
  const items: Item[] = [];
  let pityTriggered = false;

  for (let i = 0; i < rollCount; i++) {
    const forcePity = pity >= pityThreshold;
    const entry = forcePity
      ? pickEpicPlusEntry(table, rng)
      : rng.weighted(table.entries.map((e) => ({ value: e, weight: e.weight })));

    items.push(getItem(entry.itemId));

    if (EPIC_PLUS.includes(entry.rarity)) {
      pity = 0;
      if (forcePity) pityTriggered = true;
    } else {
      pity += 1;
    }
  }

  return {
    result: { items, pityTriggered },
    newPityCount: pity,
  };
}
