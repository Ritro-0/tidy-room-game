export interface SaveData {
  level: number;
  coins: number;
  stickers: string[];
}

const KEY = 'tidy-save-v1';

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { level: 1, coins: 0, stickers: [], ...JSON.parse(raw) };
  } catch {
    // Corrupt or unavailable storage falls through to a fresh save.
  }
  return { level: 1, coins: 0, stickers: [] };
}

export function writeSave(save: SaveData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Private browsing can reject writes; progress just won't persist.
  }
}

export const COINS_FOR_CLEAR = 10;
export const COINS_FOR_PAR = 15;
