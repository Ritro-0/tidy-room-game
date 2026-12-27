import { Board } from './board';
import { stickerForLevel } from './catalog';
import { KINDS, STICKER_SIZE, kindDef } from './kinds';
import { gaussian, mulberry32, pick, randInt, shuffle, type Rng } from './rng';
import type { LevelData, PlacedObject } from './types';

export const ROOM_W = 680;
export const ROOM_H = 820;
export const TRAY_SIZE = 5;
export const KINDS_PER_WAVE = 3;

export interface Difficulty {
  objectCount: number;
  waves: number;
  instances: [number, number];
  /** Inclusive range of tray slots the cheapest route through each wave should need. */
  waveCost: [number, number];
  /** Targets start in the bottom `targetDepth` fraction of the stack. */
  targetDepth: number;
  /** At wave start, at least one instance of every needed kind must be at least this visible. */
  minVisible: number;
  piles: number;
  pileSpread: number;
  sticker: boolean;
  parTimeSec: number;
  undos: number;
}

interface Tier {
  upTo: number;
  waves: number;
  waveCost: [number, number];
  instances: [number, number];
  undos: number;
}

/**
 * Early tiers ask for a little planning; later tiers demand more, but each wave still leaves at
 * least one spare tray slot, and Undo covers the occasional misstep.
 */
const TIERS: Tier[] = [
  { upTo: 2, waves: 1, waveCost: [1, 2], instances: [2, 3], undos: 2 },
  { upTo: 5, waves: 2, waveCost: [2, 3], instances: [2, 3], undos: 2 },
  { upTo: 10, waves: 2, waveCost: [2, 3], instances: [1, 3], undos: 2 },
  { upTo: 18, waves: 3, waveCost: [2, 4], instances: [1, 3], undos: 2 },
  { upTo: 30, waves: 3, waveCost: [3, 4], instances: [1, 2], undos: 1 },
  { upTo: Infinity, waves: 4, waveCost: [3, 4], instances: [1, 2], undos: 1 },
];

export function difficultyFor(n: number): Difficulty {
  const tier = TIERS.find((t) => n <= t.upTo)!;
  const objectCount = Math.min(14 + n * 3, 64);
  return {
    objectCount,
    waves: tier.waves,
    instances: tier.instances,
    waveCost: tier.waveCost,
    targetDepth: Math.max(0.2, 0.75 - n * 0.03),
    minVisible: Math.max(0.12, 0.55 - n * 0.02),
    piles: Math.min(3 + Math.floor(n / 4), 7),
    pileSpread: Math.max(60, 110 - n * 2),
    sticker: n >= 2,
    parTimeSec: Math.round(20 + tier.waves * 20 + objectCount * 0.4),
    undos: tier.undos,
  };
}

interface Draft {
  kind: string;
  depth: number;
  stickerId?: string;
}

function clampToRoom(o: PlacedObject): void {
  o.x = Math.round(Math.min(ROOM_W - o.w / 2, Math.max(o.w / 2, o.x)));
  o.y = Math.round(Math.min(ROOM_H - o.h / 2, Math.max(o.h / 2, o.y)));
}

function initialLayout(n: number, d: Difficulty, rng: Rng): { objects: PlacedObject[]; waves: string[][] } {
  const kindIds = shuffle(rng, KINDS.map((k) => k.id));
  const targetKinds = kindIds.slice(0, d.waves * KINDS_PER_WAVE);
  const clutterKinds = kindIds.slice(d.waves * KINDS_PER_WAVE);
  const waves: string[][] = [];
  for (let w = 0; w < d.waves; w++) {
    waves.push(targetKinds.slice(w * KINDS_PER_WAVE, (w + 1) * KINDS_PER_WAVE));
  }

  const drafts: Draft[] = [];
  for (const kind of targetKinds) {
    const count = randInt(rng, d.instances[0], d.instances[1]);
    for (let i = 0; i < count; i++) drafts.push({ kind, depth: rng() * d.targetDepth });
  }
  while (drafts.length < d.objectCount) drafts.push({ kind: pick(rng, clutterKinds), depth: rng() });
  const stickerId = stickerForLevel(n);
  if (d.sticker && stickerId) drafts.push({ kind: 'sticker', depth: rng() * 0.35, stickerId });
  drafts.sort((a, b) => a.depth - b.depth);

  const piles = Array.from({ length: d.piles }, () => ({
    x: 90 + rng() * (ROOM_W - 180),
    y: 110 + rng() * (ROOM_H - 220),
  }));

  const objects = drafts.map((dr, z): PlacedObject => {
    const size = dr.stickerId ? { w: STICKER_SIZE, h: STICKER_SIZE } : { w: kindDef(dr.kind).w, h: kindDef(dr.kind).h };
    const p = rng() < 0.8 ? pick(rng, piles) : null;
    const o: PlacedObject = {
      uid: z + 1,
      kind: dr.kind,
      x: p ? p.x + gaussian(rng) * d.pileSpread : rng() * ROOM_W,
      y: p ? p.y + gaussian(rng) * d.pileSpread : rng() * ROOM_H,
      z,
      ...size,
      stickerId: dr.stickerId,
    };
    clampToRoom(o);
    return o;
  });
  return { objects, waves };
}

interface WaveReport {
  needed: string[];
  cost: number;
  lifted: Set<number>;
  board: Board;
  /** Kinds whose most visible instance is below the minimum. */
  hidden: string[];
}

/** Plays the level along the cheapest route through each wave, stopping at the first wave that can't be done. */
function walkWaves(level: LevelData, minVisible = 0, stopAt: (r: WaveReport) => boolean = () => false): WaveReport[] {
  const board = new Board(level.objects);
  const reports: WaveReport[] = [];
  const setAside = new Set<string>();
  for (const wave of level.waves) {
    const needed = wave.filter((k) => !setAside.has(k));
    const hidden = needed.filter(
      (k) => Math.max(0, ...board.instancesOf(k).map((o) => board.visibleFraction(o.uid))) < minVisible,
    );
    const plan = board.cheapestPlan(needed);
    const report = { needed, cost: plan.cost, lifted: plan.lifted, board, hidden };
    reports.push(report);
    if (plan.cost > level.traySize || stopAt(report)) break;
    for (const uid of plan.lifted) {
      board.remove(uid);
      setAside.add(board.get(uid).kind);
    }
  }
  return reports;
}

export interface Evaluation {
  solvable: boolean;
  waveCosts: number[];
}

export function evaluate(level: LevelData): Evaluation {
  const reports = walkWaves(level);
  return {
    solvable: reports.length === level.waves.length && reports.every((r) => r.cost <= level.traySize),
    waveCosts: reports.map((r) => r.cost),
  };
}

/** Moves `uid` so it sits directly above `anchor` in the stack (or at index `at`). */
function restack(objects: PlacedObject[], uid: number, at: { above: number } | { index: number }): void {
  objects.sort((a, b) => a.z - b.z);
  const from = objects.findIndex((o) => o.uid === uid);
  const [moved] = objects.splice(from, 1);
  const to = 'above' in at ? objects.findIndex((o) => o.uid === at.above) + 1 : Math.max(0, Math.min(at.index, objects.length));
  objects.splice(to, 0, moved);
  objects.forEach((o, i) => (o.z = i));
}

type Fix = 'tooHard' | 'tooEasy' | 'hidden';

function applyFix(objects: PlacedObject[], report: WaveReport, fix: Fix, rng: Rng, spread: number): void {
  const { board } = report;
  const chosen = [...report.lifted].filter((uid) => report.needed.includes(board.get(uid).kind));

  if (fix === 'hidden') {
    const kind = pick(rng, report.hidden);
    const best = board
      .instancesOf(kind)
      .sort((a, b) => board.visibleFraction(b.uid) - board.visibleFraction(a.uid))[0];
    restack(objects, best.uid, { index: best.z + randInt(rng, 3, 8) });
    return;
  }

  if (fix === 'tooHard') {
    const buried = chosen.filter((uid) => !board.isFree(uid));
    if (buried.length === 0) return;
    const target = pick(rng, buried);
    const blocker = pick(rng, board.blockers(target));
    if (rng() < 0.6) {
      restack(objects, target, { above: blocker });
    } else {
      const o = objects.find((p) => p.uid === blocker)!;
      o.x = rng() * ROOM_W;
      o.y = rng() * ROOM_H;
      clampToRoom(o);
    }
    return;
  }

  // Too easy: bury one of the instances the cheapest route relies on.
  const targetUid = pick(rng, chosen);
  const target = objects.find((p) => p.uid === targetUid)!;
  const coverCandidates = board
    .present()
    .filter((o) => !o.stickerId && !report.needed.includes(o.kind) && o.uid !== target.uid);
  if (rng() < 0.5 || coverCandidates.length === 0) {
    restack(objects, target.uid, { index: randInt(rng, 0, Math.max(0, target.z - 1)) });
  } else {
    const coverUid = pick(rng, coverCandidates).uid;
    const cover = objects.find((p) => p.uid === coverUid)!;
    cover.x = target.x + gaussian(rng) * spread * 0.3;
    cover.y = target.y + gaussian(rng) * spread * 0.3;
    clampToRoom(cover);
    restack(objects, cover.uid, { above: target.uid });
  }
}

function tune(level: LevelData, d: Difficulty, rng: Rng): boolean {
  const needsFix = (r: WaveReport): Fix | null =>
    r.cost > Math.min(d.waveCost[1], level.traySize) ? 'tooHard'
    : r.hidden.length > 0 ? 'hidden'
    : r.cost < d.waveCost[0] && r.needed.length > 0 ? 'tooEasy'
    : null;
  for (let iter = 0; iter < 400; iter++) {
    const reports = walkWaves(level, d.minVisible, (r) => needsFix(r) !== null);
    const last = reports[reports.length - 1];
    const fix = needsFix(last);
    if (!fix) return true;
    applyFix(level.objects, last, fix, rng, d.pileSpread);
  }
  return false;
}

export function generateLevel(n: number, baseSeed = 1337): LevelData {
  const d = difficultyFor(n);
  for (let attempt = 0; attempt < 20; attempt++) {
    const seed = (baseSeed * 7919 + n * 104729 + attempt * 31) >>> 0;
    const rng = mulberry32(seed);
    const { objects, waves } = initialLayout(n, d, rng);
    const level: LevelData = {
      number: n,
      seed,
      roomW: ROOM_W,
      roomH: ROOM_H,
      objects,
      waves,
      traySize: TRAY_SIZE,
      parTimeSec: d.parTimeSec,
      undos: d.undos,
    };
    if (tune(level, d, rng)) {
      level.objects.sort((a, b) => a.z - b.z);
      return level;
    }
  }
  throw new Error(`Could not generate level ${n}`);
}
