import { Container, Graphics } from 'pixi.js';
import { STICKER_KINDS, stickerName } from '../game/catalog';
import { PALETTE } from '../game/kinds';
import { DESIGN_H, DESIGN_W } from './layout';
import { addHeader, addHub, HUB_H } from './hub';
import { drawSticker } from './objectView';
import type { Host, Scene } from './scene';
import { label } from './widgets';

const LIST_TOP = 112;
const LIST_H = DESIGN_H - HUB_H - LIST_TOP;
const COLS = 4;

export class AlbumScene implements Scene {
  readonly view = new Container();
  private readonly list = new Container();
  private dragY = 0;
  private dragging = false;
  private minY = 0;

  constructor(host: Host) {
    this.view.addChild(new Graphics().rect(0, 0, DESIGN_W, DESIGN_H).fill(PALETTE.parchment));
    addHeader(this.view, host, 'Stickers');

    const entries = STICKER_KINDS.map((s) => ({
      id: s.id,
      name: s.name,
      locked: !host.save.stickers.includes(s.id),
    }));

    const clip = new Graphics().rect(0, LIST_TOP, DESIGN_W, LIST_H).fill(0xffffff);
    this.list.mask = clip;
    this.view.addChild(clip, this.list);
    this.list.y = LIST_TOP;

    const found = entries.filter((e) => !e.locked).length;
    const tally = label(`${found} of ${entries.length} found`, { fontSize: 22, fontStyle: 'italic' });
    tally.position.set(DESIGN_W / 2, 36);
    this.list.addChild(tally);

    entries.forEach((e, i) => {
      const col = i % COLS;
      const row = Math.floor(i / COLS);
      const cell = new Container();
      cell.position.set(100 + col * 170, 120 + row * 180);
      const slot = new Graphics().roundRect(-70, -70, 140, 140, 16).fill(PALETTE.cream).stroke({ width: 4, color: PALETTE.ink });
      cell.addChild(slot);
      if (e.locked) {
        const q = label('?', { fontSize: 48, fill: PALETTE.parchmentDark });
        cell.addChild(q);
        cell.alpha = 0.7;
      } else {
        cell.addChild(drawSticker(72, e.id));
      }
      const cap = label(e.locked ? 'Hidden' : stickerName(e.id), { fontSize: 18 });
      cap.position.set(0, 86);
      cell.addChild(cap);
      this.list.addChild(cell);
    });

    const rows = Math.ceil(entries.length / COLS);
    this.minY = LIST_TOP - Math.max(0, rows * 180 + 80 - LIST_H);

    this.view.eventMode = 'static';
    this.view.on('pointerdown', (ev) => {
      const y = this.view.toLocal(ev.global).y;
      if (y < LIST_TOP || y > LIST_TOP + LIST_H) return;
      this.dragging = true;
      this.dragY = y;
    });
    this.view.on('pointermove', (ev) => {
      if (!this.dragging) return;
      const y = this.view.toLocal(ev.global).y;
      this.list.y += y - this.dragY;
      this.dragY = y;
      this.list.y = Math.min(LIST_TOP, Math.max(this.minY, this.list.y));
    });
    const end = () => {
      this.dragging = false;
    };
    this.view.on('pointerup', end);
    this.view.on('pointerupoutside', end);
    addHub(this.view, host, 'album');
  }

  destroy(): void {
    this.view.destroy({ children: true });
  }
}
