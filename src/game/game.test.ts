import { describe, expect, it } from 'vitest';
import { Board } from './board';
import { evaluate, generateLevel } from './generator';
import { LevelGame } from './levelGame';
import type { LevelData, PlacedObject } from './types';

let nextUid = 1;
function obj(kind: string, x: number, y: number, z: number, extra: Partial<PlacedObject> = {}): PlacedObject {
  return { uid: nextUid++, kind, x, y, w: 100, h: 100, z, ...extra };
}

function level(objects: PlacedObject[], waves: string[][], traySize = 5): LevelData {
  return { number: 1, seed: 0, roomW: 1000, roomH: 1000, objects, waves, traySize, parTimeSec: 60, undos: 0 };
}

describe('Board', () => {
  it('builds stacking from overlap and z order', () => {
    const bottom = obj('mug', 100, 100, 0);
    const top = obj('book', 130, 120, 1);
    const apart = obj('sock', 600, 600, 2);
    const b = new Board([bottom, top, apart]);
    expect(b.blockers(bottom.uid)).toEqual([top.uid]);
    expect(b.isFree(top.uid)).toBe(true);
    expect(b.isFree(apart.uid)).toBe(true);
  });

  it('ignores edges that barely graze', () => {
    const a = obj('mug', 100, 100, 0);
    const c = obj('book', 195, 100, 1);
    expect(new Board([a, c]).isFree(a.uid)).toBe(true);
  });

  it('picks the cheapest instance and counts shared blockers once', () => {
    const deepMug = obj('mug', 100, 100, 0);
    const shallowMug = obj('mug', 500, 500, 0);
    const pile = [obj('box', 100, 100, 1), obj('box', 110, 110, 2), obj('box', 120, 120, 3)];
    const lid = obj('hat', 500, 500, 1);
    const b = new Board([deepMug, shallowMug, ...pile, lid]);
    expect(b.cheapestPlan(['mug']).cost).toBe(1);
  });

  it('charges slots for extra copies of a needed kind dug up on the way', () => {
    const key = obj('key', 100, 100, 0);
    const mugA = obj('mug', 100, 100, 1);
    const mugB = obj('mug', 110, 110, 2);
    const b = new Board([key, mugA, mugB]);
    expect(b.cheapestPlan(['key', 'mug']).cost).toBe(1);
  });

  it('does not charge slots for stickers', () => {
    const mug = obj('mug', 100, 100, 0);
    const sticker = obj('sticker', 100, 100, 1, { stickerId: 's1' });
    expect(new Board([mug, sticker]).cheapestPlan(['mug']).cost).toBe(0);
  });
});

describe('LevelGame', () => {
  it('sends targets to their slot and clutter to the tray', () => {
    const mug = obj('mug', 100, 100, 0);
    const box = obj('box', 100, 100, 1);
    const g = new LevelGame(level([mug, box], [['mug']]));
    expect(g.tap(mug.uid).result.type).toBe('blocked');
    expect(g.tap(box.uid).result).toEqual({ type: 'tray', uid: box.uid, slot: 0 });
    const out = g.tap(mug.uid);
    expect(out.result).toEqual({ type: 'target', uid: mug.uid, slot: 0 });
    expect(out.status).toBe('won');
  });

  it('fails as soon as the remaining targets need more slots than are free', () => {
    const mug = obj('mug', 100, 100, 0);
    const pile = [obj('box', 100, 100, 1), obj('box', 100, 100, 2)];
    const decoy = obj('sock', 600, 600, 3);
    const g = new LevelGame(level([mug, ...pile, decoy], [['mug']], 2));
    expect(g.status).toBe('playing');
    const out = g.tap(decoy.uid);
    expect(out.status).toBe('failed');
  });

  it('undo returns the last tray item to the room and revives a failed level', () => {
    const mug = obj('mug', 100, 100, 0);
    const pile = [obj('box', 100, 100, 1), obj('box', 100, 100, 2)];
    const decoy = obj('sock', 600, 600, 3);
    const g = new LevelGame({ ...level([mug, ...pile, decoy], [['mug']], 2), undos: 1 });
    g.tap(decoy.uid);
    expect(g.status).toBe('failed');
    expect(g.undo()).toBe(decoy.uid);
    expect(g.status).toBe('playing');
    expect(g.board.isPresent(decoy.uid)).toBe(true);
    expect(g.undosLeft).toBe(0);
    g.tap(pile[1].uid);
    g.tap(pile[0].uid);
    expect(g.tap(mug.uid).status).toBe('won');
  });

  it('clears the tray between waves and credits tray items to the next wave', () => {
    const mug = obj('mug', 100, 100, 0);
    const key = obj('key', 100, 100, 1);
    const sock = obj('sock', 600, 600, 0);
    const g = new LevelGame(level([mug, key, sock], [['mug'], ['key', 'sock']]));
    g.tap(key.uid);
    expect(g.tray).toEqual([key.uid]);
    const out = g.tap(mug.uid);
    expect(out.wave?.credited).toEqual([{ slot: 0, uid: key.uid }]);
    expect(g.tray).toEqual([]);
    expect(g.tap(sock.uid).status).toBe('won');
  });
});

describe('generateLevel', () => {
  it('produces solvable levels across the difficulty curve', () => {
    for (let n = 1; n <= 40; n++) {
      const lvl = generateLevel(n);
      const e = evaluate(lvl);
      expect(e.solvable, `level ${n}`).toBe(true);
      expect(Math.max(...e.waveCosts), `level ${n} leaves a spare slot`).toBeLessThan(lvl.traySize);
      if (n <= 2) expect(Math.max(...e.waveCosts), `level ${n} asks for planning`).toBeGreaterThanOrEqual(1);
      expect(new LevelGame(lvl).status, `level ${n}`).toBe('playing');
    }
  });

  it('is deterministic', () => {
    expect(generateLevel(7)).toEqual(generateLevel(7));
  });
});
