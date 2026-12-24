'use client';

/**
 * Gentle twilight piano synthesizer built on Web Audio API.
 * Plays warm, unhurried felt-piano arpeggios with soft echo reverb.
 * No external MP3 URLs required — works reliably offline and on every device.
 */

// F major 9 -> D minor 9 -> Bb major 7 -> C add9 / C7sus4
const CHORD_PROGRESSION: number[][] = [
  [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj9 (F3 A3 C4 E4 G4)
  [146.83, 220.0, 261.63, 329.63, 349.23], // Dm9 (D3 A3 C4 E4 F4)
  [116.54, 174.61, 220.0, 293.66, 349.23], // Bbmaj9 (Bb2 F3 A3 D4 F4)
  [130.81, 196.0, 246.94, 293.66, 329.63], // C6/9-ish gentle lift (C3 G3 B3 D4 E4)
];

const MELODY_SPARKLES: number[][] = [
  [523.25, 659.25, 587.33],
  [523.25, 440.0, 587.33],
  [440.0, 523.25, 659.25],
  [587.33, 523.25, 440.0],
];

class TwilightPianoEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private isPlaying = false;
  private stepTimer: number | null = null;
  private chordIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

      // Gentle room delay / faux reverb
      this.delayNode = this.ctx.createDelay(1.2);
      this.delayNode.delayTime.setValueAtTime(0.38, this.ctx.currentTime);

      const feedback = this.ctx.createGain();
      feedback.gain.setValueAtTime(0.32, this.ctx.currentTime);

      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.setValueAtTime(1450, this.ctx.currentTime);

      this.masterGain.connect(this.ctx.destination);
      this.masterGain.connect(this.delayNode);
      this.delayNode.connect(delayFilter);
      delayFilter.connect(feedback);
      feedback.connect(this.delayNode);
      delayFilter.connect(this.ctx.destination);
    }

    return this.ctx;
  }

  private playPianoTone(
    freq: number,
    startOffset: number,
    duration: number,
    velocity: number
  ) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime + startOffset;

    // Warm felt-piano body (triangle + subtle soft sine overtone)
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.14, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(freq * 4.5, 2100), now);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(freq * 1.4, 420),
      now + duration
    );

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(velocity, now + 0.045);
    noteGain.gain.exponentialRampToValueAtTime(
      velocity * 0.42,
      now + duration * 0.35
    );
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(filter);
    osc2.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(noteGain);
    noteGain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.08);
    osc2.stop(now + duration + 0.08);
  }

  private scheduleBar() {
    if (!this.isPlaying || !this.ctx) return;

    const chord = CHORD_PROGRESSION[this.chordIndex % CHORD_PROGRESSION.length];
    const sparkle = MELODY_SPARKLES[this.chordIndex % MELODY_SPARKLES.length];

    // Gentle ascending arpeggio
    chord.forEach((freq, idx) => {
      const offset = idx * 0.46;
      const vol = idx === 0 ? 0.14 : 0.075 - idx * 0.008;
      this.playPianoTone(freq, offset, 3.8, Math.max(vol, 0.032));
    });

    // Sparse delicate top melody
    const mOffset1 = 2.05;
    const mOffset2 = 3.15;
    this.playPianoTone(sparkle[0], mOffset1, 2.8, 0.048);
    this.playPianoTone(
      sparkle[this.chordIndex % 2 === 0 ? 1 : 2],
      mOffset2,
      3.1,
      0.04
    );

    this.chordIndex = (this.chordIndex + 1) % CHORD_PROGRESSION.length;
    this.stepTimer = window.setTimeout(() => this.scheduleBar(), 4600);
  }

  async start(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;

    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    if (this.isPlaying) return true;
    this.isPlaying = true;

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(
      Math.max(this.masterGain.gain.value, 0.0001),
      now
    );
    this.masterGain.gain.exponentialRampToValueAtTime(0.65, now + 0.85);

    this.scheduleBar();
    return true;
  }

  stop() {
    this.isPlaying = false;
    if (this.stepTimer !== null) {
      window.clearTimeout(this.stepTimer);
      this.stepTimer = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(
        Math.max(this.masterGain.gain.value, 0.0001),
        now
      );
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
    }
  }

  dispose() {
    this.stop();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.delayNode = null;
    }
  }
}

let sharedEngine: TwilightPianoEngine | null = null;

export function getPianoEngine(): TwilightPianoEngine {
  if (!sharedEngine) {
    sharedEngine = new TwilightPianoEngine();
  }
  return sharedEngine;
}
