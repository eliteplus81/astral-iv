import type { ZodiacElement } from '../framework/zodiac';

/**
 * Procedural Ethereal Spatial Audio Engine (Web Audio API — Zero External Audio Files)
 * Blueprint Safeguard #17:
 *  - Warm low-pass filtered ethereal harmonic pads tuned per Element
 *  - Automatic fade-to-silence on tab blur (visibilitychange)
 *  - 350ms debounce on crystalline reticle lock-on chimes (zero spam)
 *  - Explicit first-gesture activation + instant mute toggle
 */

// Airy ethereal chord frequencies (Hz) per Element — Lydian / Maj9 / Sus2 voicings
const ELEMENT_CHORDS: Record<ZodiacElement, readonly number[]> = {
  Fire: [146.83, 220.0, 293.66, 369.99, 440.0], // D Lydian warm glow
  Earth: [130.81, 196.0, 293.66, 329.63, 392.0], // C Sus2 emerald resonance
  Air: [164.81, 246.94, 329.63, 392.0, 493.88], // E Min9 crystalline clarity
  Water: [110.0, 164.81, 246.94, 277.18, 329.63], // A Maj9 floating shimmer
};

class EtherealAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private padFilter: BiquadFilterNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private boostGain: GainNode | null = null;
  private enabled = false;
  private currentElement: ZodiacElement = 'Air';
  private lastChimeMs = 0;

  constructor() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (!this.ctx || !this.masterGain) return;
        const now = this.ctx.currentTime;
        if (document.hidden) {
          this.masterGain.gain.setTargetAtTime(0.0001, now, 0.25);
        } else if (this.enabled) {
          this.masterGain.gain.setTargetAtTime(0.16, now, 0.4);
        }
      });
    }
  }

  private initContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0001;
    this.masterGain.connect(this.ctx.destination);

    // Warm low-pass filter keeps the harmonic bed silky and never ear-fatiguing
    this.padFilter = this.ctx.createBiquadFilter();
    this.padFilter.type = 'lowpass';
    this.padFilter.frequency.value = 620;
    this.padFilter.Q.value = 0.8;
    this.padFilter.connect(this.masterGain);

    const freqs = ELEMENT_CHORDS[this.currentElement];
    this.padOscs = freqs.map((f, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (idx - 2) * 3.5; // Subtle ethereal chorus shimmer
      gain.gain.value = idx === 0 ? 0.14 : 0.065;
      osc.connect(gain);
      gain.connect(this.padFilter!);
      osc.start();
      return osc;
    });

    // Soft filtered air swell for Ethereal Boost
    const boostOsc = this.ctx.createOscillator();
    boostOsc.type = 'sine';
    boostOsc.frequency.value = 98.0;
    const boostFilter = this.ctx.createBiquadFilter();
    boostFilter.type = 'bandpass';
    boostFilter.frequency.value = 240;
    this.boostGain = this.ctx.createGain();
    this.boostGain.gain.value = 0.0001;
    boostOsc.connect(boostFilter);
    boostFilter.connect(this.boostGain);
    this.boostGain.connect(this.masterGain);
    boostOsc.start();
  }

  public setEnabled(next: boolean) {
    this.enabled = next;
    if (next) {
      this.initContext();
      if (this.ctx?.state === 'suspended') {
        void this.ctx.resume();
      }
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0.16, this.ctx.currentTime, 0.45);
      }
    } else if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
    }
  }

  public isEnabled() {
    return this.enabled;
  }

  public setElement(element: ZodiacElement) {
    if (this.currentElement === element) return;
    this.currentElement = element;
    if (!this.ctx || this.padOscs.length === 0) return;
    const freqs = ELEMENT_CHORDS[element];
    const now = this.ctx.currentTime;
    this.padOscs.forEach((osc, i) => {
      osc.frequency.setTargetAtTime(freqs[i] ?? freqs[0], now, 1.1);
    });
  }

  public setFlightBoost(boostAmount: number) {
    if (!this.ctx || !this.enabled || !this.padFilter || !this.boostGain) return;
    const now = this.ctx.currentTime;
    const clamped = Math.max(0, Math.min(1, boostAmount));
    this.padFilter.frequency.setTargetAtTime(580 + clamped * 520, now, 0.2);
    this.boostGain.gain.setTargetAtTime(0.0001 + clamped * 0.08, now, 0.2);
  }

  /** Crystalline glass-harp lock-on chime with 350ms anti-spam debounce */
  public playLockChime(pitchIndex = 0) {
    if (!this.ctx || !this.enabled || !this.masterGain) return;
    const nowMs = performance.now();
    if (nowMs - this.lastChimeMs < 350) return;
    this.lastChimeMs = nowMs;

    const now = this.ctx.currentTime;
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77];
    const freq = notes[((pitchIndex % notes.length) + notes.length) % notes.length];

    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.005, now + 0.45);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.11, now + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

    osc.connect(env);
    env.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.7);
  }
}

export const etherealAudio = new EtherealAudioEngine();
