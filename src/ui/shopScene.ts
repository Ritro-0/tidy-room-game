import { Container, Graphics, Rectangle } from 'pixi.js';
import { audio } from '../game/audio';
import { AVATAR_DECOR, DECOR, FINISHES } from '../game/catalog';
import { PALETTE } from '../game/kinds';
import { buyAvatarDecor, buyDecor, buyFinish, ownsFinish } from '../game/save';
import { DESIGN_H, DESIGN_W } from './layout';
import { drawDecor } from './decorView';
import { addHeader, addHub, HUB_H } from './hub';
import { pickPhoto } from './photo';
import type { Host, Scene } from './scene';
import { button, label, panel } from './widgets';

const LIST_TOP = 112;
const LIST_H = DESIGN_H - HUB_H - LIST_TOP;

export class ShopScene implements Scene {
  readonly view = new Container();
  private readonly list = new Container();
  private dragY = 0;
  private dragging = false;
  private minY = 0;

  constructor(private readonly host: Host) {
    this.view.addChild(new Graphics().rect(0, 0, DESIGN_W, DESIGN_H).fill(PALETTE.parchment));
    addHeader(this.view, host, 'Shop');

    const catcher = new Container();
    catcher.hitArea = new Rectangle(0, LIST_TOP, DESIGN_W, LIST_H);
    catcher.eventMode = 'static';
    this.view.addChild(catcher);
    const clip = new Graphics().rect(0, LIST_TOP, DESIGN_W, LIST_H).fill(0xffffff);
    this.list.mask = clip;
    this.view.addChild(clip, this.list);
    this.rebuild();

    this.view.eventMode = 'static';
    this.view.on('pointerdown', (e) => {
      const y = this.view.toLocal(e.global).y;
      if (y < LIST_TOP || y > LIST_TOP + LIST_H) return;
      this.dragging = true;
      this.dragY = y;
    });
    this.view.on('pointermove', (e) => {
      if (!this.dragging) return;
      const y = this.view.toLocal(e.global).y;
      this.list.y += y - this.dragY;
      this.dragY = y;
      this.list.y = Math.min(LIST_TOP, Math.max(this.minY, this.list.y));
    });
    const end = () => {
      this.dragging = false;
    };
    this.view.on('pointerup', end);
    this.view.on('pointerupoutside', end);
    addHub(this.view, host, 'shop');
  }

  destroy(): void {
    this.view.destroy({ children: true });
  }

  private rebuild(): void {
    this.list.removeChildren().forEach((c) => c.destroy({ children: true }));
    this.list.y = LIST_TOP;
    let i = 0;

    const addHeading = (text: string) => {
      const h = label(text, { fontSize: 24, fontWeight: 'bold', fill: PALETTE.ink });
      h.position.set(DESIGN_W / 2, 28 + i * 130);
      this.list.addChild(h);
      i += 0.45;
    };

    addHeading('Walls and floors');
    FINISHES.filter((f) => f.price > 0 || f.kind === 'wallpaper' || f.kind === 'floor').forEach((f) => {
      const row = new Container();
      row.position.set(DESIGN_W / 2, 70 + i * 130);
      const bg = panel(640, 118, PALETTE.cream);
      const swatch = new Graphics().roundRect(-270, -36, 80, 72, 10).fill(swatchColor(f.id)).stroke({ width: 3, color: PALETTE.ink });
      const name = label(f.name, { fontSize: 28, fontWeight: 'bold' });
      name.anchor.set(0, 0.5);
      name.position.set(-160, -16);
      const owned = ownsFinish(this.host.save, f.id);
      const applied = f.kind === 'wallpaper' ? this.host.save.wallpaper === f.id : this.host.save.floor === f.id;
      const price = label(owned ? (applied ? 'In the room' : 'Owned') : `${f.price} coins`, {
        fontSize: 22,
        fill: owned ? PALETTE.olive : PALETTE.ink,
      });
      price.anchor.set(0, 0.5);
      price.position.set(-160, 20);
      row.addChild(bg, swatch, name, price);
      if (!owned) {
        const can = this.host.save.coins >= f.price;
        const buy = button('Buy', 130, 64, () => {
          if (!buyFinish(this.host.save, f.id, f.price)) {
            audio.play('blocked');
            return;
          }
          this.applyFinish(f.id, f.kind);
          this.host.persist();
          audio.play('buy');
          this.host.showShop();
        }, can ? PALETTE.mustard : PALETTE.parchmentDark);
        buy.position.set(220, 0);
        row.addChild(buy);
      } else if (f.photo) {
        const photo = button(this.host.save.customWall ? 'Change' : 'Photo', 130, 64, () => void this.choosePhoto(), PALETTE.sky);
        photo.position.set(220, 0);
        row.addChild(photo);
      } else {
        const use = button(applied ? 'Using' : 'Use', 130, 64, () => {
          this.applyFinish(f.id, f.kind);
          this.host.persist();
          audio.play('place');
          this.host.showShop();
        }, applied ? PALETTE.parchmentDark : PALETTE.sky);
        use.position.set(220, 0);
        row.addChild(use);
      }
      this.list.addChild(row);
      i += 1;
    });

    addHeading('Furniture');
    const items = DECOR.filter((d) => d.price > 0);
    items.forEach((d) => {
      const row = new Container();
      row.position.set(DESIGN_W / 2, 70 + i * 130);
      const bg = panel(640, 118, PALETTE.cream);
      const art = drawDecor(d.id);
      const s = Math.min(90 / d.w, 80 / d.h, 1);
      art.scale.set(s);
      art.position.set(-230, 0);
      const name = label(d.name, { fontSize: 28, fontWeight: 'bold' });
      name.anchor.set(0, 0.5);
      name.position.set(-160, -16);
      const owned = this.host.save.owned.includes(d.id);
      const price = label(owned ? 'Owned' : `${d.price} coins`, { fontSize: 22, fill: owned ? PALETTE.olive : PALETTE.ink });
      price.anchor.set(0, 0.5);
      price.position.set(-160, 20);
      row.addChild(bg, art, name, price);
      if (!owned) {
        const can = this.host.save.coins >= d.price;
        const buy = button('Buy', 130, 64, () => {
          if (!buyDecor(this.host.save, d.id, d.price)) {
            audio.play('blocked');
            return;
          }
          this.host.persist();
          audio.play('buy');
          this.host.showShop();
        }, can ? PALETTE.mustard : PALETTE.parchmentDark);
        buy.position.set(220, 0);
        row.addChild(buy);
      }
      this.list.addChild(row);
      i += 1;
    });

    addHeading('Avatar');
    AVATAR_DECOR.forEach((d) => {
      const row = new Container();
      row.position.set(DESIGN_W / 2, 70 + i * 130);
      const bg = panel(640, 118, PALETTE.cream);
      const name = label(d.name, { fontSize: 28, fontWeight: 'bold' });
      name.anchor.set(0, 0.5);
      name.position.set(-160, -16);
      const owned = this.host.save.avatarOwned.includes(d.id);
      const worn = this.host.save.avatarWorn[d.slot] === d.id;
      const price = label(owned ? (worn ? 'Worn' : 'Owned') : `${d.price} coins`, {
        fontSize: 22,
        fill: owned ? PALETTE.olive : PALETTE.ink,
      });
      price.anchor.set(0, 0.5);
      price.position.set(-160, 20);
      const tag = label(d.slot, { fontSize: 18, fill: PALETTE.ink, fontStyle: 'italic' });
      tag.position.set(-230, 0);
      row.addChild(bg, tag, name, price);
      if (!owned) {
        const can = this.host.save.coins >= d.price;
        const buy = button('Buy', 130, 64, () => {
          if (!buyAvatarDecor(this.host.save, d.id, d.price)) {
            audio.play('blocked');
            return;
          }
          this.host.save.avatarWorn[d.slot] = d.id;
          this.host.persist();
          audio.play('buy');
          this.host.showShop();
        }, can ? PALETTE.mustard : PALETTE.parchmentDark);
        buy.position.set(220, 0);
        row.addChild(buy);
      } else {
        const wear = button(worn ? 'Remove' : 'Wear', 130, 64, () => {
          this.host.save.avatarWorn[d.slot] = worn ? undefined : d.id;
          this.host.persist();
          audio.play('pop');
          this.host.showShop();
        }, worn ? PALETTE.parchmentDark : PALETTE.sky);
        wear.position.set(220, 0);
        row.addChild(wear);
      }
      this.list.addChild(row);
      i += 1;
    });
    this.minY = LIST_TOP - Math.max(0, i * 130 - LIST_H + 40);
  }

  private applyFinish(id: string, kind: 'wallpaper' | 'floor'): void {
    if (kind === 'wallpaper') this.host.save.wallpaper = id;
    else this.host.save.floor = id;
  }

  private async choosePhoto(): Promise<void> {
    const photo = await pickPhoto();
    if (!photo) return;
    this.host.save.customWall = photo;
    this.host.save.wallpaper = 'wall-photo';
    this.host.persist();
    audio.play('place');
    this.host.showShop();
  }
}

function swatchColor(id: string): number {
  if (id === 'wall-stripe') return 0xd9c49a;
  if (id === 'wall-dots') return 0xf0e2c4;
  if (id === 'wall-garden') return 0xd7e0c4;
  if (id === 'wall-photo') return 0x7fa9c4;
  if (id === 'floor-dark') return 0x8a5a32;
  if (id === 'floor-cream') return 0xf3e6c8;
  if (id === 'floor-oak') return 0xe7d7b4;
  return 0xe4d2ad;
}
