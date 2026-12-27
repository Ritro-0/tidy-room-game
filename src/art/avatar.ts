import { Assets, Container, Sprite, type Texture } from 'pixi.js';
import { drawAvatarDecor, drawAvatarStandIn } from './scenes';

let custom: Texture | null = null;

export async function loadPlayerAvatar(): Promise<void> {
  try {
    custom = await Assets.load(`${import.meta.env.BASE_URL}avatar/player.png`);
  } catch {
    custom = null;
  }
}

export function createPlayerAvatar(worn: { head?: string; neck?: string; face?: string; eyes?: string; body?: string }): Container {
  const c = new Container();
  let headY = -46;
  let neckY = -18;
  let faceY = -28;
  let eyeY = -34;
  let bodyY = -8;
  if (custom) {
    const sprite = new Sprite(custom);
    sprite.anchor.set(0.5, 1);
    const scale = 108 / custom.height;
    sprite.scale.set(scale);
    c.addChild(sprite);
    headY = -custom.height * scale + 4;
    neckY = -custom.height * scale * 0.42;
    faceY = -custom.height * scale * 0.62;
    eyeY = -custom.height * scale * 0.7;
    bodyY = -custom.height * scale * 0.28;
  } else {
    c.addChild(drawAvatarStandIn());
  }
  if (worn.head) {
    const decor = drawAvatarDecor(worn.head);
    decor.position.set(worn.head === 'flower' ? 12 : 0, headY);
    c.addChild(decor);
  }
  if (worn.neck) {
    const decor = drawAvatarDecor(worn.neck);
    decor.position.set(0, neckY);
    c.addChild(decor);
  }
  if (worn.face) {
    const decor = drawAvatarDecor(worn.face);
    decor.position.set(0, faceY);
    c.addChild(decor);
  }
  if (worn.eyes) {
    const decor = drawAvatarDecor(worn.eyes);
    decor.position.set(0, eyeY);
    c.addChild(decor);
  }
  if (worn.body) {
    const decor = drawAvatarDecor(worn.body);
    decor.position.set(0, bodyY);
    c.addChild(decor);
  }
  return c;
}
