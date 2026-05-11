import Phaser from 'phaser';
import { GAME_H, GAME_W, SCENE_KEYS } from '../config/constants';
import { PALETTE, PALETTE_HEX } from '../config/palette';
import { SaveSystem } from '../systems/SaveSystem';
import { Button } from '../ui/Button';
import { pixText } from '../ui/text';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.Title);
  }

  create(): void {
    this.cameras.main.setBackgroundColor(PALETTE.bgDeep);

    if (this.registry.get('crtEnabled')) {
      this.cameras.main.setPostPipeline('CRTPostFX');
    }

    const sun = this.add.circle(GAME_W / 2, 90, 40, PALETTE.hotPink);
    sun.setAlpha(0.85);

    for (let i = 0; i < 6; i++) {
      const y = 110 + i * 6;
      const w = GAME_W * (0.6 + i * 0.07);
      const stripe = this.add.rectangle(GAME_W / 2, y, w, 1, PALETTE.cyan);
      stripe.setAlpha(0.7);
    }

    pixText(this, GAME_W / 2, 30, 'VIBE CODER', {
      align: 'center',
      size: 18,
      color: PALETTE_HEX.hotPink,
    });
    pixText(this, GAME_W / 2, 52, 'the JRPG', {
      align: 'center',
      size: 10,
      color: PALETTE_HEX.cyan,
    });
    pixText(this, GAME_W / 2, 64, '~ a vaporwave loot game ~', {
      align: 'center',
      size: 7,
      color: PALETTE_HEX.lavender,
    });

    const hasSave = SaveSystem.hasSave();

    new Button(this, GAME_W / 2, 200, {
      width: 130,
      height: 28,
      label: hasSave ? 'continue' : 'tap to start',
      bg: PALETTE.bgMid,
      border: PALETTE.hotPink,
      color: PALETTE_HEX.offWhite,
      size: 10,
      onTap: () => this.startGame(),
    });

    if (hasSave) {
      new Button(this, GAME_W / 2, 240, {
        width: 110,
        height: 22,
        label: 'new run (wipe save)',
        bg: PALETTE.bgMid,
        border: PALETTE.magenta,
        color: PALETTE_HEX.coral,
        size: 7,
        onTap: () => this.confirmWipe(),
      });
    }

    pixText(this, GAME_W / 2, GAME_H - 16, 'v0.1 · M1 vertical slice', {
      align: 'center',
      size: 6,
      color: PALETTE_HEX.midGray,
    });
  }

  private startGame(): void {
    SaveSystem.loadOrCreate();
    this.scene.start(SCENE_KEYS.Battle);
    this.scene.launch(SCENE_KEYS.HUD);
  }

  private confirmWipe(): void {
    SaveSystem.wipe();
    this.scene.restart();
  }
}
