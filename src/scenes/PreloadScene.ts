import Phaser from 'phaser';
import { GAME_H, GAME_W, SCENE_KEYS } from '../config/constants';
import { PALETTE } from '../config/palette';
import { pixText } from '../ui/text';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.Preload);
  }

preload(): void {
    // M1: no external assets. Loot loop runs on procedural rectangles.
    // Real spritesheets land in M2.
    const w = GAME_W * 0.6;
    const h = 4;
    const x = (GAME_W - w) / 2;
    const y = GAME_H / 2 + 8;

    pixText(this, GAME_W / 2, GAME_H / 2 - 16, 'compiling...', {
      align: 'center',
      size: 10,
    });

    const border = this.add.rectangle(GAME_W / 2, y, w + 2, h + 2, PALETTE.hotPink);
    border.setOrigin(0.5);
    const bar = this.add.rectangle(x, y, 0, h, PALETTE.cyan);
    bar.setOrigin(0, 0.5);

    this.load.on('progress', (value: number) => {
      bar.width = Math.floor(w * value);
    });
  }

create(): void {
    this.scene.start(SCENE_KEYS.Title);
  }
}
