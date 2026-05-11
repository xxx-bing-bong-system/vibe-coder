import Phaser from 'phaser';
import { GAME_H, GAME_W } from './config/constants';
import { PALETTE_HEX } from './config/palette';
import { BattleScene } from './scenes/BattleScene';
import { BootScene } from './scenes/BootScene';
import { HUDScene } from './scenes/HUDScene';
import { LootBoxScene } from './scenes/LootBoxScene';
import { PreloadScene } from './scenes/PreloadScene';
import { TitleScene } from './scenes/TitleScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.WEBGL,
  parent: 'game',
  backgroundColor: PALETTE_HEX.nearBlack,
  pixelArt: true,
  roundPixels: true,
  antialias: false,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_W,
    height: GAME_H,
  },
  input: {
    activePointers: 3,
  },
  scene: [BootScene, PreloadScene, TitleScene, BattleScene, LootBoxScene, HUDScene],
};

new Phaser.Game(config);
