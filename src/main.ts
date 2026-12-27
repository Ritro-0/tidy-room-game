import { Application, Container } from 'pixi.js';
import { audio } from './game/audio';
import { loadSave, writeSave } from './game/save';
import { loadPlayerAvatar } from './art/avatar';
import { DESIGN_H, DESIGN_W } from './ui/layout';
import { AlbumScene } from './ui/albumScene';
import { LevelScene } from './ui/levelScene';
import { MapScene } from './ui/mapScene';
import { RoomScene } from './ui/roomScene';
import type { Host, Scene } from './ui/scene';
import { SettingsScene } from './ui/settingsScene';
import { ShopScene } from './ui/shopScene';

async function boot() {
  const app = new Application();
  await app.init({
    resizeTo: window,
    background: 0x2b1d14,
    antialias: true,
    autoDensity: true,
    resolution: Math.min(window.devicePixelRatio || 1, 3),
  });
  document.body.appendChild(app.canvas);

  const root = new Container();
  app.stage.addChild(root);

  const fit = () => {
    const s = Math.min(app.screen.width / DESIGN_W, app.screen.height / DESIGN_H);
    root.scale.set(s);
    root.position.set((app.screen.width - DESIGN_W * s) / 2, (app.screen.height - DESIGN_H * s) / 2);
  };
  app.renderer.on('resize', fit);
  fit();

  let current: Scene | null = null;
  const show = (scene: Scene) => {
    current?.destroy();
    current = scene;
    root.addChild(scene.view);
  };

  const save = loadSave();
  await loadPlayerAvatar();
  audio.setSfx(save.sfx);
  audio.setMusic(save.music);
  const unlock = () => audio.unlock();
  window.addEventListener('pointerdown', unlock, { once: true });

  const host: Host = {
    app,
    save,
    persist: () => writeSave(host.save),
    showMap: (travel) => show(new MapScene(host, travel)),
    showRoom: () => show(new RoomScene(host)),
    showShop: () => show(new ShopScene(host)),
    showAlbum: () => show(new AlbumScene(host)),
    showSettings: () => show(new SettingsScene(host)),
    showLevel: (n) => show(new LevelScene(host, n)),
  };

  const params = new URLSearchParams(location.search);
  const startLevel = Number(params.get('level'));
  if (startLevel > 0) host.showLevel(startLevel);
  else host.showMap();
}

void boot();
