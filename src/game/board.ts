import type { PlacedObject } from './types';

/** Objects only count as overlapping when their shrunken footprints touch, so grazing edges don't block. */
const FOOTPRINT = 0.84;

interface Box {
  l: number;
  r: number;
  t: number;
  b: number;
}

function footprint(o: PlacedObject, scale = FOOTPRINT): Box {
  const hw = (o.w * scale) / 2;
  const hh = (o.h * scale) / 2;
  return { l: o.x - hw, r: o.x + hw, t: o.y - hh, b: o.y + hh };
}

function boxesOverlap(a: Box, b: Box): boolean {
  return a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
}

export function covers(top: PlacedObject, under: PlacedObject): boolean {
  return top.z > under.z && boxesOverlap(footprint(top), footprint(under));
}

/** Static stacking graph of a room plus which objects have been lifted so far. */
export class Board {
  readonly objects: Map<number, PlacedObject>;
  /** uid -> uids of objects lying directly on top of it. */
  private readonly above: Map<number, number[]>;
  readonly removed = new Set<number>();

  constructor(objects: PlacedObject[]) {
    this.objects = new Map(objects.map((o) => [o.uid, o]));
    this.above = new Map();
    for (const under of objects) {
      this.above.set(
        under.uid,
        objects.filter((top) => covers(top, under)).map((top) => top.uid),
      );
    }
  }

  get(uid: number): PlacedObject {
    const o = this.objects.get(uid);
    if (!o) throw new Error(`Unknown object ${uid}`);
    return o;
  }

  isPresent(uid: number): boolean {
    return this.objects.has(uid) && !this.removed.has(uid);
  }

  blockers(uid: number): number[] {
    return (this.above.get(uid) ?? []).filter((u) => !this.removed.has(u));
  }

  isFree(uid: number): boolean {
    return this.blockers(uid).length === 0;
  }

  remove(uid: number): void {
    this.removed.add(uid);
  }

  present(): PlacedObject[] {
    return [...this.objects.values()].filter((o) => !this.removed.has(o.uid));
  }

  instancesOf(kind: string): PlacedObject[] {
    return this.present().filter((o) => o.kind === kind && !o.stickerId);
  }

  /** Every present object that must be lifted before `uid` can be lifted. */
  closure(uid: number, into = new Set<number>()): Set<number> {
    for (const b of this.blockers(uid)) {
      if (!into.has(b)) {
        into.add(b);
        this.closure(b, into);
      }
    }
    return into;
  }

  /**
   * Fewest tray slots needed to collect one of each kind in `kinds`, and the objects lifted to do it.
   * Lifting a needed kind costs nothing (it goes to its target slot) and stickers never use a slot;
   * any extra instances of a needed kind dug up along the way do use a slot.
   */
  cheapestPlan(kinds: string[]): { cost: number; lifted: Set<number> } {
    if (kinds.length === 0) return { cost: 0, lifted: new Set() };
    const candidates = kinds.map((k) => this.instancesOf(k));
    if (candidates.some((c) => c.length === 0)) return { cost: Infinity, lifted: new Set() };

    const closures = candidates.map((list) => list.map((o) => this.closure(o.uid).add(o.uid)));
    let best = { cost: Infinity, lifted: new Set<number>() };

    const walk = (i: number, acc: Set<number>) => {
      if (i === kinds.length) {
        let slots = 0;
        for (const uid of acc) if (!this.get(uid).stickerId) slots++;
        const cost = slots - kinds.length;
        if (cost < best.cost) best = { cost, lifted: new Set(acc) };
        return;
      }
      for (const closure of closures[i]) {
        const next = new Set(acc);
        for (const uid of closure) next.add(uid);
        walk(i + 1, next);
      }
    };
    walk(0, new Set());
    return best;
  }

  /** Fraction (0..1) of an object's area not hidden under present objects above it. */
  visibleFraction(uid: number, samples = 8): number {
    const o = this.get(uid);
    const tops = this.present().filter((p) => p.z > o.z).map((p) => footprint(p, 1));
    let visible = 0;
    for (let i = 0; i < samples; i++) {
      for (let j = 0; j < samples; j++) {
        const px = o.x - o.w / 2 + ((i + 0.5) / samples) * o.w;
        const py = o.y - o.h / 2 + ((j + 0.5) / samples) * o.h;
        if (!tops.some((t) => px > t.l && px < t.r && py > t.t && py < t.b)) visible++;
      }
    }
    return visible / (samples * samples);
  }
}
