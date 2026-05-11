import Phaser from 'phaser';
import { PALETTE, PALETTE_HEX } from '../config/palette';
import { pixText } from './text';

export interface ButtonOptions {
  width: number;
  height: number;
  label: string;
  bg?: number;
  border?: number;
  color?: string;
  size?: number;
  onTap: () => void;
}

export class Button extends Phaser.GameObjects.Container {
  private bgRect: Phaser.GameObjects.Rectangle;
  private borderRect: Phaser.GameObjects.Rectangle;
  private label: Phaser.GameObjects.Text;
  private opts: ButtonOptions;

  constructor(scene: Phaser.Scene, x: number, y: number, opts: ButtonOptions) {
    super(scene, x, y);
    this.opts = opts;

    const bgColor = opts.bg ?? PALETTE.bgMid;
    const borderColor = opts.border ?? PALETTE.hotPink;

    this.borderRect = scene.add.rectangle(0, 0, opts.width, opts.height, borderColor);
    this.borderRect.setOrigin(0.5);
    this.bgRect = scene.add.rectangle(0, 0, opts.width - 2, opts.height - 2, bgColor);
    this.bgRect.setOrigin(0.5);
    this.label = pixText(scene, 0, 0, opts.label, {
      size: opts.size ?? 8,
      color: opts.color ?? PALETTE_HEX.offWhite,
      align: 'center',
    });
    this.label.setOrigin(0.5, 0.5);

    this.add([this.borderRect, this.bgRect, this.label]);

    this.setSize(opts.width, opts.height);
    this.setInteractive(
      new Phaser.Geom.Rectangle(-opts.width / 2, -opts.height / 2, opts.width, opts.height),
      Phaser.Geom.Rectangle.Contains
    );

    this.on('pointerdown', this.handleDown, this);
    this.on('pointerup', this.handleUp, this);
    this.on('pointerout', this.handleOut, this);

    scene.add.existing(this);
  }

  private handleDown(): void {
    this.setScale(0.96);
    this.bgRect.setFillStyle(this.opts.border ?? PALETTE.hotPink);
    this.label.setColor(PALETTE_HEX.nearBlack);
    if (typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(8);
      } catch {
        // ignore
      }
    }
  }

  private restore(): void {
    this.setScale(1);
    this.bgRect.setFillStyle(this.opts.bg ?? PALETTE.bgMid);
    this.label.setColor(this.opts.color ?? PALETTE_HEX.offWhite);
  }

  private handleUp(): void {
    this.restore();
    this.opts.onTap();
  }

  private handleOut(): void {
    this.restore();
  }

  setLabel(text: string): void {
    this.label.setText(text);
  }
}
