import { Container, Graphics, Text, type TextStyleOptions } from 'pixi.js';
import { PALETTE } from '../game/kinds';
import { FONT } from './layout';

export function label(text: string, style: TextStyleOptions = {}): Text {
  const t = new Text({
    text,
    style: { fontFamily: FONT, fontSize: 28, fill: PALETTE.ink, ...style },
  });
  t.anchor.set(0.5);
  return t;
}

export function button(text: string, w: number, h: number, onTap: () => void, color = PALETTE.mustard): Container {
  const c = new Container();
  const bg = new Graphics()
    .roundRect(-w / 2, -h / 2 + 6, w, h, 18)
    .fill(PALETTE.ink)
    .roundRect(-w / 2, -h / 2, w, h, 18)
    .fill(color)
    .stroke({ width: 4, color: PALETTE.ink })
    .roundRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 14, 12)
    .stroke({ width: 1.6, color: PALETTE.cream, alpha: 0.45 });
  const t = label(text, { fontSize: Math.min(34, h * 0.42), fontWeight: 'bold' });
  c.addChild(bg, t);
  c.eventMode = 'static';
  c.cursor = 'pointer';
  c.on('pointerdown', () => c.scale.set(0.95));
  c.on('pointerup', () => c.scale.set(1));
  c.on('pointerupoutside', () => c.scale.set(1));
  c.on('pointertap', onTap);
  return c;
}

export function panel(w: number, h: number, fill: number = PALETTE.parchment): Graphics {
  return new Graphics()
    .roundRect(-w / 2, -h / 2 + 5, w, h, 24)
    .fill({ color: PALETTE.ink, alpha: 0.18 })
    .roundRect(-w / 2, -h / 2, w, h, 24)
    .fill(fill)
    .stroke({ width: 5, color: PALETTE.ink });
}
