import Phaser from 'phaser';
import { PALETTE_HEX } from '../config/palette';

export interface PixTextOptions {
  size?: number;
  color?: string;
  align?: 'left' | 'center' | 'right';
  shadow?: boolean;
}

// Stand-in for BitmapText until the PixelOperator .fnt is generated.
// Uses monospace + tiny size + pixel-snap. Swap to BitmapText in M2.
export function pixText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  opts: PixTextOptions = {}
): Phaser.GameObjects.Text {
  const size = opts.size ?? 8;
  const color = opts.color ?? PALETTE_HEX.offWhite;
  const align = opts.align ?? 'left';
  const t = scene.add.text(x, y, text, {
    fontFamily: 'monospace',
    fontSize: `${size}px`,
    color,
    align,
    resolution: 2,
  });
  t.setOrigin(align === 'center' ? 0.5 : align === 'right' ? 1 : 0, 0);
  if (opts.shadow !== false) {
    t.setShadow(1, 1, PALETTE_HEX.nearBlack, 0, true, true);
  }
  return t;
}
