import { Container } from 'pixi.js';
import { drawFurnitureArt } from '../art/furniture';
import { drawStickerArt } from '../art/stickers';
import { STICKER_SIZE, decorDef } from '../game/catalog';

export function drawDecor(id: string): Container {
  const d = decorDef(id);
  return drawFurnitureArt(id, d.w, d.h);
}

export function drawPlacedSticker(id = 'level-2'): Container {
  return drawStickerArt(id, STICKER_SIZE.w, false);
}
