export type DecorCategory = 'floor' | 'furniture' | 'wall';

export interface FinishDef {
  id: string;
  name: string;
  kind: 'wallpaper' | 'floor';
  price: number;
  photo?: boolean;
}

export const FINISHES: FinishDef[] = [
  { id: 'wall-plain', name: 'Plain wall', kind: 'wallpaper', price: 0 },
  { id: 'wall-stripe', name: 'Stripe paper', kind: 'wallpaper', price: 25 },
  { id: 'wall-dots', name: 'Dot paper', kind: 'wallpaper', price: 25 },
  { id: 'wall-garden', name: 'Garden paper', kind: 'wallpaper', price: 40 },
  { id: 'wall-photo', name: 'Photo wall', kind: 'wallpaper', price: 90, photo: true },
  { id: 'floor-oak', name: 'Oak boards', kind: 'floor', price: 0 },
  { id: 'floor-dark', name: 'Dark boards', kind: 'floor', price: 25 },
  { id: 'floor-cream', name: 'Cream boards', kind: 'floor', price: 25 },
];

export const STICKER_KINDS = [
  { id: 'cat', name: 'Cat' },
  { id: 'dog', name: 'Dog' },
  { id: 'bear', name: 'Bear' },
  { id: 'mouse', name: 'Mouse' },
  { id: 'horse', name: 'Horse' },
  { id: 'zebra', name: 'Zebra' },
  { id: 'giraffe', name: 'Giraffe' },
  { id: 'elephant', name: 'Elephant' },
  { id: 'tiger', name: 'Tiger' },
  { id: 'lion', name: 'Lion' },
  { id: 'rainbow', name: 'Rainbow' },
] as const;

export function stickerForLevel(level: number): string | null {
  if (level < 2) return null;
  return STICKER_KINDS[(level - 2) % STICKER_KINDS.length].id;
}

export function stickerName(id: string): string {
  return STICKER_KINDS.find((s) => s.id === id)?.name ?? id;
}

export interface DecorDef {
  id: string;
  name: string;
  category: DecorCategory;
  price: number;
  w: number;
  h: number;
  color: number;
}

/** Placeholder furniture until the art pass. Price 0 means the player starts with it. */
export const DECOR: DecorDef[] = [
  { id: 'rug', name: 'Rug', category: 'floor', price: 0, w: 220, h: 140, color: 0xc0623b },
  { id: 'stool', name: 'Stool', category: 'furniture', price: 0, w: 70, h: 70, color: 0x7a4e2d },
  { id: 'plant', name: 'Plant', category: 'furniture', price: 0, w: 80, h: 110, color: 0x6e7b3a },
  { id: 'lamp', name: 'Lamp', category: 'furniture', price: 25, w: 60, h: 130, color: 0xd9a441 },
  { id: 'table', name: 'Table', category: 'furniture', price: 40, w: 160, h: 100, color: 0x8a5a32 },
  { id: 'chair', name: 'Chair', category: 'furniture', price: 35, w: 80, h: 100, color: 0xc0623b },
  { id: 'desk', name: 'Desk', category: 'furniture', price: 55, w: 180, h: 90, color: 0x6b4a2b },
  { id: 'shelf', name: 'Bookshelf', category: 'furniture', price: 60, w: 120, h: 170, color: 0x7a4e2d },
  { id: 'sofa', name: 'Sofa', category: 'furniture', price: 80, w: 220, h: 110, color: 0x8fa67a },
  { id: 'bed', name: 'Bed', category: 'furniture', price: 90, w: 200, h: 150, color: 0x7fa9c4 },
  { id: 'wardrobe', name: 'Wardrobe', category: 'furniture', price: 70, w: 130, h: 180, color: 0x5c3d24 },
  { id: 'nightstand', name: 'Nightstand', category: 'furniture', price: 30, w: 80, h: 80, color: 0x8a5a32 },
  { id: 'window', name: 'Window', category: 'wall', price: 45, w: 140, h: 120, color: 0x7fa9c4 },
  { id: 'picture', name: 'Picture', category: 'wall', price: 20, w: 100, h: 80, color: 0xd9a441 },
  { id: 'clock', name: 'Wall clock', category: 'wall', price: 25, w: 70, h: 70, color: 0xf6ecd2 },
  { id: 'cushion', name: 'Cushion', category: 'floor', price: 15, w: 90, h: 70, color: 0xd98c8c },
  { id: 'tea', name: 'Tea set', category: 'furniture', price: 20, w: 90, h: 60, color: 0x3fb6b0 },
  { id: 'rocker', name: 'Rocker', category: 'furniture', price: 65, w: 110, h: 120, color: 0xc0623b },
  { id: 'candles', name: 'Candles', category: 'furniture', price: 20, w: 70, h: 90, color: 0xf6ecd2 },
  { id: 'tv', name: 'TV', category: 'furniture', price: 55, w: 150, h: 110, color: 0x6b7280 },
];

const byId = new Map(DECOR.map((d) => [d.id, d]));

export function decorDef(id: string): DecorDef {
  const d = byId.get(id);
  if (!d) throw new Error(`Unknown decor: ${id}`);
  return d;
}

export const STARTER_DECOR = DECOR.filter((d) => d.price === 0).map((d) => d.id);

export interface AvatarDecorDef {
  id: string;
  name: string;
  price: number;
  slot: 'head' | 'neck' | 'face' | 'eyes' | 'body';
}

export const AVATAR_DECOR: AvatarDecorDef[] = [
  { id: 'bow', name: 'Bow', price: 20, slot: 'head' },
  { id: 'flower', name: 'Flower', price: 15, slot: 'head' },
  { id: 'bowtie', name: 'Bow tie', price: 20, slot: 'neck' },
  { id: 'blush', name: 'Blush', price: 15, slot: 'face' },
  { id: 'glasses', name: 'Glasses', price: 20, slot: 'eyes' },
  { id: 'tuxedo', name: 'Tuxedo', price: 45, slot: 'body' },
  { id: 'astronaut', name: 'Astronaut suit', price: 70, slot: 'body' },
];

export const STICKER_SIZE = { w: 64, h: 64 };

export function stickerLevel(id: string): number {
  const n = Number(id.replace('level-', ''));
  return Number.isFinite(n) ? n : 0;
}
