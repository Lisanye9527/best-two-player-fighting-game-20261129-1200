// audio.js — synthesized sound effects for Twin Fist Arena.
// No audio files: every sound is built from WebAudio oscillators and
// filtered noise at play time. The context is created lazily on the first
// user gesture, so the page stays silent (and autoplay-safe) until then.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext ?? window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _tone(freq, endFreq, dur, type, vol) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + dur);
  }

  _noise(dur, vol, lowpass) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter).connect(g).connect(this.master);
    src.start(t);
  }

  // A light jab: short snap.
  light() {
    this._noise(0.07, 0.5, 2600);
    this._tone(220, 90, 0.08, 'sine', 0.5);
  }

  // A heavy kick: deeper thud with more noise.
  heavy() {
    this._noise(0.12, 0.7, 1500);
    this._tone(140, 55, 0.16, 'sine', 0.8);
  }

  // A blocked hit: metallic clink, no thud.
  block() {
    this._tone(1250, 900, 0.07, 'square', 0.18);
    this._tone(1870, 1400, 0.05, 'square', 0.1);
  }

  // A whiffed swing: air whoosh.
  whiff() {
    this._noise(0.09, 0.25, 900);
  }

  jump() {
    this._tone(280, 520, 0.12, 'sine', 0.18);
  }

  // A special move: rising charge then impact.
  special() {
    this._tone(180, 720, 0.22, 'sawtooth', 0.3);
    this._noise(0.25, 0.6, 3200);
    this._tone(90, 40, 0.3, 'sine', 0.9);
  }

  // Round start bell.
  bell() {
    this._tone(1046, 1040, 0.5, 'triangle', 0.4);
    this._tone(1568, 1560, 0.4, 'triangle', 0.25);
  }

  // Knockout: low boom.
  ko() {
    this._tone(70, 28, 0.7, 'sine', 1.0);
    this._noise(0.5, 0.8, 700);
  }

  // Menu click.
  click() {
    this._tone(660, 660, 0.05, 'square', 0.15);
  }

  // Character select confirm.
  select() {
    this._tone(523, 523, 0.08, 'triangle', 0.3);
    this._tone(784, 784, 0.12, 'triangle', 0.3);
  }
}
