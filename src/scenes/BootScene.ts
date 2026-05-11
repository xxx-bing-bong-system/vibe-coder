import Phaser from 'phaser';
import { SCENE_KEYS } from '../config/constants';
import { PALETTE } from '../config/palette';
import { CRTPostFX, shouldEnableCRT } from '../shaders/CRTPostFX';

export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.Boot);
  }

  create(): void {
    this.cameras.main.setBackgroundColor(PALETTE.nearBlack);

    if (this.game.renderer.type === Phaser.WEBGL && shouldEnableCRT()) {
      const renderer = this.game.renderer as Phaser.Renderer.WebGL.WebGLRenderer;
      const pipelines = renderer.pipelines;
      if (!pipelines.getPostPipeline('CRTPostFX')) {
        pipelines.addPostPipeline('CRTPostFX', CRTPostFX);
      }
      this.registry.set('crtEnabled', true);
    } else {
      this.registry.set('crtEnabled', false);
    }

    this.scene.start(SCENE_KEYS.Preload);
  }
}
