import { Container, Graphics } from 'pixi.js';
import { BROWN, CREAM, INK, MUSTARD, OLIVE, ROSE, SAGE, SKY, TEAL, TERRACOTTA, WOOD, hatch, inkStroke } from './ink';

type Draw = (g: Graphics, w: number, h: number) => void;

const drawers: Record<string, Draw> = {
  rug(g, w, h) {
    g.ellipse(0, 0, w / 2, h / 2).fill(TERRACOTTA).stroke(inkStroke());
    g.ellipse(0, 0, w / 2 - 14, h / 2 - 12).stroke(inkStroke(2));
    g.ellipse(0, 0, w / 2 - 28, h / 2 - 24).fill(0xd4846a).stroke(inkStroke(2));
  },
  stool(g, w, h) {
    g.ellipse(0, -h / 2 + 16, w / 2 - 4, 12).fill(WOOD).stroke(inkStroke());
    g.moveTo(-w / 2 + 14, -4).lineTo(-w / 2 + 10, h / 2 - 4).stroke(inkStroke());
    g.moveTo(w / 2 - 14, -4).lineTo(w / 2 - 10, h / 2 - 4).stroke(inkStroke());
    g.moveTo(0, -2).lineTo(0, h / 2 - 4).stroke(inkStroke());
  },
  plant(g, _w, h) {
    g.moveTo(-18, h / 2 - 4).lineTo(-12, 10).lineTo(12, 10).lineTo(18, h / 2 - 4).closePath().fill(TERRACOTTA).stroke(inkStroke());
    g.ellipse(0, -10, 18, 24).fill(OLIVE).stroke(inkStroke());
    g.ellipse(-16, 2, 14, 16).fill(SAGE).stroke(inkStroke());
    g.ellipse(16, 0, 14, 16).fill(0x7d8f45).stroke(inkStroke());
  },
  lamp(g, w, h) {
    g.moveTo(-w / 2 + 4, -h / 2 + 32).lineTo(w / 2 - 4, -h / 2 + 32).lineTo(w / 2 - 14, -h / 2 + 4).lineTo(-w / 2 + 14, -h / 2 + 4).closePath().fill(MUSTARD).stroke(inkStroke());
    g.rect(-4, -h / 2 + 32, 8, h - 52).fill(WOOD).stroke(inkStroke(2.2));
    g.ellipse(0, h / 2 - 8, 20, 7).fill(BROWN).stroke(inkStroke());
  },
  table(g, w, h) {
    g.roundRect(-w / 2, -h / 2 + 8, w, 22, 6).fill(WOOD).stroke(inkStroke());
    g.rect(-w / 2 + 14, -h / 2 + 30, 10, h - 40).fill(BROWN).stroke(inkStroke(2.2));
    g.rect(w / 2 - 24, -h / 2 + 30, 10, h - 40).fill(BROWN).stroke(inkStroke(2.2));
    hatch(g, -20, -h / 2 + 12, 40, 12, 3);
  },
  chair(g, w, h) {
    g.roundRect(-w / 2 + 8, -h / 2, w - 16, h / 2, 8).fill(TERRACOTTA).stroke(inkStroke());
    g.roundRect(-w / 2 + 4, 0, w - 8, 16, 4).fill(0xa34e30).stroke(inkStroke());
    g.rect(-w / 2 + 12, 16, 8, h / 2 - 18).fill(WOOD).stroke(inkStroke(2.2));
    g.rect(w / 2 - 20, 16, 8, h / 2 - 18).fill(WOOD).stroke(inkStroke(2.2));
  },
  desk(g, w, h) {
    g.roundRect(-w / 2, -h / 2 + 6, w, 18, 4).fill(WOOD).stroke(inkStroke());
    g.rect(-w / 2 + 8, -h / 2 + 24, w - 16, h - 34).fill(0x6b4a2b).stroke(inkStroke());
    g.rect(-16, -2, 32, 8).fill(MUSTARD).stroke(inkStroke(2));
  },
  shelf(g, w, h) {
    g.roundRect(-w / 2, -h / 2, w, h, 4).fill(WOOD).stroke(inkStroke());
    for (const y of [-h / 2 + 28, 0, h / 2 - 28]) g.moveTo(-w / 2 + 6, y).lineTo(w / 2 - 6, y).stroke(inkStroke(2.2));
    g.rect(-w / 2 + 12, -h / 2 + 8, 10, 18).fill(TERRACOTTA).stroke(inkStroke(2));
    g.rect(-w / 2 + 26, -h / 2 + 6, 10, 20).fill(SKY).stroke(inkStroke(2));
    g.rect(8, -8, 12, 22).fill(SAGE).stroke(inkStroke(2));
  },
  sofa(g, w, h) {
    g.roundRect(-w / 2, -8, w, h / 2, 12).fill(SAGE).stroke(inkStroke());
    g.roundRect(-w / 2 + 8, -h / 2 + 6, w - 16, h / 2, 14).fill(0x7f966c).stroke(inkStroke());
    g.roundRect(-w / 2, -4, 22, h / 2 - 8, 8).fill(SAGE).stroke(inkStroke());
    g.roundRect(w / 2 - 22, -4, 22, h / 2 - 8, 8).fill(SAGE).stroke(inkStroke());
  },
  bed(g, w, h) {
    g.roundRect(-w / 2, -h / 2 + 16, w, h - 24, 10).fill(SKY).stroke(inkStroke());
    g.roundRect(-w / 2, -h / 2, 28, h - 20, 6).fill(WOOD).stroke(inkStroke());
    g.roundRect(-w / 2 + 36, -h / 2 + 24, 54, 28, 8).fill(CREAM).stroke(inkStroke());
    hatch(g, 10, 8, 50, 30, 4);
  },
  wardrobe(g, w, h) {
    g.roundRect(-w / 2, -h / 2, w, h, 4).fill(0x5c3d24).stroke(inkStroke());
    g.moveTo(0, -h / 2 + 6).lineTo(0, h / 2 - 6).stroke(inkStroke(2.2));
    g.circle(-12, 0, 3).fill(MUSTARD);
    g.circle(12, 0, 3).fill(MUSTARD);
    hatch(g, 8, -10, 30, 40, 4);
  },
  nightstand(g, w, h) {
    g.roundRect(-w / 2, -h / 2 + 8, w, h - 12, 4).fill(WOOD).stroke(inkStroke());
    g.rect(-w / 2 + 8, -4, w - 16, 10).fill(0x6b4a2b).stroke(inkStroke(2));
    g.circle(0, 1, 3).fill(MUSTARD);
  },
  window(g, w, h) {
    g.roundRect(-w / 2, -h / 2, w, h, 6).fill(SKY).stroke(inkStroke());
    g.moveTo(0, -h / 2).lineTo(0, h / 2).stroke(inkStroke(2.2));
    g.moveTo(-w / 2, 0).lineTo(w / 2, 0).stroke(inkStroke(2.2));
    g.roundRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 8).stroke(inkStroke());
  },
  picture(g, w, h) {
    g.roundRect(-w / 2, -h / 2, w, h, 3).fill(MUSTARD).stroke(inkStroke());
    g.rect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16).fill(0xe7c98a).stroke(inkStroke(2));
    g.circle(-8, -2, 7).fill(MUSTARD);
    g.moveTo(-w / 2 + 12, h / 2 - 14).lineTo(0, 0).lineTo(w / 2 - 12, h / 2 - 14).stroke(inkStroke(2));
  },
  clock(g, w) {
    g.circle(0, 0, w / 2 - 2).fill(CREAM).stroke(inkStroke());
    g.moveTo(0, 0).lineTo(0, -16).stroke(inkStroke(2.4));
    g.moveTo(0, 0).lineTo(12, 4).stroke(inkStroke(2.4));
    g.circle(0, 0, 3).fill(INK);
  },
  cushion(g, w, h) {
    g.roundRect(-w / 2, -h / 2, w, h, 16).fill(ROSE).stroke(inkStroke());
    g.circle(0, 0, 4).fill(TERRACOTTA).stroke(inkStroke(2));
  },
  tea(g) {
    g.ellipse(-8, 4, 22, 14).fill(TEAL).stroke(inkStroke());
    g.ellipse(18, 8, 12, 8).fill(CREAM).stroke(inkStroke());
    g.ellipse(-8, -8, 10, 4).fill(0x2f8f8a).stroke(inkStroke(2));
  },
  rocker(g, w, h) {
    g.roundRect(-w / 2 + 16, -h / 2 + 4, w - 32, h / 2, 8).fill(TERRACOTTA).stroke(inkStroke());
    g.roundRect(-w / 2 + 10, 4, w - 20, 14, 4).fill(0xa34e30).stroke(inkStroke());
    g.arc(0, h / 2 - 8, w / 2 - 8, 0.15, Math.PI - 0.15).stroke(inkStroke());
  },
  candles(g, _w, h) {
    g.rect(-16, -4, 10, h / 2).fill(CREAM).stroke(inkStroke());
    g.rect(6, -h / 2 + 16, 10, h / 2 + 8).fill(CREAM).stroke(inkStroke());
    g.ellipse(-11, -8, 4, 7).fill(MUSTARD).stroke(inkStroke(2));
    g.ellipse(11, -h / 2 + 12, 4, 7).fill(MUSTARD).stroke(inkStroke(2));
    g.ellipse(0, h / 2 - 8, 24, 6).fill(WOOD).stroke(inkStroke());
  },
  tv(g, w, h) {
    g.roundRect(-w / 2, -h / 2, w, h - 16, 8).fill(0x3d342c).stroke(inkStroke());
    g.roundRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 40, 4).fill(SKY).stroke(inkStroke(2));
    g.rect(-16, h / 2 - 16, 32, 10).fill(WOOD).stroke(inkStroke(2));
    g.circle(w / 2 - 16, h / 2 - 28, 3).fill(MUSTARD);
  },
};

export function drawFurnitureArt(id: string, w: number, h: number): Container {
  const c = new Container();
  const g = new Graphics();
  const draw = drawers[id];
  if (draw) draw(g, w, h);
  else g.roundRect(-w / 2, -h / 2, w, h, 8).fill(WOOD).stroke(inkStroke());
  c.addChild(g);
  return c;
}
