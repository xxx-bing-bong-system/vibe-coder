import type { LootTable } from '../types/loot';

// Weights are intentionally absurd (mythic + 404 + NFT make up <0.5% combined).
// That is the joke.
export const LOOT_TABLES: Record<string, LootTable> = {
  bug_drops: {
    id: 'bug_drops',
    pityThreshold: 8,
    entries: [
      { itemId: 'empty_promise', rarity: 'Trash', weight: 350 },
      { itemId: 'stale_meme', rarity: 'Trash', weight: 300 },
      { itemId: 'cold_brew', rarity: 'Common', weight: 180 },
      { itemId: 'rubber_duck', rarity: 'Common', weight: 100 },
      { itemId: 'mech_keeb', rarity: 'Uncommon', weight: 50 },
      { itemId: 'ergonomic_chair', rarity: 'Rare', weight: 15 },
      { itemId: 'monitor_curved', rarity: 'Epic', weight: 4 },
      { itemId: 'copilot_sub', rarity: 'Legendary', weight: 0.8 },
      { itemId: 'series_a_term_sheet', rarity: 'Mythic', weight: 0.15 },
      { itemId: 'oncall_pager', rarity: 'Cursed', weight: 0.04 },
      { itemId: 'missing_dep', rarity: '404', weight: 0.008 },
      { itemId: 'bored_dev', rarity: 'NFT', weight: 0.002 },
    ],
  },
};
