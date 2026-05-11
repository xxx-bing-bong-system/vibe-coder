import Phaser from 'phaser';
import { BALANCE } from '../config/balance';
import {
  GAME_H,
  GAME_W,
  HUD_BOTTOM_H,
  HUD_TOP_H,
  SCENE_KEYS,
} from '../config/constants';
import { PALETTE, PALETTE_HEX } from '../config/palette';
import {
  resolve,
  type BattleAction,
  type BattleEvent,
  type BattleState,
} from '../systems/BattleResolver';
import { EventBus, Events } from '../systems/EventBus';
import { RNG, randomSeed } from '../systems/RNG';
import { SaveSystem } from '../systems/SaveSystem';
import { Button } from '../ui/Button';
import { pixText } from '../ui/text';

export class BattleScene extends Phaser.Scene {
  private state!: BattleState;
  private rng!: RNG;

  private playerHpBar!: Phaser.GameObjects.Rectangle;
  private enemyHpBar!: Phaser.GameObjects.Rectangle;
  private playerHpText!: Phaser.GameObjects.Text;
  private enemyHpText!: Phaser.GameObjects.Text;
  private logTexts: Phaser.GameObjects.Text[] = [];
  private logLines: string[] = [];

  private enemySprite!: Phaser.GameObjects.Rectangle;
  private playerSprite!: Phaser.GameObjects.Rectangle;
  private buttons: Button[] = [];
  private resolving = false;

  constructor() {
    super(SCENE_KEYS.Battle);
  }

  create(): void {
    this.cameras.main.setBackgroundColor(PALETTE.bgDeep);
    if (this.registry.get('crtEnabled')) {
      this.cameras.main.setPostPipeline('CRTPostFX');
    }

    this.rng = new RNG(randomSeed());

    const save = SaveSystem.current();
    this.state = {
      player: {
        name: 'u',
        hp: save.player.stats.hp,
        maxHp: save.player.stats.maxHp,
        atk: save.player.stats.atk,
        def: save.player.stats.def,
      },
      enemy: {
        name: 'a Bug',
        hp: BALANCE.enemies.bug.hp,
        maxHp: BALANCE.enemies.bug.hp,
        atk: BALANCE.enemies.bug.atk,
        def: 0,
      },
      turn: 0,
      over: false,
    };

    this.drawArena();
    this.drawHpBars();
    this.drawLogPanel();
    this.drawActions();
  }

  private drawArena(): void {
    const arenaY = HUD_TOP_H + 8;
    const arenaH = 120;

    this.add
      .rectangle(0, arenaY, GAME_W, arenaH, PALETTE.bgMid)
      .setOrigin(0, 0);
    this.add
      .rectangle(0, arenaY, GAME_W, 1, PALETTE.lavender)
      .setOrigin(0, 0)
      .setAlpha(0.6);
    this.add
      .rectangle(0, arenaY + arenaH, GAME_W, 1, PALETTE.lavender)
      .setOrigin(0, 0)
      .setAlpha(0.6);

    for (let i = 0; i < 5; i++) {
      const y = arenaY + arenaH - 8 + i * 4;
      this.add
        .rectangle(GAME_W / 2, y, GAME_W * (0.4 + i * 0.15), 1, PALETTE.hotPink)
        .setAlpha(0.3 + i * 0.1);
    }

    this.enemySprite = this.add.rectangle(
      GAME_W - 50,
      arenaY + 50,
      28,
      28,
      PALETTE.coral
    );
    this.enemySprite.setStrokeStyle(1, PALETTE.magenta);
    pixText(this, GAME_W - 50, arenaY + 70, this.state.enemy.name, {
      align: 'center',
      size: 7,
      color: PALETTE_HEX.coral,
    }).setOrigin(0.5, 0);

    this.playerSprite = this.add.rectangle(
      36,
      arenaY + 80,
      24,
      24,
      PALETTE.cyan
    );
    this.playerSprite.setStrokeStyle(1, PALETTE.mint);
    pixText(this, 36, arenaY + 96, 'u', {
      align: 'center',
      size: 7,
      color: PALETTE_HEX.cyan,
    }).setOrigin(0.5, 0);
  }

  private drawHpBars(): void {
    pixText(this, 4, HUD_TOP_H + 134, 'YOU', {
      size: 7,
      color: PALETTE_HEX.cyan,
    });
    const pBg = this.add.rectangle(40, HUD_TOP_H + 136, 60, 6, PALETTE.bgMid);
    pBg.setOrigin(0, 0);
    pBg.setStrokeStyle(1, PALETTE.midGray);
    this.playerHpBar = this.add.rectangle(40, HUD_TOP_H + 136, 60, 6, PALETTE.mint);
    this.playerHpBar.setOrigin(0, 0);
    this.playerHpText = pixText(this, 104, HUD_TOP_H + 134, '20/20', {
      size: 7,
      color: PALETTE_HEX.offWhite,
    });

    pixText(this, 4, HUD_TOP_H + 144, 'BUG', {
      size: 7,
      color: PALETTE_HEX.coral,
    });
    const eBg = this.add.rectangle(40, HUD_TOP_H + 146, 60, 6, PALETTE.bgMid);
    eBg.setOrigin(0, 0);
    eBg.setStrokeStyle(1, PALETTE.midGray);
    this.enemyHpBar = this.add.rectangle(40, HUD_TOP_H + 146, 60, 6, PALETTE.coral);
    this.enemyHpBar.setOrigin(0, 0);
    this.enemyHpText = pixText(this, 104, HUD_TOP_H + 144, '8/8', {
      size: 7,
      color: PALETTE_HEX.offWhite,
    });

    this.refreshHpBars();
  }

  private refreshHpBars(): void {
    const pPct = Math.max(0, this.state.player.hp / this.state.player.maxHp);
    this.playerHpBar.width = Math.floor(60 * pPct);
    this.playerHpText.setText(`${this.state.player.hp}/${this.state.player.maxHp}`);

    const ePct = Math.max(0, this.state.enemy.hp / this.state.enemy.maxHp);
    this.enemyHpBar.width = Math.floor(60 * ePct);
    this.enemyHpText.setText(`${this.state.enemy.hp}/${this.state.enemy.maxHp}`);
  }

  private drawLogPanel(): void {
    const y = HUD_TOP_H + 158;
    this.add.rectangle(2, y, GAME_W - 4, 36, PALETTE.nearBlack).setOrigin(0, 0);
    this.add
      .rectangle(2, y, GAME_W - 4, 36, PALETTE.lavender)
      .setOrigin(0, 0)
      .setStrokeStyle(1, PALETTE.lavender)
      .setFillStyle(0, 0);

    for (let i = 0; i < 3; i++) {
      const t = pixText(this, 5, y + 3 + i * 10, '', {
        size: 7,
        color: PALETTE_HEX.offWhite,
      });
      this.logTexts.push(t);
    }
    this.appendLog('a Bug appears.');
  }

  private appendLog(text: string): void {
    this.logLines.push(text);
    while (this.logLines.length > 3) this.logLines.shift();
    this.logTexts.forEach((t, i) => t.setText(this.logLines[i] ?? ''));
  }

  private drawActions(): void {
    const y = GAME_H - HUD_BOTTOM_H + 8;
    const btnW = 80;
    const btnH = 18;

    this.buttons.push(
      new Button(this, GAME_W / 2 - btnW / 2 - 2, y, {
        width: btnW,
        height: btnH,
        label: 'CODE',
        bg: PALETTE.bgMid,
        border: PALETTE.cyan,
        color: PALETTE_HEX.cyan,
        size: 9,
        onTap: () => this.act({ kind: 'Code' }),
      })
    );

    this.buttons.push(
      new Button(this, GAME_W / 2 + btnW / 2 + 2, y, {
        width: btnW,
        height: btnH,
        label: 'SHIP IT',
        bg: PALETTE.bgMid,
        border: PALETTE.hotPink,
        color: PALETTE_HEX.hotPink,
        size: 9,
        onTap: () => this.act({ kind: 'ShipIt' }),
      })
    );

    this.buttons.push(
      new Button(this, GAME_W / 2, y + btnH + 4, {
        width: 60,
        height: 14,
        label: 'flee',
        bg: PALETTE.bgMid,
        border: PALETTE.midGray,
        color: PALETTE_HEX.midGray,
        size: 7,
        onTap: () => this.act({ kind: 'Flee' }),
      })
    );
  }

  private setButtonsEnabled(enabled: boolean): void {
    this.buttons.forEach((b) => {
      if (enabled) b.setInteractive();
      else b.disableInteractive();
      b.setAlpha(enabled ? 1 : 0.4);
    });
  }

  private act(action: BattleAction): void {
    if (this.resolving || this.state.over) return;
    this.resolving = true;
    this.setButtonsEnabled(false);

    const { events } = resolve(this.state, action, this.rng);
    this.playEvents(events, () => {
      this.refreshHpBars();
      if (this.state.over) {
        this.handleEnd();
      } else {
        this.resolving = false;
        this.setButtonsEnabled(true);
      }
    });
  }

  private playEvents(events: BattleEvent[], done: () => void): void {
    let i = 0;
    const step = () => {
      if (i >= events.length) {
        done();
        return;
      }
      const ev = events[i++]!;
      switch (ev.kind) {
        case 'log':
          this.appendLog(ev.text);
          this.time.delayedCall(220, step);
          return;
        case 'damage':
          this.flashTarget(ev.target);
          this.refreshHpBars();
          this.time.delayedCall(140, step);
          return;
        case 'crit':
          this.cameras.main.shake(120, 0.005);
          this.time.delayedCall(80, step);
          return;
        case 'self-damage':
          this.flashTarget('player');
          this.cameras.main.shake(160, 0.008);
          this.refreshHpBars();
          this.time.delayedCall(180, step);
          return;
        case 'miss':
          this.time.delayedCall(120, step);
          return;
        case 'end':
          this.time.delayedCall(300, step);
          return;
      }
    };
    step();
  }

  private flashTarget(target: 'player' | 'enemy'): void {
    const sprite = target === 'enemy' ? this.enemySprite : this.playerSprite;
    const orig = sprite.fillColor;
    sprite.setFillStyle(PALETTE.offWhite);
    this.time.delayedCall(80, () => sprite.setFillStyle(orig));
  }

  private handleEnd(): void {
    if (this.state.result === 'win') {
      const coins = this.rng.int(
        BALANCE.enemies.bug.coinDrop[0],
        BALANCE.enemies.bug.coinDrop[1]
      );
      SaveSystem.mutate((s) => {
        s.economy.coins += coins;
        s.stats.battlesWon += 1;
      });
      EventBus.emit(Events.CoinsChanged, SaveSystem.current().economy.coins);
      this.scene.launch(SCENE_KEYS.LootBox, {
        tableId: 'bug_drops',
        coins,
        rolls: 3,
      });
      this.scene.pause();
      this.events.once(Phaser.Scenes.Events.WAKE, () => {
        this.scene.restart();
      });
    } else if (this.state.result === 'flee') {
      this.appendLog('back to the cafe...');
      this.time.delayedCall(800, () => this.scene.restart());
    } else {
      this.appendLog('GAME OVER. lol jk.');
      SaveSystem.mutate((s) => {
        s.player.stats.hp = s.player.stats.maxHp;
      });
      this.time.delayedCall(1200, () => this.scene.restart());
    }
  }
}
