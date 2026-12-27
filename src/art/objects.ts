import { Container, Graphics } from 'pixi.js';
import { BROWN, CREAM, INK, MUSTARD, OLIVE, PLUM, ROSE, SAGE, SKY, SLATE, TEAL, TERRACOTTA, WOOD, blob, hatch, inkStroke } from './ink';

type Draw = (g: Graphics, w: number, h: number) => void;

const drawers: Record<string, Draw> = {
  book(g, w, h) {
    g.roundRect(-w / 2, -h / 2 + 4, w, h - 4, 3).fill(CREAM).stroke(inkStroke());
    g.roundRect(-w / 2, -h / 2, w - 6, h - 6, 3).fill(TERRACOTTA).stroke(inkStroke());
    g.rect(-w / 2 + 7, -h / 2, 8, h - 6).fill(0x8d3f28);
    g.moveTo(-w / 2 + 22, -6).lineTo(w / 2 - 16, -6).stroke(inkStroke(2));
    g.moveTo(-w / 2 + 22, 6).lineTo(w / 2 - 22, 6).stroke(inkStroke(2));
  },
  mug(g, w, h) {
    g.roundRect(-w / 2, -h / 2 + 8, w * 0.72, h - 12, 8).fill(CREAM).stroke(inkStroke());
    g.ellipse(0 - w * 0.14, -h / 2 + 10, w * 0.32, 7).fill(0xe7d3b0).stroke(inkStroke(2.4));
    g.arc(w * 0.28, 2, 12, -1.2, 1.2).stroke(inkStroke());
    hatch(g, -w / 2 + 6, 4, 16, h / 2 - 10, 3);
  },
  sock(g, w, h) {
    g.moveTo(-w / 2 + 6, -h / 2 + 6)
      .lineTo(w / 2 - 18, -h / 2 + 4)
      .quadraticCurveTo(w / 2, -h / 2, w / 2 - 4, 0)
      .lineTo(w / 2 - 10, h / 2 - 4)
      .quadraticCurveTo(0, h / 2 + 4, -w / 2 + 4, h / 2 - 8)
      .closePath()
      .fill(ROSE)
      .stroke(inkStroke());
    g.moveTo(-w / 2 + 10, -h / 2 + 14).lineTo(w / 2 - 22, -h / 2 + 12).stroke(inkStroke(2));
  },
  pillow(g, w, h) {
    g.moveTo(-w / 2 + 8, -h / 2 + 10)
      .quadraticCurveTo(0, -h / 2 - 4, w / 2 - 8, -h / 2 + 10)
      .quadraticCurveTo(w / 2 + 4, 0, w / 2 - 8, h / 2 - 10)
      .quadraticCurveTo(0, h / 2 + 4, -w / 2 + 8, h / 2 - 10)
      .quadraticCurveTo(-w / 2 - 4, 0, -w / 2 + 8, -h / 2 + 10)
      .fill(SAGE)
      .stroke(inkStroke());
    g.circle(-w / 2 + 16, -h / 2 + 16, 3).fill(CREAM).stroke(inkStroke(1.6));
    g.circle(w / 2 - 16, -h / 2 + 16, 3).fill(CREAM).stroke(inkStroke(1.6));
    g.circle(-w / 2 + 16, h / 2 - 16, 3).fill(CREAM).stroke(inkStroke(1.6));
    g.circle(w / 2 - 16, h / 2 - 16, 3).fill(CREAM).stroke(inkStroke(1.6));
    hatch(g, 6, 2, w / 2 - 18, h / 2 - 16, 4);
  },
  plant(g, w, h) {
    g.moveTo(-w / 2 + 10, h / 2 - 4).lineTo(-w / 2 + 18, 8).lineTo(w / 2 - 18, 8).lineTo(w / 2 - 10, h / 2 - 4).closePath().fill(TERRACOTTA).stroke(inkStroke());
    blob(g, 0, -8, 16, 22, OLIVE);
    blob(g, -16, 2, 14, 16, SAGE);
    blob(g, 16, 0, 14, 16, 0x7d8f45);
    g.moveTo(0, 8).lineTo(0, -h / 2 + 8).stroke(inkStroke(2.4));
  },
  lamp(g, w, h) {
    g.moveTo(-w / 2 + 6, -h / 2 + 28).lineTo(w / 2 - 6, -h / 2 + 28).lineTo(w / 2 - 16, -h / 2 + 4).lineTo(-w / 2 + 16, -h / 2 + 4).closePath().fill(MUSTARD).stroke(inkStroke());
    g.rect(-4, -h / 2 + 28, 8, h - 48).fill(WOOD).stroke(inkStroke(2.4));
    g.ellipse(0, h / 2 - 8, w / 2 - 8, 7).fill(BROWN).stroke(inkStroke());
  },
  teddy(g, w, h) {
    blob(g, -w / 2 + 16, -h / 2 + 18, 12, 12, BROWN);
    blob(g, w / 2 - 16, -h / 2 + 18, 12, 12, BROWN);
    blob(g, 0, -6, w / 2 - 8, h / 2 - 16, 0x8d5a34);
    blob(g, 0, h / 2 - 22, 22, 16, 0x8d5a34);
    g.circle(-10, -10, 3).fill(INK);
    g.circle(10, -10, 3).fill(INK);
    g.ellipse(0, 0, 7, 5).fill(0xc4895a).stroke(inkStroke(2));
  },
  shoe(g, w, h) {
    g.moveTo(-w / 2 + 4, 4)
      .quadraticCurveTo(-w / 2, -h / 2 + 6, -8, -h / 2 + 8)
      .lineTo(w / 2 - 8, -4)
      .quadraticCurveTo(w / 2 + 2, h / 2 - 6, 8, h / 2 - 4)
      .lineTo(-w / 2 + 8, h / 2 - 4)
      .closePath()
      .fill(PLUM)
      .stroke(inkStroke());
    g.moveTo(-6, -h / 2 + 14).lineTo(10, -2).stroke(inkStroke(2));
  },
  hat(g, w, h) {
    g.ellipse(0, h / 2 - 12, w / 2 - 2, 12).fill(MUSTARD).stroke(inkStroke());
    g.roundRect(-w / 2 + 18, -h / 2 + 4, w - 36, h - 22, 16).fill(0xc4923a).stroke(inkStroke());
    g.rect(-w / 2 + 18, 2, w - 36, 8).fill(TERRACOTTA);
  },
  box(g, w, h) {
    g.roundRect(-w / 2, -h / 2 + 10, w, h - 10, 4).fill(0xd9c49a).stroke(inkStroke());
    g.moveTo(-w / 2, -h / 2 + 10).lineTo(-w / 2 + 16, -h / 2).lineTo(w / 2 + 8, -h / 2).lineTo(w / 2, -h / 2 + 10).closePath().fill(0xe7d3b0).stroke(inkStroke());
    g.moveTo(0, -h / 2 + 10).lineTo(0, h / 2).stroke(inkStroke(2));
    hatch(g, 8, 0, w / 2 - 20, h / 2 - 12, 3);
  },
  blanket(g, w, h) {
    g.moveTo(-w / 2 + 6, -h / 2 + 8)
      .lineTo(w / 2 - 10, -h / 2 + 4)
      .lineTo(w / 2 - 4, h / 2 - 10)
      .lineTo(-w / 2 + 12, h / 2 - 4)
      .closePath()
      .fill(SKY)
      .stroke(inkStroke());
    g.moveTo(-w / 2 + 18, -8).quadraticCurveTo(0, 4, w / 2 - 16, -4).stroke(inkStroke(2));
    g.moveTo(-w / 2 + 16, 12).quadraticCurveTo(0, 24, w / 2 - 18, 14).stroke(inkStroke(2));
    hatch(g, 16, 8, w / 2 - 28, h / 2 - 22, 4);
  },
  laptop(g, w, h) {
    g.roundRect(-w / 2, -h / 2, w, h * 0.62, 6).fill(SLATE).stroke(inkStroke());
    g.roundRect(-w / 2 + 8, -h / 2 + 8, w - 16, h * 0.62 - 16, 3).fill(0x9eb4c4);
    g.roundRect(-w / 2 - 4, h / 2 - 22, w + 8, 18, 4).fill(0x8b939c).stroke(inkStroke());
  },
  vase(g, w, h) {
    g.moveTo(-10, -h / 2 + 6)
      .quadraticCurveTo(-w / 2, -4, -w / 2 + 8, h / 2 - 4)
      .lineTo(w / 2 - 8, h / 2 - 4)
      .quadraticCurveTo(w / 2, -4, 10, -h / 2 + 6)
      .closePath()
      .fill(TEAL)
      .stroke(inkStroke());
    g.ellipse(0, -h / 2 + 8, 12, 5).fill(0x2f8f8a).stroke(inkStroke(2.2));
    hatch(g, 2, 0, 14, h / 2 - 12, 3);
  },
  clock(g, w) {
    g.circle(0, 0, w / 2 - 2).fill(CREAM).stroke(inkStroke());
    g.circle(0, 0, w / 2 - 10).stroke(inkStroke(2));
    g.moveTo(0, 0).lineTo(0, -w / 2 + 18).stroke(inkStroke(2.6));
    g.moveTo(0, 0).lineTo(w / 2 - 20, 6).stroke(inkStroke(2.6));
    g.circle(0, 0, 3).fill(INK);
  },
  candle(g, w, h) {
    g.roundRect(-w / 2 + 6, -h / 2 + 16, w - 12, h - 20, 4).fill(CREAM).stroke(inkStroke());
    g.moveTo(0, -h / 2 + 16).lineTo(0, -h / 2 + 8).stroke(inkStroke(2));
    g.ellipse(0, -h / 2 + 4, 5, 8).fill(MUSTARD).stroke(inkStroke(2));
  },
  scarf(g, w, h) {
    g.moveTo(-w / 2 + 4, -6)
      .quadraticCurveTo(-w / 4, -h / 2, 0, -4)
      .quadraticCurveTo(w / 4, h / 2, w / 2 - 20, 2)
      .quadraticCurveTo(w / 4, -h / 2 + 4, 0, 6)
      .quadraticCurveTo(-w / 4, h / 2, -w / 2 + 4, -6)
      .fill(TERRACOTTA)
      .stroke(inkStroke());
    g.roundRect(w / 2 - 26, -h / 2 + 6, 16, h - 12, 5).fill(0xa34e30).stroke(inkStroke(2.2));
    g.moveTo(w / 2 - 22, h / 2 - 8).lineTo(w / 2 - 22, h / 2 + 2).stroke(inkStroke(2));
    g.moveTo(w / 2 - 16, h / 2 - 8).lineTo(w / 2 - 16, h / 2 + 2).stroke(inkStroke(2));
  },
  apple(g, w) {
    g.circle(0, 3, w / 2 - 3).fill(0xb8432f).stroke(inkStroke());
    g.moveTo(0, -w / 2 + 8).quadraticCurveTo(8, -w / 2, 12, -w / 2 + 10).stroke(inkStroke(2.2));
    g.ellipse(8, -w / 2 + 12, 7, 4).fill(OLIVE).stroke(inkStroke(2));
    hatch(g, 2, 4, 12, 12, 3);
  },
  key(g, w) {
    g.circle(-w / 2 + 12, 0, 10).fill(MUSTARD).stroke(inkStroke());
    g.circle(-w / 2 + 12, 0, 4).fill(CREAM).stroke(inkStroke(2));
    g.roundRect(-w / 2 + 20, -4, w - 28, 8, 3).fill(MUSTARD).stroke(inkStroke());
    g.rect(w / 2 - 16, 2, 4, 8).fill(MUSTARD).stroke(inkStroke(2));
    g.rect(w / 2 - 8, 2, 4, 6).fill(MUSTARD).stroke(inkStroke(2));
  },
  glasses(g, w, h) {
    g.roundRect(-w / 2, -h / 2 + 4, w / 2 - 6, h - 8, 8).stroke(inkStroke());
    g.roundRect(6, -h / 2 + 4, w / 2 - 6, h - 8, 8).stroke(inkStroke());
    g.moveTo(-6, 0).lineTo(6, 0).stroke(inkStroke());
    g.moveTo(-w / 2, -2).lineTo(-w / 2 - 2, -8).stroke(inkStroke(2.2));
    g.moveTo(w / 2, -2).lineTo(w / 2 + 2, -8).stroke(inkStroke(2.2));
  },
  remote(g, w, h) {
    g.roundRect(-w / 2, -h / 2, w, h, 10).fill(SLATE).stroke(inkStroke());
    g.circle(0, -h / 2 + 16, 6).fill(TERRACOTTA).stroke(inkStroke(2));
    g.roundRect(-8, -4, 16, 8, 3).fill(CREAM);
    g.roundRect(-8, 12, 16, 8, 3).fill(CREAM);
    g.roundRect(-8, 28, 16, 8, 3).fill(CREAM);
  },
  record(g, w) {
    g.circle(0, 0, w / 2 - 2).fill(0x2c241c).stroke(inkStroke());
    g.circle(0, 0, w / 2 - 16).stroke({ width: 1.5, color: 0x6a5a48, alpha: 0.8 });
    g.circle(0, 0, 16).fill(TERRACOTTA).stroke(inkStroke(2.2));
    g.circle(0, 0, 4).fill(CREAM);
  },
  camera(g, w, h) {
    g.roundRect(-w / 2, -h / 2 + 8, w, h - 12, 8).fill(BROWN).stroke(inkStroke());
    g.roundRect(-10, -h / 2, 22, 12, 3).fill(0x5c3d24).stroke(inkStroke(2.2));
    g.circle(4, 4, 14).fill(SLATE).stroke(inkStroke());
    g.circle(4, 4, 7).fill(SKY).stroke(inkStroke(2));
    g.circle(-w / 2 + 14, -h / 2 + 18, 4).fill(MUSTARD).stroke(inkStroke(2));
  },
  yarn(g, w) {
    g.circle(0, 0, w / 2 - 2).fill(PLUM).stroke(inkStroke());
    g.arc(0, 0, w / 2 - 12, 0.4, 2.6).stroke(inkStroke(2));
    g.arc(-4, 2, w / 2 - 18, 3.4, 5.6).stroke(inkStroke(2));
    g.moveTo(w / 2 - 8, 6).quadraticCurveTo(w / 2 + 6, 16, w / 2 - 2, 24).stroke(inkStroke(2.2));
  },
  teapot(g, w, h) {
    g.ellipse(0, 6, w / 2 - 16, h / 2 - 10).fill(SKY).stroke(inkStroke());
    g.ellipse(0, -h / 2 + 16, 16, 6).fill(0x6f97b0).stroke(inkStroke(2.2));
    g.circle(0, -h / 2 + 8, 5).fill(MUSTARD).stroke(inkStroke(2));
    g.moveTo(w / 2 - 18, 0).quadraticCurveTo(w / 2 + 2, 4, w / 2 - 16, 16).stroke(inkStroke());
    g.arc(-w / 2 + 16, 6, 12, 1.2, 4.4).stroke(inkStroke());
  },
  frame(g, w, h) {
    g.roundRect(-w / 2, -h / 2, w, h, 4).fill(MUSTARD).stroke(inkStroke());
    g.rect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20).fill(SKY).stroke(inkStroke(2.2));
    g.circle(-8, -4, 8).fill(MUSTARD);
    g.moveTo(-w / 2 + 14, h / 2 - 16).lineTo(-4, 2).lineTo(10, 10).lineTo(w / 2 - 14, h / 2 - 16).stroke(inkStroke(2));
  },
  letter(g, w, h) {
    g.roundRect(-w / 2, -h / 2, w, h, 3).fill(CREAM).stroke(inkStroke());
    g.moveTo(-w / 2, -h / 2).lineTo(0, 4).lineTo(w / 2, -h / 2).stroke(inkStroke(2.2));
    g.circle(w / 2 - 14, h / 2 - 12, 6).fill(TERRACOTTA).stroke(inkStroke(2));
  },
};

export function drawObjectArt(kind: string, w: number, h: number): Container {
  const c = new Container();
  const g = new Graphics();
  const draw = drawers[kind];
  if (draw) draw(g, w, h);
  else g.roundRect(-w / 2, -h / 2, w, h, 8).fill(CREAM).stroke(inkStroke());
  c.addChild(g);
  return c;
}

export const OBJECT_ART_IDS = Object.keys(drawers);
