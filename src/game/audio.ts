export type Sfx =
  | 'pop'
  | 'chime'
  | 'blocked'
  | 'trayFull'
  | 'sticker'
  | 'win'
  | 'fail'
  | 'undo'
  | 'buy'
  | 'place';

class AudioBus {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  sfxOn = true;
  musicOn = true;

  unlock(): void {
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    if (this.musicOn) this.startMusic();
  }

  setSfx(on: boolean): void {
    this.sfxOn = on;
  }

  setMusic(on: boolean): void {
    this.musicOn = on;
    if (on) this.startMusic();
    else this.stopMusic();
  }

  play(name: Sfx): void {
    if (!this.sfxOn || !this.ctx) return;
    const t = this.ctx.currentTime;
    switch (name) {
      case 'pop':
        this.tone(420, 0.07, 'triangle', 0.08, t);
        break;
      case 'chime':
        this.tone(660, 0.12, 'sine', 0.09, t);
        this.tone(990, 0.16, 'sine', 0.06, t + 0.06);
        break;
      case 'blocked':
        this.tone(160, 0.1, 'square', 0.05, t);
        break;
      case 'trayFull':
        this.tone(140, 0.08, 'square', 0.05, t);
        this.tone(120, 0.1, 'square', 0.04, t + 0.08);
        break;
      case 'sticker':
        this.tone(880, 0.08, 'sine', 0.07, t);
        this.tone(1174, 0.1, 'sine', 0.06, t + 0.07);
        this.tone(1568, 0.16, 'sine', 0.05, t + 0.14);
        break;
      case 'win':
        [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.08, t + i * 0.11));
        break;
      case 'fail':
        this.tone(330, 0.16, 'triangle', 0.07, t);
        this.tone(247, 0.22, 'triangle', 0.07, t + 0.14);
        break;
      case 'undo':
        this.tone(360, 0.08, 'triangle', 0.07, t);
        this.tone(280, 0.1, 'triangle', 0.05, t + 0.06);
        break;
      case 'buy':
        this.tone(740, 0.08, 'square', 0.04, t);
        this.tone(980, 0.12, 'square', 0.04, t + 0.07);
        break;
      case 'place':
        this.tone(240, 0.08, 'triangle', 0.06, t);
        break;
    }
  }

  private tone(freq: number, dur: number, type: OscillatorType, gain: number, when: number): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(when);
    osc.stop(when + dur + 0.02);
  }

  private startMusic(): void {
    if (!this.ctx || this.musicTimer !== null || !this.musicOn) return;
    const notes = [392, 440, 523, 440, 349, 392, 330, 392];
    let i = 0;
    const tick = () => {
      if (!this.ctx || !this.musicOn) return;
      this.tone(notes[i % notes.length], 0.45, 'sine', 0.025, this.ctx.currentTime);
      i++;
    };
    tick();
    this.musicTimer = window.setInterval(tick, 900);
  }

  private stopMusic(): void {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const audio = new AudioBus();
