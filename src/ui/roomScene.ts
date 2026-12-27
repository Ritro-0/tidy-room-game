import { Assets, Container, Graphics, Rectangle, Sprite, type Texture } from 'pixi.js';
import { audio } from '../game/audio';
import { STICKER_SIZE, decorDef } from '../game/catalog';
import { PALETTE } from '../game/kinds';
import type { PlacedItem } from '../game/save';
import { drawHomeRoom } from '../art/scenes';
import { DESIGN_H, DESIGN_W } from './layout';
import { drawDecor, drawPlacedSticker } from './decorView';
import { addHeader, addHub, HUB_H } from './hub';
import type { Host, Scene } from './scene';
import { button, label } from './widgets';

const ROOM = { x: 36, y: 118, w: 648, h: 760 };
const WALL_H = 210;
const INV_Y = ROOM.y + ROOM.h + 8;
const INV_H = DESIGN_H - HUB_H - INV_Y;
const HANDLE = 22;
const MIN_SCALE = 0.45;
const MAX_SCALE = 2.4;

interface Held {
  id: string;
  kind: 'furniture' | 'sticker';
}

type DragMode = 'move' | 'scale';

export class RoomScene implements Scene {
  readonly view = new Container();
  private readonly roomLayer = new Container();
  private readonly invLayer = new Container();
  private bg = new Container();
  private held: Held | null = null;
  private selected: number | null = null;
  private dragIndex: number | null = null;
  private dragMode: DragMode | null = null;
  private dragOff = { x: 0, y: 0 };
  private scaleStart = { dist: 1, scale: 1 };
  private pressPoint = { x: 0, y: 0 };
  private dragged = false;
  private lastTapAt = 0;
  private lastTapIndex: number | null = null;
  private placedThisPress = false;
  private invScroll = 0;
  private invDrag = false;
  private invStart = 0;
  private tab: 'furniture' | 'sticker' = 'furniture';
  private photo: Texture | null = null;
  private itemViews: Container[] = [];

  constructor(private readonly host: Host) {
    this.view.addChild(new Graphics().rect(0, 0, DESIGN_W, DESIGN_H).fill(PALETTE.parchment));
    addHeader(this.view, host, 'My Room');

    this.bg.position.set(ROOM.x, ROOM.y);
    this.view.addChild(this.bg);
    this.paintRoom();

    this.roomLayer.position.set(ROOM.x, ROOM.y);
    this.roomLayer.sortableChildren = true;
    this.view.addChild(this.roomLayer);

    const roomHit = new Container();
    roomHit.hitArea = new Rectangle(ROOM.x, ROOM.y, ROOM.w, ROOM.h);
    roomHit.eventMode = 'static';
    roomHit.on('pointerdown', (e) => this.onRoomDown(e.globalX, e.globalY));
    roomHit.on('pointermove', (e) => this.onRoomMove(e.globalX, e.globalY));
    roomHit.on('pointerup', () => this.onRoomUp());
    roomHit.on('pointerupoutside', () => this.onRoomUp());
    this.view.addChild(roomHit);

    this.view.eventMode = 'static';
    this.view.on('pointerdown', (e) => {
      const p = this.view.toLocal(e.global);
      const inRoom = p.x >= ROOM.x && p.x <= ROOM.x + ROOM.w && p.y >= ROOM.y && p.y <= ROOM.y + ROOM.h;
      const onEditButtons = this.selected !== null && p.y >= INV_Y && p.y <= INV_Y + 52 && p.x >= 400;
      if (!inRoom && !onEditButtons) this.deselect();
    });

    this.view.addChild(this.invLayer);
    this.rebuildRoom();
    this.rebuildInventory();
    addHub(this.view, host, 'room');
    void this.loadPhoto();
  }

  destroy(): void {
    this.view.destroy({ children: true });
  }

  private async loadPhoto(): Promise<void> {
    if (this.host.save.wallpaper !== 'wall-photo' || !this.host.save.customWall) return;
    try {
      this.photo = await Assets.load(this.host.save.customWall);
      this.paintRoom();
    } catch {
      this.photo = null;
    }
  }

  private paintRoom(): void {
    this.bg.removeChildren().forEach((c) => c.destroy({ children: true }));
    this.bg.addChild(drawHomeRoom(ROOM.w, ROOM.h, WALL_H, this.host.save.wallpaper, this.host.save.floor));
    if (this.host.save.wallpaper === 'wall-photo' && this.photo) {
      const sprite = new Sprite(this.photo);
      sprite.anchor.set(0.5);
      const scale = Math.max(ROOM.w / this.photo.width, WALL_H / this.photo.height);
      sprite.scale.set(scale);
      sprite.position.set(ROOM.w / 2, WALL_H / 2);
      const mask = new Graphics().rect(0, 0, ROOM.w, WALL_H).fill(0xffffff);
      sprite.mask = mask;
      this.bg.addChild(mask, sprite);
      this.bg.addChild(new Graphics().rect(0, WALL_H - 6, ROOM.w, 10).fill(0x8a5a32));
      this.bg.addChild(new Graphics().roundRect(0, 0, ROOM.w, ROOM.h, 16).stroke({ width: 5, color: PALETTE.ink }));
    }
  }

  private itemSize(item: PlacedItem | Held): { w: number; h: number } {
    if (item.kind === 'sticker') return STICKER_SIZE;
    const d = decorDef(item.id);
    return { w: d.w, h: d.h };
  }

  private rebuildRoom(): void {
    this.roomLayer.removeChildren().forEach((c) => c.destroy({ children: true }));
    this.itemViews = [];
    this.host.save.placed.forEach((item, i) => {
      const view = item.kind === 'sticker' ? drawPlacedSticker(item.id) : drawDecor(item.id);
      view.position.set(item.x, item.y);
      view.rotation = (item.rot * Math.PI) / 180;
      view.scale.set(item.scale ?? 1);
      const floor = item.kind === 'furniture' && decorDef(item.id).category === 'floor';
      view.zIndex = (floor ? 0 : 1000) + (item.layer ?? i);
      if (this.selected === i) {
        const { w, h } = this.itemSize(item);
        const ring = new Graphics()
          .roundRect(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20, 14)
          .fill({ color: PALETTE.mustard, alpha: 0.22 })
          .stroke({ width: 5, color: PALETTE.terracotta });
        view.addChild(ring);
        for (const [cx, cy] of [
          [-w / 2, -h / 2],
          [w / 2, -h / 2],
          [-w / 2, h / 2],
          [w / 2, h / 2],
        ] as const) {
          const handle = new Graphics().circle(0, 0, HANDLE / (item.scale ?? 1)).fill(PALETTE.cream).stroke({
            width: 3 / (item.scale ?? 1),
            color: PALETTE.ink,
          });
          handle.position.set(cx, cy);
          view.addChild(handle);
        }
      }
      this.roomLayer.addChild(view);
      this.itemViews.push(view);
    });
  }

  private bringToFront(index: number): void {
    const top = this.host.save.placed.reduce((max, item) => Math.max(max, item.layer ?? 0), 0);
    this.host.save.placed[index].layer = top + 1;
  }

  private inventoryIds(): Held[] {
    if (this.tab === 'furniture') {
      return this.host.save.owned
        .filter((id) => {
          try {
            decorDef(id);
            return true;
          } catch {
            return false;
          }
        })
        .map((id) => ({ id, kind: 'furniture' as const }));
    }
    return this.host.save.stickers
      .filter((id) => !this.host.save.placed.some((p) => p.id === id && p.kind === 'sticker'))
      .map((id) => ({ id, kind: 'sticker' as const }));
  }

  private rebuildInventory(): void {
    this.invLayer.removeChildren().forEach((c) => c.destroy({ children: true }));
    const bar = new Graphics().rect(0, INV_Y, DESIGN_W, INV_H).fill(0x3a271c);
    this.invLayer.addChild(bar);

    const furn = button('Furniture', 160, 44, () => {
      this.tab = 'furniture';
      this.held = null;
      this.deselect();
      this.rebuildInventory();
    }, this.tab === 'furniture' ? PALETTE.mustard : PALETTE.parchmentDark);
    furn.position.set(100, INV_Y + 28);
    const stick = button('Stickers', 160, 44, () => {
      this.tab = 'sticker';
      this.held = null;
      this.deselect();
      this.rebuildInventory();
    }, this.tab === 'sticker' ? PALETTE.mustard : PALETTE.parchmentDark);
    stick.position.set(276, INV_Y + 28);
    this.invLayer.addChild(furn, stick);

    if (this.selected !== null) {
      const turn = button('Turn', 110, 44, () => this.rotateSelected(), PALETTE.sky);
      turn.position.set(470, INV_Y + 28);
      const store = button('Store', 110, 44, () => this.storeSelected(), PALETTE.terracotta);
      store.position.set(590, INV_Y + 28);
      this.invLayer.addChild(turn, store);
    } else {
      const hint = label(this.held ? 'Tap the room to place' : 'Tap to select · double-tap to store', {
        fontSize: 18,
        fill: PALETTE.parchment,
      });
      hint.position.set(540, INV_Y + 28);
      this.invLayer.addChild(hint);
    }

    const items = this.inventoryIds();
    const row = new Container();
    row.position.set(16 + this.invScroll, INV_Y + 58);
    items.forEach((item, i) => {
      const cell = new Container();
      cell.position.set(56 + i * 112, 48);
      const slot = new Graphics().roundRect(-48, -42, 96, 84, 12).fill(PALETTE.cream).stroke({
        width: this.held?.id === item.id ? 5 : 3,
        color: this.held?.id === item.id ? PALETTE.terracotta : PALETTE.ink,
      });
      const art = item.kind === 'sticker' ? drawPlacedSticker(item.id) : drawDecor(item.id);
      const { w, h } = this.itemSize(item);
      art.scale.set(Math.min(70 / w, 58 / h, 1));
      cell.addChild(slot, art);
      cell.eventMode = 'static';
      cell.cursor = 'pointer';
      cell.on('pointertap', () => {
        this.held = this.held?.id === item.id ? null : item;
        this.selected = null;
        audio.play('pop');
        this.rebuildRoom();
        this.rebuildInventory();
      });
      row.addChild(cell);
    });
    if (items.length === 0) {
      const empty = label(this.tab === 'furniture' ? 'Buy furniture in the shop.' : 'Find stickers in levels.', {
        fontSize: 20,
        fill: PALETTE.parchment,
      });
      empty.position.set(DESIGN_W / 2 - 16, 48);
      row.addChild(empty);
    }
    const clip = new Graphics().rect(0, INV_Y + 52, DESIGN_W, INV_H - 52).fill(0xffffff);
    row.mask = clip;
    this.invLayer.addChild(clip, row);

    row.eventMode = 'static';
    row.hitArea = new Rectangle(0, 0, Math.max(DESIGN_W, items.length * 112 + 32), 100);
    row.on('pointerdown', (e) => {
      this.invDrag = true;
      this.invStart = e.globalX;
      this.deselect();
    });
    row.on('pointermove', (e) => {
      if (!this.invDrag) return;
      this.invScroll += e.globalX - this.invStart;
      this.invStart = e.globalX;
      const min = Math.min(0, DESIGN_W - 32 - items.length * 112);
      this.invScroll = Math.min(0, Math.max(min, this.invScroll));
      row.x = 16 + this.invScroll;
    });
    const end = () => {
      this.invDrag = false;
    };
    row.on('pointerup', end);
    row.on('pointerupoutside', end);
  }

  private local(gx: number, gy: number) {
    // Pointer events arrive in renderer space; convert through the room layer.
    const p = this.roomLayer.toLocal({ x: gx, y: gy });
    return { x: p.x, y: p.y };
  }

  private toItemLocal(item: PlacedItem, x: number, y: number): { x: number; y: number } {
    const s = item.scale ?? 1;
    const a = (-item.rot * Math.PI) / 180;
    const dx = x - item.x;
    const dy = y - item.y;
    return {
      x: (dx * Math.cos(a) - dy * Math.sin(a)) / s,
      y: (dx * Math.sin(a) + dy * Math.cos(a)) / s,
    };
  }

  private cornerHit(item: PlacedItem, x: number, y: number): boolean {
    const { w, h } = this.itemSize(item);
    const p = this.toItemLocal(item, x, y);
    const reach = HANDLE / (item.scale ?? 1) + 8;
    return (
      (Math.abs(p.x + w / 2) <= reach && Math.abs(p.y + h / 2) <= reach) ||
      (Math.abs(p.x - w / 2) <= reach && Math.abs(p.y + h / 2) <= reach) ||
      (Math.abs(p.x + w / 2) <= reach && Math.abs(p.y - h / 2) <= reach) ||
      (Math.abs(p.x - w / 2) <= reach && Math.abs(p.y - h / 2) <= reach)
    );
  }

  private hitPlaced(x: number, y: number): number | null {
    const order = this.host.save.placed
      .map((item, i) => ({ item, i }))
      .sort((a, b) => (b.item.layer ?? b.i) - (a.item.layer ?? a.i));
    for (const { item, i } of order) {
      const { w, h } = this.itemSize(item);
      const p = this.toItemLocal(item, x, y);
      const padX = Math.max(10, (76 / (item.scale ?? 1) - w) / 2);
      const padY = Math.max(10, (76 / (item.scale ?? 1) - h) / 2);
      if (Math.abs(p.x) <= w / 2 + padX && Math.abs(p.y) <= h / 2 + padY) return i;
    }
    return null;
  }

  private onRoomDown(gx: number, gy: number): void {
    const p = this.local(gx, gy);
    this.pressPoint = p;
    this.dragged = false;
    this.placedThisPress = false;
    if (this.held) {
      this.placeHeld(p.x, p.y);
      this.placedThisPress = true;
      return;
    }

    // Scale and move are only available after the item is already highlighted.
    if (this.selected !== null) {
      const current = this.host.save.placed[this.selected];
      if (current && this.cornerHit(current, p.x, p.y)) {
        this.dragIndex = this.selected;
        this.dragMode = 'scale';
        this.scaleStart = {
          dist: Math.max(8, Math.hypot(p.x - current.x, p.y - current.y)),
          scale: current.scale ?? 1,
        };
        return;
      }
      if (current && this.hitPlaced(p.x, p.y) === this.selected) {
        this.dragIndex = this.selected;
        this.dragMode = 'move';
        this.dragOff = { x: current.x - p.x, y: current.y - p.y };
        return;
      }
    }

    const i = this.hitPlaced(p.x, p.y);
    if (i === null) {
      this.deselect();
      return;
    }
    this.selected = i;
    this.bringToFront(i);
    this.host.persist();
    this.rebuildRoom();
    this.rebuildInventory();
  }

  private onRoomMove(gx: number, gy: number): void {
    if (this.dragIndex === null || !this.dragMode) return;
    const p = this.local(gx, gy);
    if (!this.dragged && Math.hypot(p.x - this.pressPoint.x, p.y - this.pressPoint.y) < 8) return;
    this.dragged = true;
    const item = this.host.save.placed[this.dragIndex];
    if (this.dragMode === 'scale') {
      const dist = Math.max(8, Math.hypot(p.x - item.x, p.y - item.y));
      item.scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, this.scaleStart.scale * (dist / this.scaleStart.dist)));
      this.rebuildRoom();
      return;
    }
    const { w, h } = this.itemSize(item);
    const s = item.scale ?? 1;
    item.x = Math.round(Math.min(ROOM.w - (w * s) / 2, Math.max((w * s) / 2, p.x + this.dragOff.x)));
    item.y = Math.round(Math.min(ROOM.h - (h * s) / 2, Math.max((h * s) / 2, p.y + this.dragOff.y)));
    const view = this.itemViews[this.dragIndex];
    if (view) view.position.set(item.x, item.y);
  }

  private onRoomUp(): void {
    const tapped = this.selected;
    const wasDrag = this.dragged;
    if (this.dragIndex !== null && this.dragged) this.host.persist();
    this.dragIndex = null;
    this.dragMode = null;
    this.dragged = false;
    if (wasDrag || tapped === null || this.placedThisPress) {
      this.placedThisPress = false;
      return;
    }

    const now = performance.now();
    if (this.lastTapIndex === tapped && now - this.lastTapAt < 400) {
      this.lastTapIndex = null;
      this.lastTapAt = 0;
      this.storeSelected();
      return;
    }
    this.lastTapIndex = tapped;
    this.lastTapAt = now;
  }

  private deselect(): void {
    if (this.selected === null) return;
    this.selected = null;
    this.lastTapIndex = null;
    this.rebuildRoom();
    this.rebuildInventory();
  }

  private placeHeld(x: number, y: number): void {
    if (!this.held) return;
    const { w, h } = this.itemSize(this.held);
    this.host.save.placed.push({
      id: this.held.id,
      kind: this.held.kind,
      x: Math.round(Math.min(ROOM.w - w / 2, Math.max(w / 2, x))),
      y: Math.round(Math.min(ROOM.h - h / 2, Math.max(h / 2, y))),
      rot: 0,
      scale: 1,
      layer: 0,
    });
    this.held = null;
    this.selected = this.host.save.placed.length - 1;
    this.bringToFront(this.selected);
    this.lastTapIndex = null;
    this.host.persist();
    audio.play('place');
    this.rebuildRoom();
    this.rebuildInventory();
  }

  private rotateSelected(): void {
    if (this.selected === null) return;
    const item = this.host.save.placed[this.selected];
    item.rot = (item.rot + 90) % 360;
    this.host.persist();
    audio.play('pop');
    this.rebuildRoom();
  }

  private storeSelected(): void {
    if (this.selected === null) return;
    this.host.save.placed.splice(this.selected, 1);
    this.selected = null;
    this.lastTapIndex = null;
    this.host.persist();
    audio.play('undo');
    this.rebuildRoom();
    this.rebuildInventory();
  }
}
