export interface EnemyMove {
  id: string;
  name: string;
  power: number;
  effect?: string;
}

export interface Enemy {
  id: string;
  name: string;
  spriteKey: string;
  hp: number;
  atk: number;
  def: number;
  spd: number;
  xp: number;
  coinDrop: [number, number];
  lootTableId: string;
  moves: EnemyMove[];
  flavor: string;
}
