import Phaser from 'phaser';

export const EventBus = new Phaser.Events.EventEmitter();

export const Events = {
  CoinsChanged: 'coins:changed',
  InventoryChanged: 'inventory:changed',
  LootRolled: 'loot:rolled',
  EnemyDefeated: 'enemy:defeated',
  PopupRequest: 'popup:request',
  SaveDirty: 'save:dirty',
} as const;
