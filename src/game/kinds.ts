import type { KindDef } from './types';

export const PALETTE = {
  ink: 0x3b2416,
  parchment: 0xefe2c2,
  parchmentDark: 0xd9c49a,
  mustard: 0xd9a441,
  terracotta: 0xc0623b,
  sage: 0x8fa67a,
  olive: 0x6e7b3a,
  brown: 0x7a4e2d,
  cream: 0xf6ecd2,
  teal: 0x3fb6b0,
  plum: 0x8e4e7a,
  sky: 0x7fa9c4,
  rose: 0xd98c8c,
  slate: 0x6b7280,
};

const P = PALETTE;

/** Placeholder catalog until the real art pass replaces these with illustrated objects. */
export const KINDS: KindDef[] = [
  { id: 'book', name: 'Book', w: 90, h: 64, color: P.terracotta, shape: 'rect' },
  { id: 'mug', name: 'Mug', w: 60, h: 70, color: P.cream, shape: 'round' },
  { id: 'sock', name: 'Sock', w: 74, h: 48, color: P.rose, shape: 'round' },
  { id: 'pillow', name: 'Pillow', w: 140, h: 100, color: P.sage, shape: 'round' },
  { id: 'plant', name: 'Plant', w: 84, h: 120, color: P.olive, shape: 'round' },
  { id: 'lamp', name: 'Lamp', w: 70, h: 140, color: P.mustard, shape: 'round' },
  { id: 'teddy', name: 'Teddy', w: 100, h: 110, color: P.brown, shape: 'ellipse' },
  { id: 'shoe', name: 'Shoe', w: 96, h: 50, color: P.plum, shape: 'round' },
  { id: 'hat', name: 'Hat', w: 116, h: 70, color: P.mustard, shape: 'ellipse' },
  { id: 'box', name: 'Box', w: 150, h: 110, color: P.parchmentDark, shape: 'rect' },
  { id: 'blanket', name: 'Blanket', w: 220, h: 140, color: P.sky, shape: 'round' },
  { id: 'laptop', name: 'Laptop', w: 140, h: 90, color: P.slate, shape: 'rect' },
  { id: 'vase', name: 'Vase', w: 60, h: 104, color: P.teal, shape: 'ellipse' },
  { id: 'clock', name: 'Clock', w: 84, h: 84, color: P.cream, shape: 'ellipse' },
  { id: 'candle', name: 'Candle', w: 40, h: 84, color: P.cream, shape: 'rect' },
  { id: 'scarf', name: 'Scarf', w: 170, h: 52, color: P.terracotta, shape: 'round' },
  { id: 'apple', name: 'Apple', w: 52, h: 52, color: 0xb8432f, shape: 'ellipse' },
  { id: 'key', name: 'Key', w: 54, h: 30, color: P.mustard, shape: 'round' },
  { id: 'glasses', name: 'Glasses', w: 76, h: 32, color: P.ink, shape: 'round' },
  { id: 'remote', name: 'Remote', w: 40, h: 96, color: P.slate, shape: 'round' },
  { id: 'record', name: 'Record', w: 110, h: 110, color: 0x2a2a2a, shape: 'ellipse' },
  { id: 'camera', name: 'Camera', w: 86, h: 62, color: P.brown, shape: 'rect' },
  { id: 'yarn', name: 'Yarn', w: 62, h: 62, color: P.plum, shape: 'ellipse' },
  { id: 'teapot', name: 'Teapot', w: 104, h: 84, color: P.sky, shape: 'ellipse' },
  { id: 'frame', name: 'Frame', w: 110, h: 90, color: P.mustard, shape: 'rect' },
  { id: 'letter', name: 'Letter', w: 80, h: 56, color: P.cream, shape: 'rect' },
];

export const STICKER_SIZE = 52;

const byId = new Map(KINDS.map((k) => [k.id, k]));

export function kindDef(id: string): KindDef {
  const k = byId.get(id);
  if (!k) throw new Error(`Unknown kind: ${id}`);
  return k;
}
