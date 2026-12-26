import type { Application, Container } from 'pixi.js';
import type { SaveData } from '../game/save';

export interface Scene {
  view: Container;
  destroy(): void;
}

export interface Host {
  app: Application;
  save: SaveData;
  persist(): void;
  showMenu(): void;
  showLevel(n: number): void;
}
