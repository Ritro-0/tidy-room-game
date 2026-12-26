export type ShapeKind = 'rect' | 'round' | 'ellipse';

export interface KindDef {
  id: string;
  name: string;
  w: number;
  h: number;
  color: number;
  shape: ShapeKind;
}

/** An object placed in a room. Coordinates are room units; (x, y) is the center. Higher z draws on top. */
export interface PlacedObject {
  uid: number;
  kind: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  stickerId?: string;
}

export interface LevelData {
  number: number;
  seed: number;
  roomW: number;
  roomH: number;
  objects: PlacedObject[];
  /** Each wave is a list of kinds the player must find before the next wave is revealed. */
  waves: string[][];
  traySize: number;
  parTimeSec: number;
  /** How many tray moves the player may take back this level. */
  undos: number;
}
