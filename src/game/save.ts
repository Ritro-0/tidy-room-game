import { FINISHES, STARTER_DECOR, stickerForLevel, stickerLevel } from './catalog';

export interface PlacedItem {
  id: string;
  kind: 'furniture' | 'sticker';
  x: number;
  y: number;
  rot: number;
  scale: number;
  /** Higher values draw and receive taps above other room items. */
  layer: number;
}

export interface SaveData {
  /** Highest unlocked level. */
  level: number;
  /** Highest cleared level. */
  cleared: number;
  coins: number;
  stickers: string[];
  owned: string[];
  placed: PlacedItem[];
  sfx: boolean;
  music: boolean;
  avatarOwned: string[];
  avatarWorn: { head?: string; neck?: string; face?: string; eyes?: string; body?: string };
  /** Island the avatar is standing on. */
  mapAt: number;
  wallpaper: string;
  floor: string;
  customWall?: string;
}

const KEY = 'tidy-save-v1';

export function freshSave(): SaveData {
  return {
    level: 1,
    cleared: 0,
    coins: 0,
    stickers: [],
    owned: [...STARTER_DECOR],
    placed: [],
    sfx: true,
    music: true,
    avatarOwned: [],
    avatarWorn: {},
    mapAt: 1,
    wallpaper: 'wall-plain',
    floor: 'floor-oak',
  };
}

export function loadSave(): SaveData {
  const base = freshSave();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return base;
    const data = JSON.parse(raw) as Partial<SaveData>;
    const level = Math.max(1, data.level ?? 1);
    return {
      ...base,
      ...data,
      level,
      cleared: data.cleared ?? Math.max(0, level - 1),
      stickers: migrateStickers(data.stickers ?? []),
      owned: data.owned?.length ? data.owned : [...STARTER_DECOR],
      placed: (data.placed ?? []).map((p, i) => ({
        ...p,
        id: p.kind === 'sticker' ? migrateStickerId(p.id) : p.id,
        scale: p.scale ?? 1,
        layer: p.layer ?? i,
      })),
      sfx: data.sfx ?? true,
      music: data.music ?? true,
      avatarOwned: data.avatarOwned ?? [],
      avatarWorn: data.avatarWorn ?? {},
      mapAt: Math.max(1, data.mapAt ?? level),
      wallpaper: data.wallpaper ?? 'wall-plain',
      floor: data.floor ?? 'floor-oak',
      customWall: data.customWall,
    };
  } catch {
    return base;
  }
}

export function writeSave(save: SaveData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Private browsing can reject writes; progress just won't persist.
  }
}

export function resetSave(): SaveData {
  const save = freshSave();
  writeSave(save);
  return save;
}

export const COINS_FOR_CLEAR = 10;
export const COINS_FOR_PAR = 15;

export interface ClearReward {
  firstClear: boolean;
  coins: number;
  underPar: boolean;
}

/** Awards coins only the first time a level is cleared. Replays can still collect stickers. */
export function applyClear(save: SaveData, levelNumber: number, underPar: boolean): ClearReward {
  const firstClear = levelNumber > save.cleared;
  const coins = firstClear ? COINS_FOR_CLEAR + (underPar ? COINS_FOR_PAR : 0) : 0;
  if (firstClear) {
    save.cleared = levelNumber;
    save.level = Math.max(save.level, levelNumber + 1);
    save.coins += coins;
  }
  return { firstClear, coins, underPar };
}

export function buyDecor(save: SaveData, id: string, price: number): boolean {
  if (save.owned.includes(id) || save.coins < price) return false;
  save.coins -= price;
  save.owned.push(id);
  return true;
}

export function isPlaced(save: SaveData, id: string): boolean {
  return save.placed.some((p) => p.id === id);
}

export function buyAvatarDecor(save: SaveData, id: string, price: number): boolean {
  if (save.avatarOwned.includes(id) || save.coins < price) return false;
  save.coins -= price;
  save.avatarOwned.push(id);
  return true;
}

export function ownsFinish(save: SaveData, id: string): boolean {
  const finish = FINISHES.find((f) => f.id === id);
  return !!finish && (finish.price === 0 || save.owned.includes(id));
}

export function buyFinish(save: SaveData, id: string, price: number): boolean {
  if (ownsFinish(save, id) || save.coins < price) return false;
  save.coins -= price;
  save.owned.push(id);
  return true;
}

function migrateStickerId(id: string): string {
  const n = stickerLevel(id);
  return n >= 2 ? stickerForLevel(n) ?? id : id;
}

function migrateStickers(ids: string[]): string[] {
  const out: string[] = [];
  for (const id of ids) {
    const mapped = migrateStickerId(id);
    if (!out.includes(mapped)) out.push(mapped);
  }
  return out;
}
