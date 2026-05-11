export interface PlayerStats {
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  atk: number;
  def: number;
  spd: number;
  luck: number;
  level: number;
  xp: number;
}

export interface PlayerState {
  name: string;
  pos: { zone: string; x: number; y: number; facing: 'up' | 'down' | 'left' | 'right' };
  stats: PlayerStats;
  equipped: { weapon?: string; armor?: string; accessory?: string };
  inventory: { itemId: string; qty: number }[];
  statuses: string[];
}

export interface SaveState {
  version: 1;
  rngSeed: number;
  createdAt: number;
  lastPlayedAt: number;
  player: PlayerState;
  economy: {
    coins: number;
    gems: number;
    vibes: number;
    dailyStreak: number;
    lastDailyClaim: number;
    battlePassXp: number;
    battlePassPremium: false;
  };
  flags: Record<string, boolean | number>;
  pity: Record<string, number>;
  popupCooldownUntil: number;
  stats: {
    battlesWon: number;
    appsShipped: number;
    iapsTapped: number;
    iapsCancelled: number;
  };
}

export function makeNewSave(seed: number, now: number): SaveState {
  return {
    version: 1,
    rngSeed: seed,
    createdAt: now,
    lastPlayedAt: now,
    player: {
      name: 'u',
      pos: { zone: 'cafe', x: 8, y: 8, facing: 'down' },
      stats: {
        hp: 20,
        maxHp: 20,
        mp: 5,
        maxMp: 5,
        atk: 4,
        def: 1,
        spd: 3,
        luck: 1,
        level: 1,
        xp: 0,
      },
      equipped: {},
      inventory: [],
      statuses: [],
    },
    economy: {
      coins: 0,
      gems: 0,
      vibes: 0,
      dailyStreak: 0,
      lastDailyClaim: 0,
      battlePassXp: 0,
      battlePassPremium: false,
    },
    flags: {},
    pity: {},
    popupCooldownUntil: 0,
    stats: {
      battlesWon: 0,
      appsShipped: 0,
      iapsTapped: 0,
      iapsCancelled: 0,
    },
  };
}
