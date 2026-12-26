import { Board } from './board';
import type { LevelData } from './types';

export type TapResult =
  | { type: 'target'; uid: number; slot: number }
  | { type: 'tray'; uid: number; slot: number }
  | { type: 'sticker'; uid: number; stickerId: string }
  | { type: 'blocked'; uid: number; blockers: number[] }
  | { type: 'trayFull'; uid: number }
  | { type: 'ignored' };

export interface WaveChange {
  /** Tray objects set aside when the wave ended. */
  clearedTray: number[];
  /** Target slots of the new wave already satisfied by objects lifted earlier. */
  credited: { slot: number; uid: number }[];
}

export type Status = 'playing' | 'won' | 'failed';

export interface TapOutcome {
  result: TapResult;
  wave?: WaveChange;
  status: Status;
}

export class LevelGame {
  readonly board: Board;
  readonly level: LevelData;
  waveIndex = 0;
  /** For each kind in the current wave, the uid that fills its slot (or null). */
  found: (number | null)[];
  tray: number[] = [];
  /** Lifted clutter cleared out of the tray; later waves can still claim it. */
  setAside: number[] = [];
  stickers: string[] = [];
  status: Status = 'playing';
  undosLeft: number;

  constructor(level: LevelData) {
    this.level = level;
    this.undosLeft = level.undos;
    this.board = new Board(level.objects);
    this.found = level.waves[0].map(() => null);
    this.checkFail();
  }

  get wave(): string[] {
    return this.level.waves[this.waveIndex] ?? [];
  }

  get freeSlots(): number {
    return this.level.traySize - this.tray.length;
  }

  neededKinds(): string[] {
    return this.wave.filter((_, i) => this.found[i] === null);
  }

  /** Fewest tray slots still needed to finish the current wave. */
  slotsNeeded(): number {
    return this.board.cheapestPlan(this.neededKinds()).cost;
  }

  tap(uid: number): TapOutcome {
    const result = this.resolveTap(uid);
    let wave: WaveChange | undefined;
    if (result.type === 'target' && this.neededKinds().length === 0) {
      wave = this.advanceWave();
    }
    if (result.type === 'target' || result.type === 'tray' || result.type === 'sticker') {
      this.checkFail();
    }
    return { result, wave, status: this.status };
  }

  canUndo(): boolean {
    return this.status !== 'won' && this.undosLeft > 0 && this.tray.length > 0;
  }

  /** Puts the most recently trayed object back where it was, reviving a failed level. Returns its uid. */
  undo(): number | null {
    if (!this.canUndo()) return null;
    const uid = this.tray.pop()!;
    this.board.removed.delete(uid);
    this.undosLeft--;
    this.status = 'playing';
    this.checkFail();
    return uid;
  }

  private resolveTap(uid: number): TapResult {
    if (this.status !== 'playing' || !this.board.isPresent(uid)) return { type: 'ignored' };

    const blockers = this.board.blockers(uid);
    if (blockers.length > 0) return { type: 'blocked', uid, blockers };

    const obj = this.board.get(uid);
    if (obj.stickerId) {
      this.board.remove(uid);
      this.stickers.push(obj.stickerId);
      return { type: 'sticker', uid, stickerId: obj.stickerId };
    }

    const slot = this.wave.findIndex((k, i) => k === obj.kind && this.found[i] === null);
    if (slot >= 0) {
      this.board.remove(uid);
      this.found[slot] = uid;
      return { type: 'target', uid, slot };
    }

    if (this.freeSlots <= 0) return { type: 'trayFull', uid };
    this.board.remove(uid);
    this.tray.push(uid);
    return { type: 'tray', uid, slot: this.tray.length - 1 };
  }

  private advanceWave(): WaveChange {
    const clearedTray = this.tray;
    this.setAside.push(...clearedTray);
    this.tray = [];
    this.waveIndex++;
    if (this.waveIndex >= this.level.waves.length) {
      this.status = 'won';
      return { clearedTray, credited: [] };
    }

    this.found = this.wave.map(() => null);
    const credited: WaveChange['credited'] = [];
    for (const uid of [...this.setAside]) {
      const kind = this.board.get(uid).kind;
      const slot = this.wave.findIndex((k, i) => k === kind && this.found[i] === null);
      if (slot >= 0) {
        this.found[slot] = uid;
        credited.push({ slot, uid });
        this.setAside.splice(this.setAside.indexOf(uid), 1);
      }
    }
    if (this.neededKinds().length === 0) {
      const next = this.advanceWave();
      return { clearedTray, credited: next.credited };
    }
    return { clearedTray, credited };
  }

  private checkFail(): void {
    if (this.status === 'playing' && this.slotsNeeded() > this.freeSlots) {
      this.status = 'failed';
    }
  }
}
