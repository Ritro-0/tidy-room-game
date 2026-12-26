import { Application, Container } from 'pixi.js';
import { loadSave, writeSave } from './game/save';
import { DESIGN_H, DESIGN_W } from './ui/layout';
import { LevelScene } from './ui/levelScene';
import { MenuScene } from './ui/menuScene';
import type { Host, Scene } from './ui/scene';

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

  const host: Host = {
    app,
    save: loadSave(),
    persist: () => writeSave(host.save),
    showMenu: () => show(new MenuScene(host)),
    showLevel: (n) => show(new LevelScene(host, n)),
  };

  const params = new URLSearchParams(location.search);
  const startLevel = Number(params.get('level'));
  if (startLevel > 0) host.showLevel(startLevel);
  else host.showMenu();
}

void boot();
