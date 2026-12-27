import { Container, Graphics, type Text, type Ticker } from 'pixi.js';
import { audio } from '../game/audio';
import { generateLevel } from '../game/generator';
import { PALETTE, kindDef } from '../game/kinds';
import { LevelGame, type TapOutcome } from '../game/levelGame';
import { COINS_FOR_CLEAR, COINS_FOR_PAR, applyClear } from '../game/save';
import { drawLevelRoom } from '../art/scenes';
import { DESIGN_H, DESIGN_W, ROOM_X, ROOM_Y, TARGET_SLOT, TRAY_SLOT } from './layout';
import { createObjectView, drawKind } from './objectView';
import type { Host, Scene } from './scene';
import { easeInOutQuad, easeOutBack, lerp, tween, wait } from './tween';
import { button, label, panel } from './widgets';

const TARGET_ICON = { w: 130, h: 74 };
const TRAY_ICON = 92;

function targetSlotCenter(i: number) {
  const total = 3 * TARGET_SLOT.w + 2 * TARGET_SLOT.gap;
  return {
    x: (DESIGN_W - total) / 2 + TARGET_SLOT.w / 2 + i * (TARGET_SLOT.w + TARGET_SLOT.gap),
    y: TARGET_SLOT.y + TARGET_SLOT.h / 2,
  };
}

function traySlotCenter(i: number, count: number) {
  const total = count * TRAY_SLOT.size + (count - 1) * TRAY_SLOT.gap;
  return {
    x: (DESIGN_W - total) / 2 + TRAY_SLOT.size / 2 + i * (TRAY_SLOT.size + TRAY_SLOT.gap),
    y: TRAY_SLOT.y + TRAY_SLOT.size / 2,
  };
}

function fmtTime(sec: number): string {
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export class LevelScene implements Scene {
  readonly view = new Container();
  private readonly game: LevelGame;
  private readonly ticker: Ticker;

  private readonly roomLayer = new Container();
  private readonly slotLayer = new Container();
  private readonly iconLayer = new Container();
  private readonly flyLayer = new Container();
  private readonly overlayLayer = new Container();

  private readonly views = new Map<number, Container>();
  private targetIcons: Container[] = [];
  private trayIcons: Container[] = [];
  private trayBgs: Graphics[] = [];

  private readonly waveText: Text;
  private readonly timerText: Text;
  private readonly devText: Text | null;
  private readonly undoButton: Container;

  private elapsedMs = 0;
  private busy = false;
  private readonly onTick = (tk: Ticker) => this.update(tk);

  constructor(
    private readonly host: Host,
    private readonly levelNumber: number,
  ) {
    this.ticker = host.app.ticker;
    this.game = new LevelGame(generateLevel(levelNumber));

    for (const o of this.game.level.objects) {
      if (o.stickerId && host.save.stickers.includes(o.stickerId)) this.game.board.remove(o.uid);
    }

    this.view.addChild(this.buildBackground());
    this.roomLayer.position.set(ROOM_X, ROOM_Y);
    this.view.addChild(this.roomLayer, this.slotLayer, this.iconLayer, this.flyLayer, this.overlayLayer);
    this.roomLayer.sortableChildren = true;

    for (const o of this.game.board.present()) {
      const v = createObjectView(o);
      v.zIndex = o.z;
      v.on('pointertap', () => this.onTap(o.uid));
      this.roomLayer.addChild(v);
      this.views.set(o.uid, v);
    }

    const menu = button('Map', 130, 56, () => host.showMap(), PALETTE.parchmentDark);
    menu.position.set(90, 50);
    this.waveText = label('', { fontSize: 30, fontWeight: 'bold' });
    this.waveText.position.set(DESIGN_W / 2, 50);
    this.timerText = label('', { fontSize: 30 });
    this.timerText.position.set(DESIGN_W - 100, 50);
    this.view.addChild(menu, this.waveText, this.timerText);

    this.undoButton = button('Undo', 200, 50, () => void this.undo(), PALETTE.sky);
    this.undoButton.position.set(DESIGN_W / 2, TRAY_SLOT.y + TRAY_SLOT.size + 34);
    this.view.addChild(this.undoButton);

    this.devText = import.meta.env.DEV ? label('', { fontSize: 16, fill: PALETTE.cream }) : null;
    if (this.devText) {
      this.devText.position.set(DESIGN_W / 2, DESIGN_H - 10);
      this.view.addChild(this.devText);
    }

    this.buildTraySlots();
    this.buildTargetSlots();
    this.refreshHud();
    this.ticker.add(this.onTick);
    if (import.meta.env.DEV) (window as unknown as { __level: LevelScene }).__level = this;
  }

  /** Dev helper: where an object currently sits on screen, in design units. */
  debugObjectCenter(uid: number): { x: number; y: number } | null {
    const v = this.views.get(uid);
    return v ? { x: ROOM_X + v.x, y: ROOM_Y + v.y } : null;
  }

  get debugGame(): LevelGame {
    return this.game;
  }

  destroy(): void {
    this.ticker.remove(this.onTick);
    this.view.destroy({ children: true });
  }

  private buildBackground(): Container {
    const { roomW, roomH } = this.game.level;
    const bg = new Container();
    bg.addChild(new Graphics().rect(0, 0, DESIGN_W, DESIGN_H).fill(0x3e2a1c));
    for (let y = 0; y < DESIGN_H; y += 18) {
      bg.addChild(new Graphics().rect(0, y, DESIGN_W, 1).fill({ color: 0x2b1d14, alpha: 0.18 }));
    }
    const room = drawLevelRoom(roomW, roomH);
    room.position.set(ROOM_X, ROOM_Y);
    bg.addChild(room);
    return bg;
  }

  private buildTraySlots(): void {
    const n = this.game.level.traySize;
    for (let i = 0; i < n; i++) {
      const c = traySlotCenter(i, n);
      const s = TRAY_SLOT.size;
      const bg = new Graphics()
        .roundRect(-s / 2, -s / 2, s, s, 16)
        .fill({ color: PALETTE.ink, alpha: 0.35 })
        .stroke({ width: 4, color: PALETTE.parchmentDark });
      bg.position.set(c.x, c.y);
      this.slotLayer.addChild(bg);
      this.trayBgs.push(bg);
    }
    const caption = label('TRAY', { fontSize: 18, fill: PALETTE.parchmentDark, letterSpacing: 4 });
    caption.position.set(DESIGN_W / 2, TRAY_SLOT.y - 14);
    this.slotLayer.addChild(caption);
  }

  private targetSlotLayer = new Container();

  private buildTargetSlots(): void {
    this.targetSlotLayer.destroy({ children: true });
    this.targetSlotLayer = new Container();
    this.slotLayer.addChild(this.targetSlotLayer);
    for (const icon of this.targetIcons) icon.destroy({ children: true });
    this.targetIcons = [];

    this.game.wave.forEach((kind, i) => {
      const c = targetSlotCenter(i);
      const bg = panel(TARGET_SLOT.w, TARGET_SLOT.h, PALETTE.cream);
      bg.position.set(c.x, c.y);
      const def = kindDef(kind);
      const ghost = drawKind(kind, def.w, def.h);
      const s = Math.min(TARGET_ICON.w / def.w, TARGET_ICON.h / def.h, 1);
      ghost.scale.set(s);
      ghost.alpha = 0.28;
      ghost.position.set(c.x, c.y - 12);
      const name = label(def.name, { fontSize: 26, fontWeight: 'bold' });
      name.position.set(c.x, c.y + TARGET_SLOT.h / 2 - 20);
      this.targetSlotLayer.addChild(bg, ghost, name);

      const found = this.game.found[i];
      if (found !== null) this.placeFoundIcon(i, found);
    });
  }

  private placeFoundIcon(slot: number, uid: number): void {
    const o = this.game.board.get(uid);
    const c = targetSlotCenter(slot);
    const icon = drawKind(o.kind, o.w, o.h);
    icon.scale.set(Math.min(TARGET_ICON.w / o.w, TARGET_ICON.h / o.h, 1));
    icon.position.set(c.x, c.y - 12);
    this.iconLayer.addChild(icon);
    this.targetIcons.push(icon);
    this.addCheck(slot);
  }

  private addCheck(slot: number): void {
    const c = targetSlotCenter(slot);
    const check = new Graphics()
      .circle(0, 0, 20)
      .fill(PALETTE.sage)
      .stroke({ width: 3, color: PALETTE.ink })
      .moveTo(-9, 0)
      .lineTo(-2, 8)
      .lineTo(10, -8)
      .stroke({ width: 5, color: PALETTE.ink, cap: 'round', join: 'round' });
    check.position.set(c.x + TARGET_SLOT.w / 2 - 22, c.y - TARGET_SLOT.h / 2 + 22);
    this.iconLayer.addChild(check);
    this.targetIcons.push(check);
    void tween(this.ticker, 300, (t) => check.scale.set(easeOutBack(t)));
  }

  private refreshHud(): void {
    const { waves } = this.game.level;
    const waveNum = Math.min(this.game.waveIndex + 1, waves.length);
    this.waveText.text = `Level ${this.levelNumber}  ·  Wave ${waveNum}/${waves.length}`;
    const sec = this.elapsedMs / 1000;
    this.timerText.text = `${fmtTime(sec)} / ${fmtTime(this.game.level.parTimeSec)}`;
    this.timerText.style.fill = sec > this.game.level.parTimeSec ? PALETTE.terracotta : PALETTE.parchment;
    this.waveText.style.fill = PALETTE.parchment;
    (this.undoButton.children[1] as Text).text = `Undo (${this.game.undosLeft})`;
    this.undoButton.alpha = this.game.canUndo() ? 1 : 0.4;
    if (this.devText && this.game.status === 'playing') {
      this.devText.text = `dev: cheapest route needs ${this.game.slotsNeeded()} slot(s), ${this.game.freeSlots} free`;
    }
  }

  private update(tk: Ticker): void {
    if (this.game.status === 'playing') this.elapsedMs += tk.deltaMS;
    this.refreshHud();
    const pulse = 1 + Math.sin(performance.now() / 220) * 0.12;
    for (const [uid, v] of this.views) {
      if (this.game.board.get(uid).stickerId && !v.destroyed) v.children[0].children[0].scale.set(pulse);
    }
  }

  private async onTap(uid: number): Promise<void> {
    if (this.busy) return;
    const out = this.game.tap(uid);
    const r = out.result;
    switch (r.type) {
      case 'blocked':
        audio.play('blocked');
        this.shake(uid);
        for (const b of r.blockers) this.flash(b);
        return;
      case 'trayFull':
        audio.play('trayFull');
        this.shake(uid);
        for (const bg of this.trayBgs) this.flashGraphic(bg);
        return;
      case 'ignored':
        return;
      case 'sticker':
        this.host.save.stickers.push(r.stickerId);
        this.host.persist();
        audio.play('sticker');
        await this.collectSticker(uid);
        break;
      case 'target': {
        audio.play('chime');
        const c = targetSlotCenter(r.slot);
        this.busy = out.wave !== undefined || out.status !== 'playing';
        await this.fly(uid, c.x, c.y - 12, TARGET_ICON.w, TARGET_ICON.h);
        this.targetIcons.push(this.views.get(uid)!);
        this.views.delete(uid);
        this.addCheck(r.slot);
        break;
      }
      case 'tray': {
        audio.play('pop');
        const c = traySlotCenter(r.slot, this.game.level.traySize);
        this.busy = out.status !== 'playing';
        await this.fly(uid, c.x, c.y, TRAY_ICON, TRAY_ICON);
        this.trayIcons.push(this.views.get(uid)!);
        this.views.delete(uid);
        break;
      }
    }
    await this.afterMove(out);
  }

  private async undo(): Promise<void> {
    const failed = this.game.status === 'failed';
    if ((this.busy && !failed) || this.trayIcons.length !== this.game.tray.length) return;
    const uid = this.game.undo();
    if (uid === null) return;
    audio.play('undo');
    this.busy = true;
    if (failed) this.clearOverlay();

    const v = this.trayIcons.pop()!;
    const o = this.game.board.get(uid);
    const sx = v.x;
    const sy = v.y;
    const s0 = v.scale.x;
    await tween(this.ticker, 380, (t) => {
      const e = easeInOutQuad(t);
      v.x = lerp(sx, ROOM_X + o.x, e);
      v.y = lerp(sy, ROOM_Y + o.y, e) - Math.sin(t * Math.PI) * 70;
      v.scale.set(lerp(s0, 1, e));
    });
    v.position.set(o.x, o.y);
    v.scale.set(1);
    v.eventMode = 'static';
    this.roomLayer.addChild(v);
    this.views.set(uid, v);
    if (this.game.status === 'failed') await this.showFail();
    else this.busy = false;
  }

  private clearOverlay(): void {
    for (const c of this.overlayLayer.removeChildren()) c.destroy({ children: true });
  }

  private async afterMove(out: TapOutcome): Promise<void> {
    if (out.wave) {
      await wait(this.ticker, 350);
      const leaving = [...this.trayIcons, ...this.targetIcons];
      this.trayIcons = [];
      this.targetIcons = [];
      await tween(this.ticker, 300, (t) => {
        for (const v of leaving) {
          v.alpha = 1 - t;
          v.y -= 2;
        }
      });
      for (const v of leaving) v.destroy({ children: true });
      if (out.status === 'playing') this.buildTargetSlots();
      this.busy = false;
    }
    if (out.status === 'won') await this.showWin();
    else if (out.status === 'failed') await this.showFail();
  }

  private async fly(uid: number, toX: number, toY: number, maxW: number, maxH: number): Promise<void> {
    const v = this.views.get(uid)!;
    const o = this.game.board.get(uid);
    const sx = ROOM_X + v.x;
    const sy = ROOM_Y + v.y;
    this.flyLayer.addChild(v);
    v.position.set(sx, sy);
    v.eventMode = 'none';
    const s = Math.min(maxW / o.w, maxH / o.h, 1);
    await tween(this.ticker, 420, (t) => {
      const e = easeInOutQuad(t);
      v.x = lerp(sx, toX, e);
      v.y = lerp(sy, toY, e) - Math.sin(t * Math.PI) * 70;
      v.scale.set(lerp(1, s, e) * (1 + Math.sin(t * Math.PI) * 0.15));
    });
  }

  private async collectSticker(uid: number): Promise<void> {
    const v = this.views.get(uid)!;
    this.views.delete(uid);
    const sx = ROOM_X + v.x;
    const sy = ROOM_Y + v.y;
    this.flyLayer.addChild(v);
    v.position.set(sx, sy);
    v.eventMode = 'none';
    const text = label('Sticker found!', { fontSize: 34, fontWeight: 'bold', fill: 0xf4c542, stroke: { color: PALETTE.ink, width: 6 } });
    text.position.set(DESIGN_W / 2, ROOM_Y + 60);
    this.overlayLayer.addChild(text);
    await tween(this.ticker, 700, (t) => {
      v.scale.set(1 + easeOutBack(Math.min(1, t * 2)) * 0.8);
      v.rotation = t * Math.PI;
      v.alpha = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
      text.alpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    });
    v.destroy({ children: true });
    text.destroy();
  }

  private shake(uid: number): void {
    const v = this.views.get(uid);
    if (!v) return;
    const ox = this.game.board.get(uid).x;
    void tween(this.ticker, 320, (t) => {
      v.x = ox + Math.sin(t * Math.PI * 6) * 9 * (1 - t);
    });
  }

  private flash(uid: number): void {
    const v = this.views.get(uid);
    if (!v) return;
    const o = this.game.board.get(uid);
    const ring = new Graphics()
      .roundRect(-o.w / 2 - 6, -o.h / 2 - 6, o.w + 12, o.h + 12, 14)
      .stroke({ width: 6, color: PALETTE.terracotta });
    v.addChild(ring);
    void tween(this.ticker, 700, (t) => {
      ring.alpha = (1 - t) * (0.6 + 0.4 * Math.sin(t * Math.PI * 4));
    }).then(() => ring.destroy());
  }

  private flashGraphic(g: Graphics): void {
    void tween(this.ticker, 500, (t) => {
      g.tint = t < 1 ? 0xff9080 : 0xffffff;
    });
  }

  private overlay(title: string, lines: string[], buttons: Container[]): void {
    const dim = new Graphics().rect(0, 0, DESIGN_W, DESIGN_H).fill({ color: 0x000000, alpha: 0.5 });
    dim.eventMode = 'static';
    const box = new Container();
    box.position.set(DESIGN_W / 2, DESIGN_H / 2);
    box.addChild(panel(580, 520));
    const t = label(title, { fontSize: 54, fontWeight: 'bold', fill: PALETTE.terracotta });
    t.position.set(0, -180);
    box.addChild(t);
    lines.forEach((line, i) => {
      const l = label(line, { fontSize: 28, wordWrap: true, wordWrapWidth: 500, align: 'center' });
      l.position.set(0, -90 + i * 48);
      box.addChild(l);
    });
    const spacing = 540 / buttons.length;
    buttons.forEach((b, i) => {
      b.position.set((i - (buttons.length - 1) / 2) * spacing, 180);
      box.addChild(b);
    });
    this.overlayLayer.addChild(dim, box);
    box.scale.set(0.8);
    void tween(this.ticker, 300, (p) => box.scale.set(lerp(0.8, 1, easeOutBack(p))));
  }

  private leaveToMap(playNext: boolean): void {
    const from = this.levelNumber;
    const to = playNext ? this.levelNumber + 1 : Math.max(this.host.save.mapAt, this.host.save.level);
    this.host.save.mapAt = from;
    this.host.persist();
    this.host.showMap({ from, to });
  }

  private async showWin(): Promise<void> {
    const sec = this.elapsedMs / 1000;
    const underPar = sec <= this.game.level.parTimeSec;
    const reward = applyClear(this.host.save, this.levelNumber, underPar);
    this.host.persist();
    audio.play('win');
    await wait(this.ticker, 250);
    const lines = reward.firstClear
      ? [
          `Time ${fmtTime(sec)} (par ${fmtTime(this.game.level.parTimeSec)})`,
          `+${COINS_FOR_CLEAR} coins for clearing`,
          underPar ? `+${COINS_FOR_PAR} coins for beating par` : 'Beat par for a bonus next time',
        ]
      : [
          `Time ${fmtTime(sec)} (par ${fmtTime(this.game.level.parTimeSec)})`,
          'Already cleared, so no new coins.',
          'Stickers you find still count.',
        ];
    this.overlay('Room tidied!', lines, [
      button('Map', 220, 90, () => this.leaveToMap(false), PALETTE.parchmentDark),
      button('Next', 220, 90, () => this.leaveToMap(true), PALETTE.sage),
    ]);
  }

  private async showFail(): Promise<void> {
    const short = this.game.slotsNeeded() - this.game.freeSlots;
    audio.play('fail');
    await wait(this.ticker, 250);
    this.overlay(
      'Out of room!',
      [
        `The remaining items need ${short === Infinity ? 'more' : short} more tray slot${short === 1 ? '' : 's'} than you have left.`,
        '',
        this.game.canUndo()
          ? `Undo puts your last move back (${this.game.undosLeft} left).`
          : 'Only move what is actually in the way.',
      ],
      [
        button('Map', 160, 90, () => this.host.showMap(), PALETTE.parchmentDark),
        button('Retry', 160, 90, () => this.host.showLevel(this.levelNumber), PALETTE.mustard),
        ...(this.game.canUndo() ? [button('Undo', 160, 90, () => void this.undo(), PALETTE.sky)] : []),
      ],
    );
  }
}
