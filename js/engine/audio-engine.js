/**
 * ATLAS QUIZ — Procedural Web Audio Synthesizer
 * Generates refined musical tones (click, correct, wrong, unlock, levelUp, finish) offline with zero audio asset latency.
 */

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.volume = 0.75;
  }

  configure({ muted, volume }) {
    if (typeof muted === 'boolean') this.muted = muted;
    if (typeof volume === 'number' && !Number.isNaN(volume)) {
      this.volume = Math.max(0, Math.min(1, volume));
    }
  }

  _ensureContext() {
    if (this.muted || this.volume <= 0.001) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch (_) {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _tone(freq, startOffset, duration, type = 'sine', peakGain = 0.16) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    const amp = peakGain * this.volume;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, amp), now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this._tone(580, 0, 0.045, 'triangle', 0.08);
  }

  playCorrect() {
    this._tone(523.25, 0, 0.14, 'triangle', 0.15);   // C5
    this._tone(659.25, 0.07, 0.18, 'triangle', 0.16); // E5
    this._tone(783.99, 0.14, 0.24, 'sine', 0.17);     // G5
  }

  playWrong() {
    this._tone(277.18, 0, 0.16, 'sawtooth', 0.08);
    this._tone(220.0, 0.11, 0.24, 'triangle', 0.11);
  }

  playUnlock() {
    const notes = [587.33, 739.99, 880.0, 1174.66];
    notes.forEach((n, idx) => this._tone(n, idx * 0.065, 0.22, 'triangle', 0.15));
  }

  playLevelUp() {
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((n, idx) => this._tone(n, idx * 0.08, 0.3, 'triangle', 0.18));
  }

  playFinish() {
    this._tone(392.0, 0, 0.18, 'triangle', 0.14);
    this._tone(493.88, 0.1, 0.18, 'triangle', 0.14);
    this._tone(587.33, 0.2, 0.22, 'triangle', 0.15);
    this._tone(783.99, 0.32, 0.42, 'sine', 0.18);
  }
}

export const audioEngine = new AudioEngine();
