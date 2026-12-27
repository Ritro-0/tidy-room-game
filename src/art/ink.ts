import { Graphics } from 'pixi.js';

export const INK = 0x3b2416;
export const CREAM = 0xf6ecd2;
export const MUSTARD = 0xd9a441;
export const TERRACOTTA = 0xc0623b;
export const SAGE = 0x8fa67a;
export const OLIVE = 0x6e7b3a;
export const BROWN = 0x7a4e2d;
export const TEAL = 0x3fb6b0;
export const PLUM = 0x8e4e7a;
export const SKY = 0x7fa9c4;
export const ROSE = 0xd98c8c;
export const SLATE = 0x6b7280;
export const PARCHMENT = 0xefe2c2;
export const WOOD = 0x8a5a32;

export const STROKE = { width: 3.2, color: INK, join: 'round' as const, cap: 'round' as const };

export function inkStroke(width = 3.2) {
  return { width, color: INK, join: 'round' as const, cap: 'round' as const };
}

/** Short diagonal hatch marks, kept inside a box so silhouettes stay readable. */
export function hatch(g: Graphics, x: number, y: number, w: number, h: number, count = 4): void {
  for (let i = 0; i < count; i++) {
    const t = (i + 1) / (count + 1);
    const x0 = x + w * t;
    g.moveTo(x0, y + h).lineTo(x0 + w * 0.18, y).stroke({ width: 1.4, color: INK, alpha: 0.28 });
  }
}

export function blob(g: Graphics, x: number, y: number, rx: number, ry: number, fill: number): void {
  g.ellipse(x, y, rx, ry).fill(fill).stroke(inkStroke());
}
