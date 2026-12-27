import { Container, Graphics } from 'pixi.js';
import { CREAM, INK, MUSTARD, OLIVE, ROSE, SKY, inkStroke } from './ink';

function face(g: Graphics, fill: number, size: number): void {
  g.circle(0, 2, size * 0.38).fill(fill).stroke(inkStroke());
  g.circle(-size * 0.12, -2, size * 0.045).fill(INK);
  g.circle(size * 0.12, -2, size * 0.045).fill(INK);
  g.moveTo(-size * 0.08, size * 0.1).quadraticCurveTo(0, size * 0.16, size * 0.08, size * 0.1).stroke(inkStroke(2));
}

export function drawStickerArt(id: string, size: number, glow = true): Container {
  const c = new Container();
  if (glow) c.addChild(new Graphics().circle(0, 0, size * 0.72).fill({ color: 0xfff2a8, alpha: 0.42 }));
  c.addChild(new Graphics().circle(0, 0, size * 0.5).fill(CREAM).stroke(inkStroke(2.4)));
  const g = new Graphics();
  const s = size;

  if (id === 'cat') {
    g.moveTo(-s * 0.28, -s * 0.08).lineTo(-s * 0.22, -s * 0.42).lineTo(-s * 0.02, -s * 0.16).closePath().fill(0xd9a441).stroke(inkStroke());
    g.moveTo(s * 0.28, -s * 0.08).lineTo(s * 0.22, -s * 0.42).lineTo(s * 0.02, -s * 0.16).closePath().fill(0xd9a441).stroke(inkStroke());
    face(g, 0xe0b15a, s);
  } else if (id === 'dog') {
    g.ellipse(-s * 0.32, 0, s * 0.12, s * 0.18).fill(0x8a5a32).stroke(inkStroke());
    g.ellipse(s * 0.32, 0, s * 0.12, s * 0.18).fill(0x8a5a32).stroke(inkStroke());
    face(g, 0xc4895a, s);
    g.ellipse(0, s * 0.08, s * 0.08, s * 0.05).fill(0x5c3d24);
  } else if (id === 'bear') {
    g.circle(-s * 0.26, -s * 0.22, s * 0.12).fill(0x7a4e2d).stroke(inkStroke());
    g.circle(s * 0.26, -s * 0.22, s * 0.12).fill(0x7a4e2d).stroke(inkStroke());
    face(g, 0x8d5a34, s);
  } else if (id === 'mouse') {
    g.circle(-s * 0.24, -s * 0.2, s * 0.14).fill(ROSE).stroke(inkStroke());
    g.circle(s * 0.24, -s * 0.2, s * 0.14).fill(ROSE).stroke(inkStroke());
    face(g, 0xc9b8b0, s);
  } else if (id === 'horse') {
    face(g, 0xa56b3c, s);
    g.moveTo(-s * 0.08, -s * 0.28).quadraticCurveTo(0, -s * 0.5, s * 0.16, -s * 0.3).stroke(inkStroke());
    g.ellipse(0, s * 0.1, s * 0.1, s * 0.06).fill(0x6b4a2b);
  } else if (id === 'zebra') {
    face(g, CREAM, s);
    for (const x of [-0.16, 0, 0.16]) g.moveTo(x * s, -s * 0.22).lineTo(x * s - 4, s * 0.18).stroke(inkStroke(2));
  } else if (id === 'giraffe') {
    face(g, MUSTARD, s);
    g.circle(-s * 0.12, s * 0.02, 3).fill(0xa56b3c);
    g.circle(s * 0.14, s * 0.08, 3).fill(0xa56b3c);
    g.rect(-3, -s * 0.48, 6, s * 0.16).fill(MUSTARD).stroke(inkStroke(2));
  } else if (id === 'elephant') {
    g.ellipse(-s * 0.34, 0, s * 0.14, s * 0.2).fill(0x9aa3ad).stroke(inkStroke());
    g.ellipse(s * 0.34, 0, s * 0.14, s * 0.2).fill(0x9aa3ad).stroke(inkStroke());
    face(g, 0xb7c0c8, s);
    g.moveTo(0, s * 0.08).quadraticCurveTo(s * 0.04, s * 0.34, -s * 0.08, s * 0.4).stroke(inkStroke());
  } else if (id === 'tiger') {
    face(g, 0xe08a32, s);
    g.moveTo(-s * 0.2, -s * 0.1).lineTo(-s * 0.08, -s * 0.02).stroke(inkStroke(2));
    g.moveTo(s * 0.2, -s * 0.1).lineTo(s * 0.08, -s * 0.02).stroke(inkStroke(2));
  } else if (id === 'lion') {
    g.circle(0, 2, s * 0.46).fill(0xc4893a).stroke(inkStroke());
    face(g, MUSTARD, s * 0.86);
  } else if (id === 'rainbow') {
    const colors = [0xc0623b, MUSTARD, OLIVE, SKY, 0x8e4e7a];
    colors.forEach((color, i) => {
      g.arc(0, s * 0.16, s * 0.42 - i * 5, Math.PI, 0).stroke({ width: 5, color, cap: 'round' });
    });
  } else {
    face(g, MUSTARD, s);
  }

  c.addChild(g);
  c.label = 'sticker';
  return c;
}
