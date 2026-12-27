import { Container, Graphics } from 'pixi.js';
import { audio } from '../game/audio';
import { PALETTE } from '../game/kinds';
import { resetSave } from '../game/save';
import { DESIGN_H, DESIGN_W } from './layout';
import { addHeader, addHub } from './hub';
import type { Host, Scene } from './scene';
import { button, label } from './widgets';

export class SettingsScene implements Scene {
  readonly view = new Container();

  constructor(host: Host) {
    this.view.addChild(new Graphics().rect(0, 0, DESIGN_W, DESIGN_H).fill(PALETTE.parchment));
    addHeader(this.view, host, 'Setup');

    const note = label('Sound starts after the first tap, as phones require.', {
      fontSize: 22,
      fontStyle: 'italic',
      wordWrap: true,
      wordWrapWidth: 560,
      align: 'center',
    });
    note.position.set(DESIGN_W / 2, 180);

    const sfx = button(host.save.sfx ? 'Sound effects: On' : 'Sound effects: Off', 420, 90, () => {
      host.save.sfx = !host.save.sfx;
      audio.setSfx(host.save.sfx);
      host.persist();
      host.showSettings();
    }, host.save.sfx ? PALETTE.sage : PALETTE.parchmentDark);
    sfx.position.set(DESIGN_W / 2, 320);

    const music = button(host.save.music ? 'Music: On' : 'Music: Off', 420, 90, () => {
      host.save.music = !host.save.music;
      audio.setMusic(host.save.music);
      host.persist();
      host.showSettings();
    }, host.save.music ? PALETTE.sage : PALETTE.parchmentDark);
    music.position.set(DESIGN_W / 2, 440);

    const reset = button('Reset progress', 420, 90, () => {
      Object.assign(host.save, resetSave());
      host.persist();
      host.showMap();
    }, PALETTE.terracotta);
    reset.position.set(DESIGN_W / 2, 620);

    const warn = label('Reset clears coins, stickers, furniture and the map.', { fontSize: 20, fill: PALETTE.ink });
    warn.position.set(DESIGN_W / 2, 700);

    this.view.addChild(note, sfx, music, reset, warn);
    addHub(this.view, host, 'settings');
  }

  destroy(): void {
    this.view.destroy({ children: true });
  }
}
