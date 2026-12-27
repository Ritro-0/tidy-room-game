import { Container, Graphics } from 'pixi.js';
import { CREAM, INK, MUSTARD, OLIVE, PARCHMENT, ROSE, SAGE, SKY, TERRACOTTA, WOOD, hatch, inkStroke } from './ink';

function paperGrain(g: Graphics, w: number, h: number): void {
  for (let i = 0; i < 48; i++) {
    const x = ((i * 97) % (w - 20)) + 10;
    const y = ((i * 53) % (h - 20)) + 10;
    g.circle(x, y, 1.2).fill({ color: INK, alpha: 0.05 });
  }
}

export function drawLevelRoom(roomW: number, roomH: number): Container {
  const c = new Container();
  const wallH = roomH * 0.28;
  const g = new Graphics();
  g.roundRect(0, 0, roomW, roomH, 18).fill(PARCHMENT);
  g.rect(0, 0, roomW, wallH).fill(0xe8d4ae);
  for (let x = 16; x < roomW; x += 42) {
    g.rect(x, 0, 14, wallH).fill({ color: 0xdcc49a, alpha: 0.35 });
  }
  g.rect(0, wallH - 28, roomW, 28).fill(0xd7c09a);
  for (let x = 10; x < roomW; x += 36) g.moveTo(x, wallH - 26).lineTo(x, wallH - 4).stroke({ width: 1.4, color: INK, alpha: 0.12 });

  g.rect(0, wallH, roomW, roomH - wallH).fill(0xe4d0a8);
  for (let y = wallH + 8, row = 0; y < roomH - 6; y += 26, row++) {
    g.moveTo(6, y).lineTo(roomW - 6, y).stroke({ width: 1.8, color: 0xc4a57a, alpha: 0.9 });
    const shift = row % 2 === 0 ? 0 : 48;
    for (let x = 20 + shift; x < roomW - 10; x += 96) {
      g.moveTo(x, y).lineTo(x, Math.min(roomH - 6, y + 26)).stroke({ width: 1.2, color: INK, alpha: 0.08 });
    }
  }
  g.rect(0, wallH - 8, roomW, 12).fill(WOOD).stroke(inkStroke(2));

  // Window with curtains.
  g.roundRect(roomW - 176, 18, 136, 112, 8).fill(0xc9a36a).stroke(inkStroke());
  g.roundRect(roomW - 168, 28, 120, 96, 6).fill(SKY).stroke(inkStroke());
  g.circle(roomW - 78, 58, 12).fill(MUSTARD);
  g.moveTo(roomW - 148, 108).lineTo(roomW - 118, 78).lineTo(roomW - 96, 100).lineTo(roomW - 70, 70).lineTo(roomW - 52, 108).stroke(inkStroke(2));
  g.moveTo(roomW - 108, 28).lineTo(roomW - 108, 124).stroke(inkStroke(2.2));
  g.moveTo(roomW - 168, 76).lineTo(roomW - 48, 76).stroke(inkStroke(2.2));
  g.moveTo(roomW - 186, 16).quadraticCurveTo(roomW - 170, 70, roomW - 184, 128).stroke({ width: 8, color: TERRACOTTA, cap: 'round' });
  g.moveTo(roomW - 32, 16).quadraticCurveTo(roomW - 48, 70, roomW - 30, 128).stroke({ width: 8, color: TERRACOTTA, cap: 'round' });

  // Shelf and a tiny plant.
  g.rect(24, 86, 100, 10).fill(WOOD).stroke(inkStroke(2));
  g.rect(36, 56, 16, 30).fill(TERRACOTTA).stroke(inkStroke(2));
  g.rect(56, 50, 16, 36).fill(SAGE).stroke(inkStroke(2));
  g.rect(76, 60, 14, 26).fill(MUSTARD).stroke(inkStroke(2));
  g.ellipse(118, 62, 12, 16).fill(OLIVE).stroke(inkStroke(2));
  g.moveTo(112, 78).lineTo(108, 86).lineTo(128, 86).lineTo(124, 78).closePath().fill(TERRACOTTA).stroke(inkStroke(2));

  hatch(g, 18, wallH + 24, 90, 46, 5);
  paperGrain(g, roomW, roomH);
  c.addChild(g);
  c.addChild(new Graphics().roundRect(0, 0, roomW, roomH, 18).stroke({ width: 6, color: INK }));
  c.addChild(new Graphics().roundRect(6, 6, roomW - 12, roomH - 12, 14).stroke({ width: 2, color: 0xcbb892, alpha: 0.8 }));
  return c;
}

const FLOORS: Record<string, { base: number; line: number; seam: number }> = {
  'floor-oak': { base: 0xe7d7b4, line: 0xcbb892, seam: 0xb08958 },
  'floor-dark': { base: 0x8a5a32, line: 0x6b4a2b, seam: 0x4e321c },
  'floor-cream': { base: 0xf3e6c8, line: 0xd9c49a, seam: 0xc4a878 },
};

export function drawHomeRoom(w: number, h: number, wallH: number, wallpaper = 'wall-plain', floor = 'floor-oak'): Container {
  const c = new Container();
  const g = new Graphics();
  const floorPaint = FLOORS[floor] ?? FLOORS['floor-oak'];
  g.roundRect(0, 0, w, h, 18).fill(floorPaint.base);

  const wall = wallpaper === 'wall-garden' ? 0xd7e0c4 : wallpaper === 'wall-dots' ? 0xf0e2c4 : wallpaper === 'wall-photo' ? 0xd9c49a : 0xe4d2ad;
  g.rect(0, 0, w, wallH).fill(wall);
  if (wallpaper === 'wall-stripe') {
    for (let x = 12; x < w; x += 28) g.rect(x, 0, 10, wallH).fill({ color: 0xd9c49a, alpha: 0.75 });
  } else if (wallpaper === 'wall-dots') {
    for (let y = 16; y < wallH - 8; y += 26) {
      for (let x = 16 + ((y / 26) % 2) * 13; x < w - 8; x += 26) g.circle(x, y, 4).fill({ color: TERRACOTTA, alpha: 0.5 });
    }
  } else if (wallpaper === 'wall-garden') {
    for (let x = 24; x < w; x += 54) {
      g.circle(x, 64, 11).fill({ color: 0x8fa67a, alpha: 0.8 });
      g.circle(x + 16, 92, 7).fill({ color: TERRACOTTA, alpha: 0.5 });
      g.circle(x - 10, 100, 5).fill({ color: MUSTARD, alpha: 0.55 });
    }
  } else if (wallpaper === 'wall-plain') {
    for (let x = 18; x < w; x += 46) g.moveTo(x, 8).lineTo(x, wallH - 10).stroke({ width: 1.2, color: INK, alpha: 0.07 });
  }

  g.rect(0, wallH - 28, w, 22).fill({ color: 0xd7c09a, alpha: wallpaper === 'wall-photo' ? 0.2 : 1 });
  for (let y = wallH + 10, row = 0; y < h - 8; y += 28, row++) {
    g.moveTo(8, y).lineTo(w - 8, y).stroke({ width: 1.8, color: floorPaint.line, alpha: 0.95 });
    const shift = row % 2 === 0 ? 18 : 62;
    for (let x = shift; x < w - 10; x += 88) {
      g.moveTo(x, y).lineTo(x, Math.min(h - 8, y + 28)).stroke({ width: 1.3, color: floorPaint.seam, alpha: 0.55 });
    }
  }
  g.rect(0, wallH - 6, w, 10).fill(WOOD).stroke(inkStroke(2));
  paperGrain(g, w, h);
  c.addChild(g);
  c.addChild(new Graphics().roundRect(0, 0, w, h, 18).stroke({ width: 5, color: INK }));
  return c;
}

export function drawIslandArt(w: number, h: number, cleared: boolean, locked: boolean): Container {
  const c = new Container();
  const g = new Graphics();
  g.ellipse(0, 30, w / 2, 16).fill({ color: 0x000000, alpha: 0.14 });
  g.ellipse(0, 12, w / 2, h / 2).fill(0x8a6238).stroke(inkStroke());
  g.ellipse(0, -2, w / 2 - 8, h / 2 - 8).fill(locked ? 0xc8c0a4 : cleared ? SAGE : 0xb7c48a).stroke(inkStroke(2.4));
  hatch(g, -22, -6, 40, 18, 3);

  g.ellipse(-w / 2 + 28, 6, 16, 8).fill(locked ? 0xb7b09a : 0x7d8f45).stroke(inkStroke(2));
  g.ellipse(w / 2 - 26, 4, 14, 7).fill(locked ? 0xb7b09a : OLIVE).stroke(inkStroke(2));

  g.rect(-22, -36, 44, 30).fill(locked ? 0xd8d0bc : CREAM).stroke(inkStroke(2.4));
  g.moveTo(-28, -36).lineTo(0, -62).lineTo(28, -36).closePath().fill(locked ? 0xb0a48c : TERRACOTTA).stroke(inkStroke(2.4));
  g.rect(-7, -24, 14, 18).fill(WOOD).stroke(inkStroke(2));
  g.rect(8, -30, 9, 9).fill(SKY).stroke(inkStroke(1.8));
  g.rect(-4, -58, 6, 12).fill(0x8a5a32).stroke(inkStroke(1.6));
  if (!locked) {
    g.circle(-34, -8, 5).fill(ROSE).stroke(inkStroke(1.6));
    g.circle(36, -4, 4).fill(MUSTARD).stroke(inkStroke(1.6));
  }
  c.addChild(g);
  return c;
}

export function drawMapSky(w: number, h: number): Graphics {
  const g = new Graphics().rect(0, 0, w, h).fill(0xe7d3a6);
  g.ellipse(w * 0.2, h + 40, 280, 160).fill(0xd9c48a);
  g.ellipse(w * 0.8, h + 20, 260, 150).fill(0xcfb87a);
  for (const [x, y, s] of [
    [80, 180, 1],
    [520, 260, 0.8],
    [200, 640, 1.1],
    [560, 820, 0.9],
    [140, 980, 0.7],
  ] as const) {
    g.ellipse(x, y, 46 * s, 16 * s).fill({ color: CREAM, alpha: 0.78 });
    g.ellipse(x + 28 * s, y + 4, 30 * s, 12 * s).fill({ color: CREAM, alpha: 0.78 });
    g.ellipse(x - 18 * s, y + 6, 22 * s, 10 * s).fill({ color: CREAM, alpha: 0.7 });
  }
  g.circle(w - 78, 156, 34).fill({ color: MUSTARD, alpha: 0.28 });
  g.circle(w - 78, 156, 26).fill(MUSTARD).stroke(inkStroke(2.4));
  paperGrain(g, w, h);
  return g;
}

export function drawAvatarStandIn(): Container {
  const c = new Container();
  const g = new Graphics();
  g.ellipse(0, 28, 16, 5).fill({ color: 0x000000, alpha: 0.15 });
  g.roundRect(-12, -2, 24, 26, 8).fill(TERRACOTTA).stroke(inkStroke(2.4));
  g.circle(0, -16, 14).fill(0xf0d2b0).stroke(inkStroke(2.4));
  g.circle(-5, -17, 1.8).fill(INK);
  g.circle(5, -17, 1.8).fill(INK);
  g.moveTo(-4, -11).quadraticCurveTo(0, -8, 4, -11).stroke(inkStroke(1.8));
  c.addChild(g);
  c.label = 'avatar';
  return c;
}

export function drawAvatarDecor(id: string): Graphics {
  const g = new Graphics();
  if (id === 'bow') {
    g.moveTo(0, 0).lineTo(-13, -9).lineTo(-11, 6).closePath().fill(0xd98c8c).stroke(inkStroke(2));
    g.moveTo(0, 0).lineTo(13, -9).lineTo(11, 6).closePath().fill(0xd98c8c).stroke(inkStroke(2));
    g.circle(0, 0, 3.2).fill(MUSTARD).stroke(inkStroke(1.6));
  } else if (id === 'bowtie') {
    g.moveTo(0, 0).lineTo(-13, -7).lineTo(-13, 7).closePath().fill(SKY).stroke(inkStroke(2));
    g.moveTo(0, 0).lineTo(13, -7).lineTo(13, 7).closePath().fill(SKY).stroke(inkStroke(2));
    g.circle(0, 0, 2.6).fill(MUSTARD).stroke(inkStroke(1.4));
  } else if (id === 'flower') {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      g.circle(Math.cos(a) * 5, Math.sin(a) * 5, 3.2).fill(ROSE).stroke(inkStroke(1.4));
    }
    g.circle(0, 0, 2.4).fill(MUSTARD);
  } else if (id === 'blush') {
    g.ellipse(-11, 0, 7, 4).fill({ color: 0xd98c8c, alpha: 0.85 });
    g.ellipse(11, 0, 7, 4).fill({ color: 0xd98c8c, alpha: 0.85 });
  } else if (id === 'glasses') {
    g.roundRect(-16, -6, 13, 12, 4).fill({ color: SKY, alpha: 0.25 }).stroke(inkStroke(2));
    g.roundRect(3, -6, 13, 12, 4).fill({ color: SKY, alpha: 0.25 }).stroke(inkStroke(2));
    g.moveTo(-3, 0).lineTo(3, 0).stroke(inkStroke(2));
  } else if (id === 'tuxedo') {
    g.roundRect(-18, -10, 36, 40, 8).fill(0x2c241c).stroke(inkStroke(2));
    g.moveTo(-8, -10).lineTo(0, 8).lineTo(8, -10).closePath().fill(CREAM).stroke(inkStroke(1.6));
    g.moveTo(0, -2).lineTo(-5, 6).lineTo(0, 3).lineTo(5, 6).closePath().fill(0x2c241c);
    g.circle(0, 12, 2).fill(MUSTARD);
  } else if (id === 'astronaut') {
    g.roundRect(-20, -12, 40, 44, 12).fill(CREAM).stroke(inkStroke(2));
    g.circle(0, 4, 7).fill(SKY).stroke(inkStroke(2));
    g.roundRect(-20, 6, 8, 12, 3).fill(TERRACOTTA).stroke(inkStroke(1.6));
    g.circle(12, 10, 2.4).fill(MUSTARD);
  }
  return g;
}
