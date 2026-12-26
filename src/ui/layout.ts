import { ROOM_H, ROOM_W } from '../game/generator';

export const DESIGN_W = 720;
export const DESIGN_H = 1280;

export const ROOM_X = (DESIGN_W - ROOM_W) / 2;
export const ROOM_Y = 100;

export const TARGET_SLOT = { w: 190, h: 124, gap: 20, y: ROOM_Y + ROOM_H + 16 };
export const TRAY_SLOT = { size: 116, gap: 14, y: TARGET_SLOT.y + TARGET_SLOT.h + 28 };

export const FONT = 'Georgia, "Times New Roman", serif';
