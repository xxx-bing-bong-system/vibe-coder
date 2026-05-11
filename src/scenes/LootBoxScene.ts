import Phaser from 'phaser';
import {
  GAME_H,
  GAME_W,
  HUD_TOP_H,
  SCENE_KEYS,
} from '../config/constants';
import { PALETTE, PALETTE_HEX, RARITY_COLOR, RARITY_HEX } from '../config/palette';
import { rollLoot } from '../systems/LootSystem';
import { EventBus, Events } from '../systems/EventBus';
import { RNG, randomSeed } from '../systems/RNG';
import { SaveSystem } from '../systems/SaveSystem';
import type { Item } from '../types/item';
import { Button } from '../ui/Button';
import { pixText } from '../ui/text';

interface LaunchData {
  tableId: string;
  coins: number;
  rolls: number;
}

export class LootBoxScene extends Phaser.Scene {
  private rng!: RNG;
  private items: Item[] = [];
  private revealed = 0;
  private revealHolder!: Phaser.GameObjects.Container;
  private continueBtn!: Button;
  private adBtn!: Button;
  private adUsed = false;

  constructor() {
    super(SCENE_KEYS.LootBox);
  }

  create(data: LaunchData): void {
    this.rng = new RNG(randomSeed());

    const dim = this.add.rectangle(0, 0, GAME_W, GAME_H, PALETTE.nearBlack);
    dim.setOrigin(0, 0);
    dim.setAlpha(0.7);
    dim.setInteractive(); // swallow taps behind

    const title = pixText(this, GAME_W / 2, HUD_TOP_H + 16, 'LOOT BOX!!1', {
      align: 'center',
      size: 16,
      color: PALETTE_HEX.hotPink,
    });
    title.setOrigin(0.5, 0);
    this.tweens.add({
      targets: title,
      scaleX: 1.05,
      scaleY: 1.05,
      duration: 400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    pixText(this, GAME_W / 2, HUD_TOP_H + 38, `+${data.coins} coins`, {
      align: 'center',
      size: 9,
      color: PALETTE_HEX.sunYellow,
    });

    this.revealHolder = this.add.container(0, 0);
    this.rollAndReveal(data.tableId, data.rolls);

    this.continueBtn = new Button(this, GAME_W / 2, GAME_H - 44, {
      width: 110,
      height: 22,
      label: 'sweet',
      bg: PALETTE.bgMid,
      border: PALETTE.cyan,
      color: PALETTE_HEX.cyan,
      size: 9,
      onTap: () => this.close(),
    });
    this.continueBtn.setAlpha(0);
    this.continueBtn.disableInteractive();

    this.adBtn = new Button(this, GAME_W / 2, GAME_H - 18, {
      width: 140,
      height: 14,
      label: 'WATCH AD for 2x',
      bg: PALETTE.magenta,
      border: PALETTE.sunYellow,
      color: PALETTE_HEX.nearBlack,
      size: 7,
      onTap: () => this.watchFakeAd(data.tableId),
    });
    this.adBtn.setAlpha(0);
    this.adBtn.disableInteractive();
  }

  private rollAndReveal(tableId: string, rolls: number): void {
    const save = SaveSystem.current();
    const pity = save.pity[tableId] ?? 0;
    const outcome = rollLoot(tableId, { pityCount: pity }, this.rng, rolls);
    SaveSystem.mutate((s) => {
      s.pity[tableId] = outcome.newPityCount;
    });
    this.items.push(...outcome.result.items);
    EventBus.emit(Events.LootRolled, outcome.result.items);
    this.scheduleReveals();
  }

  private scheduleReveals(): void {
    const startIdx = this.revealed;
    for (let i = startIdx; i < this.items.length; i++) {
      const delay = (i - startIdx) * 380 + 250;
      this.time.delayedCall(delay, () => this.revealOne(i));
    }
    const total = this.items.length - startIdx;
    this.time.delayedCall(total * 380 + 500, () => this.showButtons());
  }

  private revealOne(idx: number): void {
    const item = this.items[idx]!;
    const slotW = 50;
    const slotH = 60;
    const cols = Math.min(this.items.length, 3);
    const totalW = cols * slotW + (cols - 1) * 6;
    const startX = (GAME_W - totalW) / 2 + slotW / 2;
    const row = Math.floor(idx / 3);
    const col = idx % 3;
    const x = startX + col * (slotW + 6);
    const y = 110 + row * (slotH + 8);

    const color = RARITY_COLOR[item.rarity];
    const bg = this.add.rectangle(x, y, slotW, slotH, PALETTE.bgMid);
    bg.setStrokeStyle(1, color);
    this.revealHolder.add(bg);

    const icon = this.add.rectangle(x, y - 12, 18, 18, color);
    icon.setStrokeStyle(1, PALETTE.nearBlack);
    this.revealHolder.add(icon);

    const rarityT = pixText(this, x, y + 2, item.rarity, {
      align: 'center',
      size: 6,
      color: RARITY_HEX[item.rarity],
    });
    rarityT.setOrigin(0.5, 0);
    this.revealHolder.add(rarityT);

    const nameT = pixText(this, x, y + 10, fitName(item.name), {
      align: 'center',
      size: 6,
      color: PALETTE_HEX.offWhite,
    });
    nameT.setOrigin(0.5, 0);
    this.revealHolder.add(nameT);

    bg.setScale(0.2);
    icon.setScale(0.2);
    rarityT.setAlpha(0);
    nameT.setAlpha(0);

    this.tweens.add({
      targets: [bg, icon],
      scaleX: 1,
      scaleY: 1,
      duration: 220,
      ease: 'Back.out',
    });
    this.tweens.add({
      targets: [rarityT, nameT],
      alpha: 1,
      duration: 200,
      delay: 180,
    });

    if (isHighRarity(item.rarity)) {
      this.cameras.main.flash(160, 255, 110, 199);
      this.cameras.main.shake(140, 0.004);
    }

    SaveSystem.mutate((s) => addToInventory(s.player.inventory, item.id));
    EventBus.emit(Events.InventoryChanged);
    this.revealed = idx + 1;
  }

  private showButtons(): void {
    this.tweens.add({
      targets: this.continueBtn,
      alpha: 1,
      duration: 200,
    });
    this.continueBtn.setInteractive();

    if (!this.adUsed) {
      this.tweens.add({
        targets: this.adBtn,
        alpha: 1,
        duration: 200,
      });
      this.adBtn.setInteractive();
    }
  }

  private watchFakeAd(tableId: string): void {
    if (this.adUsed) return;
    this.adUsed = true;
    this.adBtn.disableInteractive();
    this.continueBtn.disableInteractive();
    this.tweens.add({ targets: this.adBtn, alpha: 0, duration: 120 });
    this.tweens.add({ targets: this.continueBtn, alpha: 0, duration: 120 });

    const cover = this.add.rectangle(0, 0, GAME_W, GAME_H, PALETTE.nearBlack);
    cover.setOrigin(0, 0);
    const adLabel = pixText(this, GAME_W / 2, GAME_H / 2 - 10, 'AD', {
      align: 'center',
      size: 48,
      color: PALETTE_HEX.coral,
    });
    adLabel.setOrigin(0.5);
    const sub = pixText(this, GAME_W / 2, GAME_H / 2 + 30, '5...', {
      align: 'center',
      size: 10,
      color: PALETTE_HEX.midGray,
    });
    sub.setOrigin(0.5);

    let remaining = 5;
    const tick = this.time.addEvent({
      delay: 1000,
      repeat: 4,
      callback: () => {
        remaining -= 1;
        sub.setText(`${remaining}...`);
      },
    });

    this.time.delayedCall(5100, () => {
      tick.remove();
      cover.destroy();
      adLabel.destroy();
      sub.destroy();
      this.rollAndReveal(tableId, 3);
    });
  }

  private close(): void {
    const battle = this.scene.get(SCENE_KEYS.Battle);
    this.scene.stop();
    this.scene.wake(battle);
  }
}

function isHighRarity(r: string): boolean {
  return r === 'Legendary' || r === 'Mythic' || r === 'Cursed' || r === '404' || r === 'NFT';
}

function fitName(name: string): string {
  return name.length > 11 ? name.slice(0, 10) + '…' : name;
}

function addToInventory(
  inv: { itemId: string; qty: number }[],
  id: string
): void {
  const existing = inv.find((e) => e.itemId === id);
  if (existing) {
    existing.qty += 1;
  } else {
    inv.push({ itemId: id, qty: 1 });
  }
}
