import { describe, expect, it } from 'vitest';
import { stickerForLevel } from './catalog';
import { islandFor, mapLevelsThrough } from './mapGen';
import { applyClear, buyDecor, buyFinish, freshSave, ownsFinish } from './save';

describe('progress', () => {
  it('awards coins only on the first clear', () => {
    const save = freshSave();
    expect(applyClear(save, 1, true)).toEqual({ firstClear: true, coins: 25, underPar: true });
    expect(save.level).toBe(2);
    expect(save.coins).toBe(25);
    expect(applyClear(save, 1, true).firstClear).toBe(false);
    expect(save.coins).toBe(25);
  });

  it('buys furniture when there are enough coins', () => {
    const save = freshSave();
    save.coins = 40;
    expect(buyDecor(save, 'lamp', 25)).toBe(true);
    expect(save.coins).toBe(15);
    expect(save.owned).toContain('lamp');
    expect(buyDecor(save, 'lamp', 25)).toBe(false);
    expect(buyDecor(save, 'sofa', 80)).toBe(false);
  });

  it('starts with free finishes and can buy a photo wall', () => {
    const save = freshSave();
    expect(ownsFinish(save, 'wall-plain')).toBe(true);
    expect(ownsFinish(save, 'wall-photo')).toBe(false);
    save.coins = 90;
    expect(buyFinish(save, 'wall-photo', 90)).toBe(true);
    expect(save.wallpaper).toBe('wall-plain');
    expect(ownsFinish(save, 'wall-photo')).toBe(true);
  });

  it('assigns animal stickers from level 2 onward', () => {
    expect(stickerForLevel(1)).toBeNull();
    expect(stickerForLevel(2)).toBe('cat');
    expect(stickerForLevel(12)).toBe('rainbow');
    expect(stickerForLevel(13)).toBe('cat');
  });
});

describe('map', () => {
  it('places islands deterministically and climbs upward', () => {
    expect(islandFor(4)).toEqual(islandFor(4));
    expect(islandFor(5).y).toBeLessThan(islandFor(4).y);
    expect(mapLevelsThrough(1)).toBeGreaterThanOrEqual(6);
    expect(mapLevelsThrough(40)).toBe(44);
  });
});
