import Phaser from 'phaser';
import { GAME_W, HUD_TOP_H, SCENE_KEYS } from '../config/constants';
import { PALETTE, PALETTE_HEX } from '../config/palette';
import { EventBus, Events } from '../systems/EventBus';
import { SaveSystem } from '../systems/SaveSystem';
import { pixText } from '../ui/text';

export class HUDScene extends Phaser.Scene {
  private coinText!: Phaser.GameObjects.Text;
  private invText!: Phaser.GameObjects.Text;

  constructor() {
    super(SCENE_KEYS.HUD);
  }

  create(): void {
    const bar = this.add.rectangle(0, 0, GAME_W, HUD_TOP_H, PALETTE.nearBlack);
    bar.setOrigin(0, 0);
    bar.setAlpha(0.85);

    this.add
      .rectangle(0, HUD_TOP_H, GAME_W, 1, PALETTE.hotPink)
      .setOrigin(0, 0)
      .setAlpha(0.6);

    const save = SaveSystem.current();

    pixText(this, 4, 4, 'COINS', { size: 7, color: PALETTE_HEX.lavender });
    this.coinText = pixText(this, 4, 12, '0', {
      size: 10,
      color: PALETTE_HEX.sunYellow,
    });

    pixText(this, GAME_W - 4, 4, 'LOOT', {
      size: 7,
      color: PALETTE_HEX.lavender,
      align: 'right',
    });
    this.invText = pixText(this, GAME_W - 4, 12, '0', {
      size: 10,
      color: PALETTE_HEX.cyan,
      align: 'right',
    });

    this.refresh(save.economy.coins, this.invCount());

    EventBus.on(Events.CoinsChanged, this.onCoins, this);
    EventBus.on(Events.InventoryChanged, this.onInv, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      EventBus.off(Events.CoinsChanged, this.onCoins, this);
      EventBus.off(Events.InventoryChanged, this.onInv, this);
    });
  }

  private invCount(): number {
    return SaveSystem.current().player.inventory.reduce((n, e) => n + e.qty, 0);
  }

  private onCoins(coins: number): void {
    this.refresh(coins, this.invCount());
  }

  private onInv(): void {
    this.refresh(SaveSystem.current().economy.coins, this.invCount());
  }

  private refresh(coins: number, inv: number): void {
    this.coinText.setText(formatNum(coins));
    this.invText.setText(`${inv}`);
  }
}

function formatNum(n: number): string {
  if (n < 1000) return `${n}`;
  if (n < 1_000_000) return `${(n / 1000).toFixed(1)}K`;
  return `${(n / 1_000_000).toFixed(1)}M`;
}
