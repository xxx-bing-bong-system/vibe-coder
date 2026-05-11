export const GAME_W = 180;
export const GAME_H = 320;
export const TILE = 16;

export const HUD_TOP_H = 24;
export const HUD_BOTTOM_H = 56;

export const SAVE_KEY = 'vibecoder.save.v1';
export const SAVE_VERSION = 1 as const;

export const SCENE_KEYS = {
  Boot: 'BootScene',
  Preload: 'PreloadScene',
  Title: 'TitleScene',
  Battle: 'BattleScene',
  LootBox: 'LootBoxScene',
  HUD: 'HUDScene',
} as const;
