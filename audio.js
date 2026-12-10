class RetroAudio {
  constructor() {
    this.ctx = null;
    this.muted = true;
    this.bgmTimer = null;
    this.noteIdx = 0;
    // Gentle Dorian sea-shanty melody in Hz
    this.melody = [293.66, 349.23, 440.00, 392.00, 349.23, 329.63, 293.66, 261.63, 293.66, 440.00, 523.25, 493.88, 440.00, 392.00, 349.23, 329.63];
  }

  init() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx.state === "suspended") this.ctx.resume();
  }

  toggleMute() {
    this.init();
    this.muted = !this.muted;
    if (!this.muted) {
      this.startMusic();
      this.playTone(587.33, 0.12, "triangle", 0.08);
    } else {
      this.stopMusic();
    }
    return this.muted;
  }

  playTone(freq, dur = 0.15, type = "triangle", vol = 0.06) {
    if (this.muted) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + dur);
  }

  playChime() {
    this.playTone(523.25, 0.12, "square", 0.05);
    setTimeout(() => this.playTone(659.25, 0.14, "square", 0.05), 90);
    setTimeout(() => this.playTone(783.99, 0.25, "square", 0.06), 180);
  }

  startMusic() {
    if (this.bgmTimer) return;
    this.bgmTimer = setInterval(() => {
      if (this.muted) return;
      const freq = this.melody[this.noteIdx % this.melody.length];
      this.playTone(freq, 0.32, "triangle", 0.035);
      this.noteIdx += 1;
    }, 380);
  }

  stopMusic() {
    clearInterval(this.bgmTimer);
    this.bgmTimer = null;
  }
}

export const SFX = new RetroAudio();
