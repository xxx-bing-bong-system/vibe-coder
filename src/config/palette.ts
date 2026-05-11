export const PALETTE = {
  bgDeep: 0x1a0b2e,
  bgMid: 0x2d1b4e,
  lavender: 0xb19cd9,
  hotPink: 0xff6ec7,
  magenta: 0xe91e63,
  cyan: 0x00f0ff,
  mint: 0x7fffd4,
  sunYellow: 0xffd23f,
  coral: 0xff7f50,
  offWhite: 0xf8f0e3,
  midGray: 0x6b5b7b,
  nearBlack: 0x0a0414,
} as const;

export const PALETTE_HEX = {
  bgDeep: '#1a0b2e',
  bgMid: '#2d1b4e',
  lavender: '#b19cd9',
  hotPink: '#ff6ec7',
  magenta: '#e91e63',
  cyan: '#00f0ff',
  mint: '#7fffd4',
  sunYellow: '#ffd23f',
  coral: '#ff7f50',
  offWhite: '#f8f0e3',
  midGray: '#6b5b7b',
  nearBlack: '#0a0414',
} as const;

import type { Rarity } from '../types/loot';

export const RARITY_COLOR: Record<Rarity, number> = {
  Trash: PALETTE.midGray,
  Common: PALETTE.offWhite,
  Uncommon: PALETTE.mint,
  Rare: PALETTE.cyan,
  Epic: PALETTE.lavender,
  Legendary: PALETTE.sunYellow,
  Mythic: PALETTE.hotPink,
  Cursed: PALETTE.magenta,
  '404': PALETTE.coral,
  NFT: PALETTE.cyan,
};

export const RARITY_HEX: Record<Rarity, string> = {
  Trash: PALETTE_HEX.midGray,
  Common: PALETTE_HEX.offWhite,
  Uncommon: PALETTE_HEX.mint,
  Rare: PALETTE_HEX.cyan,
  Epic: PALETTE_HEX.lavender,
  Legendary: PALETTE_HEX.sunYellow,
  Mythic: PALETTE_HEX.hotPink,
  Cursed: PALETTE_HEX.magenta,
  '404': PALETTE_HEX.coral,
  NFT: PALETTE_HEX.cyan,
};
