import { Container, Rectangle } from 'pixi.js';
import { drawObjectArt } from '../art/objects';
import { drawStickerArt } from '../art/stickers';
import type { PlacedObject } from '../game/types';

/** Finger-sized target in design pixels. Thin drawings like glasses only hit their ink otherwise. */
const MIN_TAP = 76;
const TAP_PAD = 12;

function tapBox(w: number, h: number): Rectangle {
  const hitW = Math.max(w + TAP_PAD * 2, MIN_TAP);
  const hitH = Math.max(h + TAP_PAD * 2, MIN_TAP);
  return new Rectangle(-hitW / 2, -hitH / 2, hitW, hitH);
}

export function drawKind(kindId: string, w: number, h: number): Container {
  return drawObjectArt(kindId, w, h);
}

export function drawSticker(size: number, id = 'level-2'): Container {
  return drawStickerArt(id, size);
}

export function createObjectView(o: PlacedObject): Container {
  const view = new Container();
  view.addChild(o.stickerId ? drawStickerArt(o.stickerId, o.w) : drawObjectArt(o.kind, o.w, o.h));
  view.position.set(o.x, o.y);
  view.eventMode = 'static';
  view.cursor = 'pointer';
  view.hitArea = tapBox(o.w, o.h);
  return view;
}
