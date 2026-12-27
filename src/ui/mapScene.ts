import { Container, Graphics, Rectangle, type FederatedPointerEvent } from 'pixi.js';
import { audio } from '../game/audio';
import { PALETTE } from '../game/kinds';
import { islandFor, mapLevelsThrough } from '../game/mapGen';
import { createPlayerAvatar } from '../art/avatar';
import { drawIslandArt, drawMapSky } from '../art/scenes';
import { DESIGN_H, DESIGN_W } from './layout';
import { addHeader, addHub, HUB_H } from './hub';
import type { Host, MapTravel, Scene } from './scene';
import { easeInOutQuad, lerp, tween } from './tween';
import { label } from './widgets';

const VIEW_TOP = 100;
const VIEW_BOTTOM = DESIGN_H - HUB_H;

export class MapScene implements Scene {
  readonly view = new Container();
  private readonly world = new Container();
  private dragY = 0;
  private dragging = false;
  private moved = false;
  private minY = 0;
  private maxY = 0;
  private hopping = false;
  private avatar: Container | null = null;
  private destroyed = false;
  private hint!: ReturnType<typeof label>;

  private readonly onDown = (e: FederatedPointerEvent) => this.pointerDown(e);
  private readonly onMove = (e: FederatedPointerEvent) => this.pointerMove(e);
  private readonly onUp = () => this.pointerUp();

  constructor(
    private readonly host: Host,
    travel?: MapTravel,
  ) {
    this.view.addChild(drawMapSky(DESIGN_W, DESIGN_H));

    const catcher = new Container();
    catcher.hitArea = new Rectangle(0, VIEW_TOP, DESIGN_W, VIEW_BOTTOM - VIEW_TOP);
    catcher.eventMode = 'static';
    this.view.addChild(catcher);

    const clip = new Graphics().rect(0, VIEW_TOP, DESIGN_W, VIEW_BOTTOM - VIEW_TOP).fill(0xffffff);
    this.world.mask = clip;
    this.view.addChild(clip, this.world);

    const last = mapLevelsThrough(Math.max(host.save.level, travel?.to ?? 1, travel?.from ?? 1));
    for (let n = 1; n <= last; n++) this.world.addChild(this.drawIsland(n));

    const stand = travel?.from ?? host.save.mapAt;
    this.avatar = createPlayerAvatar(host.save.avatarWorn);
    this.placeAvatar(stand);
    this.world.addChild(this.avatar);

    const focus = islandFor(stand);
    this.world.y = (VIEW_TOP + VIEW_BOTTOM) / 2 - focus.y;
    const first = islandFor(1);
    const top = islandFor(last);
    this.maxY = VIEW_BOTTOM - 160 - first.y;
    this.minY = VIEW_TOP + 150 - top.y;
    this.clamp();

    const stage = host.app.stage;
    stage.eventMode = 'static';
    stage.on('pointerdown', this.onDown);
    stage.on('pointermove', this.onMove);
    stage.on('pointerup', this.onUp);
    stage.on('pointerupoutside', this.onUp);

    addHeader(this.view, host, 'Tidy');
    this.hint = label('Drag the map · tap the island you stand on to play', {
      fontSize: 20,
      fill: PALETTE.ink,
      fontStyle: 'italic',
    });
    this.hint.position.set(DESIGN_W / 2, VIEW_TOP + 22);
    this.view.addChild(this.hint);
    addHub(this.view, host, 'map');

    if (travel && travel.from !== travel.to) void this.hopRoute(travel);
  }

  destroy(): void {
    this.destroyed = true;
    const stage = this.host.app.stage;
    stage.off('pointerdown', this.onDown);
    stage.off('pointermove', this.onMove);
    stage.off('pointerup', this.onUp);
    stage.off('pointerupoutside', this.onUp);
    this.view.destroy({ children: true });
  }

  private localY(e: FederatedPointerEvent): number {
    return this.view.toLocal(e.global).y;
  }

  private pointerDown(e: FederatedPointerEvent): void {
    const y = this.localY(e);
    if (y < VIEW_TOP || y > VIEW_BOTTOM || this.hopping) return;
    this.dragging = true;
    this.moved = false;
    this.dragY = y;
  }

  private pointerMove(e: FederatedPointerEvent): void {
    if (!this.dragging) return;
    const y = this.localY(e);
    const dy = y - this.dragY;
    if (Math.abs(dy) > 4) this.moved = true;
    this.world.y += dy;
    this.dragY = y;
    this.clamp();
  }

  private pointerUp(): void {
    this.dragging = false;
  }

  private standPoint(level: number): { x: number; y: number } {
    const island = islandFor(level);
    return { x: island.x + island.w / 2 + 6, y: island.y + 10 };
  }

  private placeAvatar(level: number): void {
    if (!this.avatar) return;
    const p = this.standPoint(level);
    this.avatar.position.set(p.x, p.y);
  }

  private async hopRoute(travel: MapTravel): Promise<void> {
    this.hopping = true;
    const step = travel.to > travel.from ? 1 : -1;
    for (let n = travel.from; n !== travel.to; n += step) {
      if (this.destroyed) return;
      await this.hop(n, n + step);
      this.host.save.mapAt = n + step;
      this.host.persist();
    }
    this.hopping = false;
    if (!this.destroyed) {
      this.hint.text = 'Tap the island to go inside';
    }
  }

  private async hop(from: number, to: number): Promise<void> {
    const a = this.standPoint(from);
    const b = this.standPoint(to);
    const startCam = this.world.y;
    const endCam = (VIEW_TOP + VIEW_BOTTOM) / 2 - islandFor(to).y;
    audio.play('pop');
    await tween(this.host.app.ticker, 420, (t) => {
      if (!this.avatar || this.destroyed) return;
      const e = easeInOutQuad(t);
      this.avatar.x = lerp(a.x, b.x, e);
      this.avatar.y = lerp(a.y, b.y, e) - Math.sin(t * Math.PI) * 70;
      this.avatar.scale.set(1 + Math.sin(t * Math.PI) * 0.08);
      this.world.y = lerp(startCam, endCam, e);
      this.clamp();
    });
    if (this.avatar) this.avatar.scale.set(1);
    this.placeAvatar(to);
  }

  private clamp(): void {
    const lo = Math.min(this.minY, this.maxY);
    const hi = Math.max(this.minY, this.maxY);
    this.world.y = Math.min(hi, Math.max(lo, this.world.y));
  }

  private drawIsland(n: number): Container {
    const island = islandFor(n);
    const c = new Container();
    c.position.set(island.x, island.y);

    const unlocked = n <= this.host.save.level;
    const cleared = n <= this.host.save.cleared;
    const current = n === this.host.save.level;
    const standing = n === this.host.save.mapAt;

    const art = drawIslandArt(island.w, island.h, cleared, !unlocked);
    const badge = new Graphics().roundRect(-26, 8, 52, 34, 10).fill(PALETTE.cream).stroke({ width: 3, color: PALETTE.ink });
    const num = label(String(n), { fontSize: 24, fontWeight: 'bold', fill: PALETTE.ink });
    num.position.set(0, 25);
    c.addChild(art, badge, num);

    if (cleared) {
      const gem = new Graphics().circle(46, -28, 12).fill(0x3fb6b0).stroke({ width: 3, color: PALETTE.ink });
      c.addChild(gem);
    } else if (!unlocked) {
      const lock = label('locked', { fontSize: 16, fill: PALETTE.ink });
      lock.position.set(0, -78);
      c.addChild(lock);
    } else if (standing) {
      const you = label('tap to play', { fontSize: 16, fontWeight: 'bold', fill: PALETTE.terracotta });
      you.position.set(0, -82);
      c.addChild(you);
    } else if (current) {
      const you = label('next', { fontSize: 18, fontWeight: 'bold', fill: PALETTE.terracotta });
      you.position.set(0, -78);
      c.addChild(you);
    }

    if (n > 1) {
      const prev = islandFor(n - 1);
      const path = new Graphics()
        .moveTo(prev.x - island.x, prev.y - island.y - 20)
        .quadraticCurveTo((prev.x - island.x) * 0.2, (prev.y - island.y) * 0.45, 0, 20)
        .stroke({ width: 10, color: 0xcbb892, cap: 'round' });
      c.addChildAt(path, 0);
    }

    if (unlocked) {
      c.eventMode = 'static';
      c.cursor = 'pointer';
      c.hitArea = new Rectangle(-island.w / 2, -80, island.w, island.h + 90);
      c.on('pointertap', () => {
        if (this.moved || this.hopping) return;
        audio.play('pop');
        const from = this.host.save.mapAt;
        if (from === n) this.host.showLevel(n);
        else this.host.showMap({ from, to: n });
      });
    } else {
      c.alpha = 0.72;
    }
    return c;
  }
}
