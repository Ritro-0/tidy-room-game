import { Container, Graphics } from 'pixi.js';
import { PALETTE } from '../game/kinds';
import { DESIGN_H, DESIGN_W } from './layout';
import type { Host, Scene } from './scene';
import { button, label } from './widgets';

export class MenuScene implements Scene {
  readonly view = new Container();

  constructor(host: Host) {
    const bg = new Graphics()
      .rect(0, 0, DESIGN_W, DESIGN_H)
      .fill(PALETTE.parchment)
      .roundRect(30, 30, DESIGN_W - 60, DESIGN_H - 60, 30)
      .stroke({ width: 6, color: PALETTE.ink });
    this.view.addChild(bg);

    const title = label('Tidy', { fontSize: 120, fontWeight: 'bold', fill: PALETTE.terracotta, stroke: { color: PALETTE.ink, width: 8 } });
    title.position.set(DESIGN_W / 2, 300);
    const subtitle = label('a hidden-object tidying game · prototype', { fontSize: 26, fontStyle: 'italic' });
    subtitle.position.set(DESIGN_W / 2, 400);

    const stats = label(`Coins: ${host.save.coins}     Stickers: ${host.save.stickers.length}`, { fontSize: 30 });
    stats.position.set(DESIGN_W / 2, 560);

    const play = button(`Play Level ${host.save.level}`, 420, 110, () => host.showLevel(host.save.level));
    play.position.set(DESIGN_W / 2, 720);

    const reset = button('Reset progress', 260, 64, () => {
      host.save.level = 1;
      host.save.coins = 0;
      host.save.stickers = [];
      host.persist();
      host.showMenu();
    }, PALETTE.parchmentDark);
    reset.position.set(DESIGN_W / 2, 1100);

    this.view.addChild(title, subtitle, stats, play, reset);
  }

  destroy(): void {
    this.view.destroy({ children: true });
  }
}
