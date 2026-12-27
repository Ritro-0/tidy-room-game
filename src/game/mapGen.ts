import { mulberry32 } from './rng';

export const MAP_SEED = 20261226;
export const ISLAND_STEP = 210;
export const MAP_WIDTH = 720;

export interface Island {
  level: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Level 1 sits at the bottom of the map; higher levels climb upward, forever. */
export function islandFor(level: number, seed = MAP_SEED): Island {
  const rng = mulberry32((seed + level * 9973) >>> 0);
  const side = level % 2 === 0 ? 1 : -1;
  const x = MAP_WIDTH / 2 + side * (70 + rng() * 90);
  const y = 220 - (level - 1) * ISLAND_STEP;
  return { level, x, y, w: 150 + rng() * 40, h: 78 + rng() * 16 };
}

export function mapLevelsThrough(unlocked: number): number {
  return Math.max(6, unlocked + 4);
}
