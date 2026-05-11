import type { Rarity } from './loot';

export type ItemKind =
  | 'consumable'
  | 'weapon'
  | 'armor'
  | 'cosmetic'
  | 'junk'
  | 'currency';

export interface ItemStats {
  atk?: number;
  def?: number;
  spd?: number;
  luck?: number;
}

export interface ItemEffect {
  type: string;
  value: number;
}

export interface Item {
  id: string;
  name: string;
  rarity: Rarity;
  kind: ItemKind;
  flavor: string;
  stats?: ItemStats;
  effect?: ItemEffect;
  sellPrice: number;
  stackable: boolean;
  cursed?: boolean;
}
