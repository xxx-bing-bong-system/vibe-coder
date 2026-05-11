export type Rarity =
  | 'Trash'
  | 'Common'
  | 'Uncommon'
  | 'Rare'
  | 'Epic'
  | 'Legendary'
  | 'Mythic'
  | 'Cursed'
  | '404'
  | 'NFT';

export const RARITY_ORDER: Rarity[] = [
  'Trash',
  'Common',
  'Uncommon',
  'Rare',
  'Epic',
  'Legendary',
  'Mythic',
  'Cursed',
  '404',
  'NFT',
];

export const EPIC_PLUS: Rarity[] = [
  'Epic',
  'Legendary',
  'Mythic',
  'Cursed',
  '404',
  'NFT',
];

export interface LootEntry {
  itemId: string;
  weight: number;
  rarity: Rarity;
}

export interface LootTable {
  id: string;
  entries: LootEntry[];
  pityThreshold?: number;
}
