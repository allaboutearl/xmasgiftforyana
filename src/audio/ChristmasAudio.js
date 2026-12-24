// Pure Web Audio API 3-Channel Christmas Sound Engine:
//   Channel 1: Music (music-box waltz + warm pad, smooth celebratory swell)
//   Channel 2: Ambience (winter night snowfall wind + dynamic distance-scaled fireplace crackle)
//   Channel 3: SFX (sleigh bells, distant bells, door knock/open/close, footsteps, gift place/open, sparkles, chimes)
// Zero external MP3 files required — works offline, mobile-safe, and GitHub Pages compatible.

const NOTES = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, Bb5: 932.33, C6: 1046.50,
  F3: 174.61, G3: 196.00, A3: 220.00, Bb3: 233.08, C3: 130.81, D3: 146.83, E3: 164.81,
};

const MELODY_SEQ = [
  ['C5', 0.48], ['A4', 0.48], ['F4', 0.48], ['A4', 0.48], ['C5', 0.48], ['D5', 0.48],
  ['C5', 0.96], ['Bb4', 0.48], ['A4', 0.96], [null, 0.48],
  ['Bb4', 0.48], ['G4', 0.48], ['E4', 0.48], ['G4', 0.48], ['Bb4', 0.48], ['C5', 0.48],
  ['A4', 0.96], ['F4', 0.48], ['F4', 0.96], [null, 0.48],
  ['F5', 0.48], ['E5', 0.48], ['D5', 0.48], ['C5', 0.48], ['A4', 0.48], ['F4', 0.48],
  ['G4', 0.48], ['Bb4', 0.48], ['D5', 0.48], ['C5', 0.96], [null, 0.48],
  ['D5', 0.48], ['C5', 0.48], ['Bb4', 0.48], ['A4', 0.48], ['G4', 0.48], ['E4', 0.48],
  ['F4', 1.44], [null, 0.48], ['C5', 0.48], [null, 0.48],
];

const CHORD_SEQ = [
  ['F3', 'A3', 'C4'],
  ['D3', 'F3', 'A3'],
  ['C3', 'E3', 'G3'],
  ['F3', 'A3', 'C4'],
  ['Bb3', 'D4', 'F4'],
  ['F3', 'A3', 'C4'],
  ['G3', 'Bb3', 'D4'],
  ['C3', 'E3', 'G3'],
  ['F3', 'A3', 'C4'],
];

class ChristmasAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.ambienceGain = null;
    this.sfxGain = null;
    this.fireGain = null;
    this.windGain = null;
    this.noiseBuffer = null;

    this.unlocked = false;
    this.musicEnabled = true;
    this.ambienceEnabled = true;
    this.sfxEnabled = true;
    this.musicVolume = 0.48;
    this.ambienceVolume = 0.55;
    this.sfxVolume = 0.62;
    this.musicWarmth = 1.0; // swells gently during celebration scene
    this.fireProximity = 0.35;
    this.windLevel = 0.0;
    this.paused = false;

    this.melodyTimer = null;
    this.melodyIndex = 0;
    this.chordIndex = 0;
    this.chordTimer = null;
    this.crackleTimer = null;
    this.fireSource = null;
    this.windSource = null;
    this.lastPlayedAt = new Map();
    this.listeners = new Set();
  }

  onUnlockChange(cb) {
    this.listeners.add(cb);
    cb(this.unlocked);
    return () => this.listeners.delete(cb);
  }

  emitUnlock() {
    this.listeners.forEach((cb) => cb(this.unlocked));
  }

  // Prevent identical rapid overlapping sound effects
  throttle(key, minGapMs = 90) {
    const now = performance.now();
    const prev = this.lastPlayedAt.get(key) || 0;
    if (now - prev < minGapMs) return false;
    this.lastPlayedAt.set(key, now);
    return true;
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.92;
    this.masterGain.connect(this.ctx.destination);

    // 3 Independent Channels
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.musicEnabled ? this.musicVolume : 0;
    this.musicGain.connect(this.masterGain);

    this.ambienceGain = this.ctx.createGain();
    this.ambienceGain.gain.value = this.ambienceEnabled ? this.ambienceVolume : 0;
    this.ambienceGain.connect(this.masterGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = this.sfxEnabled ? this.sfxVolume : 0;
    this.sfxGain.connect(this.masterGain);

    // Sub-busses for ambience
    this.fireGain = this.ctx.createGain();
    this.fireGain.gain.value = 0;
    this.fireGain.connect(this.ambienceGain);

    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0;
    this.windGain.connect(this.ambienceGain);

    // Shared 2.5s white noise buffer for fireplace, snowfall wind & footsteps
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * 2.5);
    this.noiseBuffer = this.ctx.createBuffer(1, len, sr);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }

  unlock() {
    this.init();
    if (!this.ctx) return false;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.unlocked) {
      this.unlocked = true;
      this.startMusic();
      this.startAmbience();
      this.emitUnlock();
    }
    return true;
  }

  isUnlocked() {
    return this.unlocked;
  }

  syncGains() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const active = !this.paused;
    this.musicGain?.gain.setTargetAtTime(
      active && this.musicEnabled ? this.musicVolume * this.musicWarmth : 0,
      t,
      0.22
    );
    this.ambienceGain?.gain.setTargetAtTime(
      active && this.ambienceEnabled ? this.ambienceVolume : 0,
      t,
      0.22
    );
    this.sfxGain?.gain.setTargetAtTime(
      active && this.sfxEnabled ? this.sfxVolume : 0,
      t,
      0.12
    );
    this.fireGain?.gain.setTargetAtTime(
      active && this.ambienceEnabled ? this.fireProximity * 0.22 : 0,
      t,
      0.25
    );
    this.windGain?.gain.setTargetAtTime(
      active && this.ambienceEnabled ? this.windLevel * 0.14 : 0,
      t,
      0.35
    );
  }

  setMusicEnabled(enabled) { this.musicEnabled = enabled; this.syncGains(); }
  setAmbienceEnabled(enabled) { this.ambienceEnabled = enabled; this.syncGains(); }
  setSfxEnabled(enabled) { this.sfxEnabled = enabled; this.syncGains(); }

  setMusicVolume(v) { this.musicVolume = Math.max(0, Math.min(1, v)); this.syncGains(); }
  setAmbienceVolume(v) { this.ambienceVolume = Math.max(0, Math.min(1, v)); this.syncGains(); }
  setSfxVolume(v) { this.sfxVolume = Math.max(0, Math.min(1, v)); this.syncGains(); }

  setMusicWarmth(level) {
    this.musicWarmth = Math.max(0.4, Math.min(1.3, level));
    this.syncGains();
  }

  setPaused(isPaused) { this.paused = isPaused; this.syncGains(); }
  setFireProximity(level) { this.fireProximity = Math.max(0, Math.min(1, level)); this.syncGains(); }
  setWinterWind(level) { this.windLevel = Math.max(0, Math.min(1, level)); this.syncGains(); }

  playMusicBoxNote(freq, dur) {
    if (!this.ctx || !this.musicGain || !this.musicEnabled || this.paused) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const overEnv = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, t);

    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(0.21, t + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0008, t + Math.max(0.75, dur * 1.9));

    overEnv.gain.setValueAtTime(0.0001, t);
    overEnv.gain.exponentialRampToValueAtTime(0.052, t + 0.01);
    overEnv.gain.exponentialRampToValueAtTime(0.0008, t + 0.36);

    osc.connect(env);
    overtone.connect(overEnv);
    env.connect(this.musicGain);
    overEnv.connect(this.musicGain);

    osc.start(t);
    overtone.start(t);
    osc.stop(t + Math.max(0.8, dur * 2));
    overtone.stop(t + 0.42);
  }

  playPadChord(notes) {
    if (!this.ctx || !this.musicGain || !this.musicEnabled || this.paused) return;
    const t = this.ctx.currentTime;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(760, t);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(0.075, t + 0.9);
    env.gain.exponentialRampToValueAtTime(0.0005, t + 3.0);

    filter.connect(env);
    env.connect(this.musicGain);

    notes.forEach((n) => {
      const f = NOTES[n];
      if (!f) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      osc.connect(filter);
      osc.start(t);
      osc.stop(t + 3.15);
    });
  }

  startMusic() {
    if (this.melodyTimer) return;

    const tickMelody = () => {
      if (!this.ctx) return;
      const [note, dur] = MELODY_SEQ[this.melodyIndex];
      if (note && NOTES[note]) this.playMusicBoxNote(NOTES[note], dur);
      this.melodyIndex = (this.melodyIndex + 1) % MELODY_SEQ.length;
      this.melodyTimer = window.setTimeout(tickMelody, dur * 1000);
    };

    const tickChord = () => {
      if (!this.ctx) return;
      this.playPadChord(CHORD_SEQ[this.chordIndex]);
      this.chordIndex = (this.chordIndex + 1) % CHORD_SEQ.length;
      this.chordTimer = window.setTimeout(tickChord, 2880);
    };

    tickMelody();
    tickChord();
  }

  startAmbience() {
    if (!this.ctx || !this.noiseBuffer) return;

    // Fireplace warm low-pass rumble
    if (!this.fireSource) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 300;
      src.connect(filter);
      filter.connect(this.fireGain);
      src.start();
      this.fireSource = src;
    }

    // Winter snowfall gentle night breeze (soft band-pass wind!)
    if (!this.windSource) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 540;
      bp.Q.value = 1.6;
      src.connect(bp);
      bp.connect(this.windGain);
      src.start();
      this.windSource = src;
    }

    if (!this.crackleTimer) {
      const scheduleCrackle = () => {
        if (!this.ctx) return;
        if (this.ambienceEnabled && !this.paused && this.fireProximity > 0.14) {
          this.playCracklePop();
        }
        this.crackleTimer = window.setTimeout(scheduleCrackle, 360 + Math.random() * 1050);
      };
      scheduleCrackle();
    }

    this.syncGains();
  }

  playCracklePop() {
    if (!this.ctx || !this.noiseBuffer || !this.fireGain) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1800 + Math.random() * 2400;
    bp.Q.value = 4;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.45 + Math.random() * 0.35, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.032 + Math.random() * 0.02);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.fireGain);
    src.start(t, Math.random() * 1.5, 0.08);
  }

  playChime(pitch = 660, volume = 0.18) {
    if (!this.ctx || !this.sfxGain || !this.sfxEnabled || !this.throttle(`chime_${Math.round(pitch)}`, 60)) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, t);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.18, t + 0.1);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volume, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.42);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.45);
  }

  playClick() {
    if (!this.ctx || !this.sfxGain || !this.sfxEnabled || !this.throttle('click', 65)) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.05);
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  playUsagiSound() {
    if (!this.ctx || !this.sfxGain || !this.sfxEnabled || !this.throttle('usagi', 220)) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(540, t);
    osc.frequency.exponentialRampToValueAtTime(880, t + 0.08);
    osc.frequency.exponentialRampToValueAtTime(700, t + 0.16);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.24);
  }

  playFootstep() {
    if (!this.ctx || !this.noiseBuffer || !this.sfxGain || !this.sfxEnabled || this.paused || !this.throttle('step', 180)) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320 + Math.random() * 120;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.06, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.055);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(t, Math.random() * 1.4, 0.07);
  }

  playSparkle() {
    if (!this.ctx || !this.sfxGain || !this.sfxEnabled || !this.throttle('sparkle', 240)) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      window.setTimeout(() => this.playChime(freq, 0.14), i * 70);
    });
  }

  // Delicate distant bell (Scene 1 & atmospheric accents)
  playDistantBell() {
    if (!this.ctx || !this.sfxGain || !this.sfxEnabled || !this.throttle('dbell', 600)) return;
    const t = this.ctx.currentTime;
    [1318.5, 1975.5].forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(idx === 0 ? 0.075 : 0.032, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0003, t + 1.5);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 1.55);
    });
  }

  // Distinctive shimmering Christmas sleigh-bell sequence
  playChristmasBells(soft = false) {
    if (!this.ctx || !this.sfxGain || !this.sfxEnabled || !this.throttle('xmasbells', 450)) return;
    const seq = [1046.5, 1318.5, 1567.98, 1318.5, 1567.98, 2093.0];
    const peak = soft ? 0.055 : 0.095;
    seq.forEach((freq, i) => {
      window.setTimeout(() => {
        if (!this.ctx || !this.sfxGain || !this.sfxEnabled) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const over = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        over.type = 'triangle';
        over.frequency.setValueAtTime(freq * 2.01, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(peak, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0004, t + 0.85);
        osc.connect(g);
        over.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        over.start(t);
        osc.stop(t + 0.9);
        over.stop(t + 0.5);
      }, i * 165);
    });
  }

  // Gentle approaching sleigh bells (soft rhythmic shake getting closer!)
  playApproachingSleigh() {
    if (!this.ctx || !this.noiseBuffer || !this.sfxGain || !this.sfxEnabled) return;
    [0, 260, 520, 780, 1040].forEach((ms, i) => {
      window.setTimeout(() => {
        if (!this.ctx || !this.sfxGain || !this.sfxEnabled) return;
        const t = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.value = 5200 + (i % 2) * 900;
        hp.Q.value = 3.5;
        const g = this.ctx.createGain();
        const amp = 0.04 + i * 0.025;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0004, t + 0.22);
        src.connect(hp);
        hp.connect(g);
        g.connect(this.sfxGain);
        src.start(t, Math.random() * 1.2, 0.24);
      }, ms);
    });
  }

  playDoorKnock() {
    if (!this.ctx || !this.sfxGain || !this.sfxEnabled || !this.throttle('knock', 400)) return;
    [0, 190, 380].forEach((delay) => {
      window.setTimeout(() => {
        if (!this.ctx || !this.sfxGain || !this.sfxEnabled) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(145, t);
        osc.frequency.exponentialRampToValueAtTime(62, t + 0.08);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.28, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.11);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.12);
      }, delay);
    });
  }

  playDoorOpen() {
    if (!this.ctx || !this.sfxGain || !this.sfxEnabled || !this.throttle('dooropen', 400)) return;
    const t = this.ctx.currentTime;
    // Soft wooden latch click + gentle low hinge glide
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(185, t);
    osc.frequency.exponentialRampToValueAtTime(118, t + 0.34);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 480;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.09, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.38);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.42);
  }

  playDoorClose() {
    if (!this.ctx || !this.sfxGain || !this.sfxEnabled || !this.throttle('doorclose', 400)) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(125, t);
    osc.frequency.exponentialRampToValueAtTime(52, t + 0.12);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.16);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.18);
  }

  playGiftPresent() {
    if (!this.ctx || !this.sfxGain || !this.sfxEnabled) return;
    [392.0, 523.25, 659.25, 987.77].forEach((f, i) => {
      window.setTimeout(() => this.playChime(f, 0.15), i * 110);
    });
  }

  playMagicGlobe() {
    if (!this.ctx || !this.sfxGain || !this.sfxEnabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1174.66, 1318.5, 1567.98, 2093.0];
    notes.forEach((f, i) => {
      window.setTimeout(() => this.playChime(f, 0.14), i * 95);
    });
  }

  // Soft fountain pen gliding across cream parchment during Klaus's signature stroke reveal
  playPenStroke(durationMs = 220) {
    if (!this.ctx || !this.noiseBuffer || !this.sfxGain || !this.sfxEnabled || this.paused) return;
    if (!this.throttle('pen', 120)) return;
    const t = this.ctx.currentTime;
    const dur = Math.max(0.08, Math.min(0.6, durationMs / 1000));
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400 + Math.random() * 900, t);
    bp.frequency.exponentialRampToValueAtTime(3100 + Math.random() * 600, t + dur);
    bp.Q.value = 3.2;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.055, t + 0.025);
    g.gain.linearRampToValueAtTime(0.038, t + dur * 0.65);
    g.gain.exponentialRampToValueAtTime(0.0004, t + dur);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    src.start(t, Math.random() * 1.4, dur + 0.03);
  }

  destroy() {
    if (this.melodyTimer) clearTimeout(this.melodyTimer);
    if (this.chordTimer) clearTimeout(this.chordTimer);
    if (this.crackleTimer) clearTimeout(this.crackleTimer);
    if (this.fireSource) { try { this.fireSource.stop(); } catch {} this.fireSource = null; }
    if (this.windSource) { try { this.windSource.stop(); } catch {} this.windSource = null; }
    if (this.ctx) { this.ctx.close().catch(() => {}); this.ctx = null; }
    this.listeners.clear();
  }
}

export const christmasAudio = new ChristmasAudioEngine();
