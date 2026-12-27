import { Container, Graphics } from 'pixi.js';
import { PALETTE } from '../game/kinds';
import { DESIGN_H, DESIGN_W } from './layout';
import type { Host } from './scene';
import { button, label } from './widgets';

export type HubTab = 'map' | 'room' | 'shop' | 'album' | 'settings';

export const HUB_H = 110;

export function addHub(view: Container, host: Host, active: HubTab): void {
  const bar = new Graphics().rect(0, DESIGN_H - HUB_H, DESIGN_W, HUB_H).fill(0x3a271c);
  view.addChild(bar);
  const tabs: { id: HubTab; label: string; go: () => void }[] = [
    { id: 'map', label: 'Map', go: () => host.showMap() },
    { id: 'room', label: 'Room', go: () => host.showRoom() },
    { id: 'shop', label: 'Shop', go: () => host.showShop() },
    { id: 'album', label: 'Album', go: () => host.showAlbum() },
    { id: 'settings', label: 'Setup', go: () => host.showSettings() },
  ];
  const w = 128;
  tabs.forEach((tab, i) => {
    const b = button(tab.label, w, 64, tab.go, tab.id === active ? PALETTE.mustard : PALETTE.parchmentDark);
    b.position.set(40 + w / 2 + i * (w + 8), DESIGN_H - HUB_H / 2);
    view.addChild(b);
  });
}

export function addHeader(view: Container, host: Host, title: string): void {
  const bar = new Graphics().rect(0, 0, DESIGN_W, 100).fill(0x3a271c);
  bar.rect(0, 94, DESIGN_W, 6).fill(0xd9a441);
  const t = label(title, { fontSize: 36, fontWeight: 'bold', fill: PALETTE.parchment });
  t.position.set(DESIGN_W / 2, 42);
  const coins = label(`${host.save.coins} coins`, { fontSize: 24, fill: PALETTE.mustard });
  coins.position.set(DESIGN_W - 110, 78);
  view.addChild(bar, t, coins);
}
