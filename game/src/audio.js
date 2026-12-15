// WebAudio synth: every sound is oscillators, no audio files. A soft pad
// under play, a chime ladder for combo finds, a whoosh for the blink.

export class BlinkAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.padNodes = null;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume();
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    return true;
  }

  tone(freq, dur, type = "sine", gain = 0.16, slideTo = null, delay = 0) {
    if (this.muted || !this.ensure()) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(gain, t + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(env).connect(this.master);
    osc.start(t); osc.stop(t + dur + 0.05);
  }

  // Find chime climbs a pentatonic ladder with the combo.
  found(combo) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
    const note = scale[Math.min(combo, scale.length - 1)];
    this.tone(note, 0.34, "triangle", 0.2);
    this.tone(note * 2, 0.22, "sine", 0.07, null, 0.03);
  }

  moverCaught() {
    this.tone(880, 0.16, "triangle", 0.18);
    this.tone(1174.66, 0.2, "triangle", 0.18, null, 0.09);
    this.tone(1567.98, 0.34, "triangle", 0.2, null, 0.18);
  }

  miss() {
    this.tone(196, 0.22, "sawtooth", 0.07, 147);
  }

  blinkWhoosh() {
    this.tone(1200, 0.28, "sine", 0.05, 240);
    this.tone(600, 0.28, "triangle", 0.04, 180, 0.02);
  }

  hint() {
    this.tone(1567.98, 0.3, "sine", 0.1, 2093);
  }

  tick() {
    this.tone(1046.5, 0.06, "square", 0.035);
  }

  clear() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.42, "triangle", 0.18, null, i * 0.11));
  }

  click() {
    this.tone(740, 0.07, "triangle", 0.08);
  }

  startPad() {
    if (this.muted || !this.ensure() || this.padNodes) return;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.028;
    gain.connect(this.master);
    const oscs = [196, 293.66, 392].map((freq) => {
      const osc = this.ctx.createOscillator();
      osc.type = "sine"; osc.frequency.value = freq;
      osc.connect(gain); osc.start();
      return osc;
    });
    this.padNodes = { gain, oscs };
  }

  stopPad() {
    if (!this.padNodes) return;
    for (const osc of this.padNodes.oscs) { try { osc.stop(); } catch { /* already stopped */ } }
    this.padNodes = null;
  }
}
