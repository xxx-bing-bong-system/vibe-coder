import { SAVE_KEY, SAVE_VERSION } from '../config/constants';
import { makeNewSave, type SaveState } from '../types/save';
import { randomSeed } from './RNG';

type RawSave = { version: number } & Partial<SaveState>;

function migrate(raw: RawSave): SaveState {
  // Future: chain migrations here. For now, only v1 exists.
  if (raw.version === SAVE_VERSION) return raw as SaveState;
  throw new Error(`Unknown save version: ${raw.version}`);
}

let cached: SaveState | null = null;
let writeTimer: number | null = null;

export const SaveSystem = {
  load(): SaveState | null {
    try {
      const txt = localStorage.getItem(SAVE_KEY);
      if (!txt) return null;
      const raw = JSON.parse(txt) as RawSave;
      const migrated = migrate(raw);
      cached = migrated;
      return migrated;
    } catch (e) {
      console.warn('[Save] load failed', e);
      return null;
    }
  },

  loadOrCreate(): SaveState {
    const existing = this.load();
    if (existing) return existing;
    const fresh = makeNewSave(randomSeed(), Date.now());
    cached = fresh;
    this.flush();
    return fresh;
  },

  current(): SaveState {
    if (!cached) {
      cached = this.loadOrCreate();
    }
    return cached;
  },

  set(next: SaveState): void {
    cached = next;
    this.markDirty();
  },

  mutate(fn: (s: SaveState) => void): SaveState {
    const s = this.current();
    fn(s);
    s.lastPlayedAt = Date.now();
    this.markDirty();
    return s;
  },

  markDirty(): void {
    if (writeTimer !== null) {
      clearTimeout(writeTimer);
    }
    writeTimer = window.setTimeout(() => {
      writeTimer = null;
      this.flush();
    }, 500);
  },

  flush(): void {
    if (!cached) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(cached));
    } catch (e) {
      console.warn('[Save] write failed (quota or private mode?)', e);
    }
  },

  wipe(): void {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      // ignore
    }
    cached = null;
  },

  hasSave(): boolean {
    try {
      return localStorage.getItem(SAVE_KEY) !== null;
    } catch {
      return false;
    }
  },
};
