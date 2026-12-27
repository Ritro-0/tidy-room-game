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
  showMap(travel?: MapTravel): void;
  showRoom(): void;
  showShop(): void;
  showAlbum(): void;
  showSettings(): void;
  showLevel(n: number): void;
}

export interface MapTravel {
  from: number;
  to: number;
  /** Kept so older callers type-check; hops no longer enter a level on their own. */
  thenLevel?: number;
}
