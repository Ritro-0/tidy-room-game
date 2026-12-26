import type { Ticker } from 'pixi.js';

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOutQuad = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

export function tween(ticker: Ticker, durationMs: number, update: (t: number) => void): Promise<void> {
  return new Promise((resolve) => {
    let elapsed = 0;
    const step = (tk: Ticker) => {
      elapsed += tk.deltaMS;
      const t = Math.min(1, elapsed / durationMs);
      update(t);
      if (t >= 1) {
        ticker.remove(step);
        resolve();
      }
    };
    ticker.add(step);
  });
}

export function wait(ticker: Ticker, ms: number): Promise<void> {
  return tween(ticker, ms, () => {});
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
