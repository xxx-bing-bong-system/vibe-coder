export const BALANCE = {
  player: {
    startHp: 20,
    startAtk: 4,
    startDef: 1,
  },
  battle: {
    shipIt: {
      tripleChance: 0.35,
      normalChance: 0.5,
      selfDmgChance: 0.15,
      selfDmgAmount: 3,
      tripleMultiplier: 3,
    },
    codeBaseDmg: 3,
    codeVariance: 2,
  },
  loot: {
    defaultPityThreshold: 8,
  },
  enemies: {
    bug: {
      hp: 8,
      atk: 2,
      coinDrop: [3, 7] as [number, number],
    },
  },
} as const;
