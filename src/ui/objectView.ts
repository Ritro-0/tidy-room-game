import { Container, Graphics } from 'pixi.js';
import { PALETTE, kindDef } from '../game/kinds';
import type { KindDef, PlacedObject } from '../game/types';
import { label } from './widgets';

function shade(color: number, f: number): number {
  const r = Math.min(255, Math.round(((color >> 16) & 0xff) * f));
  const g = Math.min(255, Math.round(((color >> 8) & 0xff) * f));
  const b = Math.min(255, Math.round((color & 0xff) * f));
  return (r << 16) | (g << 8) | b;
}

function shapePath(g: Graphics, k: KindDef, w: number, h: number): Graphics {
  if (k.shape === 'ellipse') return g.ellipse(0, 0, w / 2, h / 2);
  if (k.shape === 'round') return g.roundRect(-w / 2, -h / 2, w, h, Math.min(w, h) * 0.35);
  return g.roundRect(-w / 2, -h / 2, w, h, 6);
}

function isDark(color: number): boolean {
  const lum = 0.299 * ((color >> 16) & 0xff) + 0.587 * ((color >> 8) & 0xff) + 0.114 * (color & 0xff);
  return lum < 110;
}

/** Placeholder art for a kind, centered on (0, 0). Replaced by illustrated objects in the art pass. */
export function drawKind(kindId: string, w: number, h: number): Container {
  const k = kindDef(kindId);
  const c = new Container();
  const g = new Graphics();
  shapePath(g, k, w, h).fill(k.color).stroke({ width: 4, color: PALETTE.ink });
  shapePath(g, k, w * 0.8, h * 0.18).fill({ color: shade(k.color, 1.25), alpha: 0.6 });
  g.position.set(0, 0);
  c.addChild(g);
  const t = label(k.name, {
    fontSize: Math.max(12, Math.min(20, w / 4.5)),
    fill: isDark(k.color) ? PALETTE.cream : PALETTE.ink,
    fontWeight: 'bold',
  });
  c.addChild(t);
  return c;
}

export function drawSticker(size: number): Container {
  const c = new Container();
  const glow = new Graphics().circle(0, 0, size * 0.75).fill({ color: 0xfff2a8, alpha: 0.45 });
  const points: number[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? size / 2 : size / 4.4;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    points.push(Math.cos(a) * r, Math.sin(a) * r);
  }
  const star = new Graphics().poly(points).fill(0xf4c542).stroke({ width: 4, color: PALETTE.ink });
  c.addChild(glow, star);
  c.label = 'sticker';
  return c;
}

export function createObjectView(o: PlacedObject): Container {
  const view = new Container();
  view.addChild(o.stickerId ? drawSticker(o.w) : drawKind(o.kind, o.w, o.h));
  view.position.set(o.x, o.y);
  view.eventMode = 'static';
  view.cursor = 'pointer';
  return view;
}
