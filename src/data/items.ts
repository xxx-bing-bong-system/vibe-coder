import type { Item } from '../types/item';

export const ITEMS: Record<string, Item> = {
  // Trash
  empty_promise: {
    id: 'empty_promise',
    name: 'Empty Promise',
    rarity: 'Trash',
    kind: 'junk',
    flavor: 'never resolves. never rejects.',
    sellPrice: 1,
    stackable: true,
  },
  stale_meme: {
    id: 'stale_meme',
    name: 'Stale Meme',
    rarity: 'Trash',
    kind: 'junk',
    flavor: 'pepega from 2017.',
    sellPrice: 1,
    stackable: true,
  },

  // Common
  cold_brew: {
    id: 'cold_brew',
    name: 'Cold Brew',
    rarity: 'Common',
    kind: 'consumable',
    flavor: '+caffeine. +mistakes.',
    effect: { type: 'heal', value: 5 },
    sellPrice: 5,
    stackable: true,
  },
  rubber_duck: {
    id: 'rubber_duck',
    name: 'Rubber Duck',
    rarity: 'Common',
    kind: 'cosmetic',
    flavor: 'judges you silently.',
    sellPrice: 4,
    stackable: false,
  },

  // Uncommon
  mech_keeb: {
    id: 'mech_keeb',
    name: 'Mech Keeb',
    rarity: 'Uncommon',
    kind: 'weapon',
    flavor: 'thocc thocc thocc. +1 atk.',
    stats: { atk: 1 },
    sellPrice: 20,
    stackable: false,
  },

  // Rare
  ergonomic_chair: {
    id: 'ergonomic_chair',
    name: 'Ergonomic Chair',
    rarity: 'Rare',
    kind: 'armor',
    flavor: '$1.2k of "you deserve it." +2 def.',
    stats: { def: 2 },
    sellPrice: 80,
    stackable: false,
  },

  // Epic
  monitor_curved: {
    id: 'monitor_curved',
    name: 'Curved Monitor',
    rarity: 'Epic',
    kind: 'cosmetic',
    flavor: 'wraps around your face. and your soul.',
    stats: { atk: 2, def: 1 },
    sellPrice: 240,
    stackable: false,
  },

  // Legendary
  copilot_sub: {
    id: 'copilot_sub',
    name: 'Copilot Sub',
    rarity: 'Legendary',
    kind: 'weapon',
    flavor: 'autocompletes your sins. +3 atk +2 luck.',
    stats: { atk: 3, luck: 2 },
    sellPrice: 800,
    stackable: false,
  },

  // Mythic
  series_a_term_sheet: {
    id: 'series_a_term_sheet',
    name: 'Series A Term Sheet',
    rarity: 'Mythic',
    kind: 'cosmetic',
    flavor: 'pre-money $40m. liquidation pref 3x. ouch.',
    stats: { atk: 5, def: 3, luck: 5 },
    sellPrice: 4000,
    stackable: false,
  },

  // Cursed
  oncall_pager: {
    id: 'oncall_pager',
    name: 'On-Call Pager',
    rarity: 'Cursed',
    kind: 'cosmetic',
    flavor: 'beeps at 3am. always.',
    stats: { atk: 4, spd: 4 },
    sellPrice: 0,
    stackable: false,
    cursed: true,
  },

  // 404
  missing_dep: {
    id: 'missing_dep',
    name: 'left-pad',
    rarity: '404',
    kind: 'junk',
    flavor: 'cannot find module. internet collapses.',
    sellPrice: 1,
    stackable: true,
  },

  // NFT
  bored_dev: {
    id: 'bored_dev',
    name: 'Bored Dev #4823',
    rarity: 'NFT',
    kind: 'cosmetic',
    flavor: 'right-clickable. soulbound to your shame.',
    sellPrice: 0,
    stackable: false,
  },
};
