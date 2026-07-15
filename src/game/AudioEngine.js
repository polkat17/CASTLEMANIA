// Procedural chiptune music + SFX using the WebAudio API directly.
// No external audio files — everything is synthesized.

const NOTE = {
  C2: 65.41, D2: 73.42, Eb2: 77.78, F2: 87.31, G2: 98.0, Ab2: 103.83, A2: 110.0, Bb2: 116.54,
  C3: 130.81, D3: 146.83, Eb3: 155.56, F3: 174.61, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08,
  C4: 261.63, D4: 293.66, Eb4: 311.13, F4: 349.23, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16,
  C5: 523.25, D5: 587.33, Eb5: 622.25, F5: 698.46, G5: 783.99, A5: 880.0,
};

const ZONE_TRACKS = {
  crypt: {
    tempo: 108,
    bass: ['A2', null, 'A2', null, 'Eb2', null, 'A2', null,
           'G2', null, 'G2', null, 'D2', null, 'G2', null],
    lead: [null, null, 'A4', null, 'C5', null, 'A4', 'G4', null, null, 'G4', null, 'Bb4', null, 'A4', null],
  },
  dungeon: {
    tempo: 120,
    bass: ['D2', null, 'D2', 'D2', 'Ab2', null, 'D2', null,
           'C2', null, 'C2', 'C2', 'G2', null, 'C2', null],
    lead: ['D4', null, 'F4', 'D4', null, 'Ab4', 'F4', null, 'Eb4', null, 'G4', 'Eb4', null, 'C4', null, null],
  },
  tower: {
    tempo: 132,
    bass: ['Eb2', null, 'Eb2', null, 'Bb2', null, 'Eb2', 'Eb2',
           'C2', null, 'C2', null, 'G2', null, 'C2', 'C2'],
    lead: ['Eb4', 'G4', null, 'Bb4', 'G4', null, 'Eb4', null, 'C4', 'Eb4', null, 'F4', 'Eb4', null, null, null],
  },
  boss: {
    tempo: 150,
    bass: ['A2', 'A2', null, 'A2', 'F2', 'F2', null, 'F2',
           'G2', 'G2', null, 'G2', 'Eb2', 'Eb2', null, null],
    lead: ['A4', null, 'C5', 'A4', 'G4', null, 'F4', 'G4', 'A4', null, 'C5', 'D5', 'C5', null, 'A4', null],
  },
};

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicTimer = null;
    this.step = 0;
    this.currentZone = null;
    this.enabled = true;
    this.musicGain = null;
    this.sfxGain = null;
  }

  ensureCtx() {
    if (this.ctx) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.35;
    this.musicGain.connect(this.master);
    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.6;
    this.sfxGain.connect(this.master);
  }

  resume() {
    this.ensureCtx();
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, dur, type = 'square', gainNode = null, vol = 0.3, when = null) {
    if (!this.enabled) return;
    this.ensureCtx();
    const t0 = when ?? this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g);
    g.connect(gainNode || this.sfxGain);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, vol = 0.3, when = null) {
    if (!this.enabled) return;
    this.ensureCtx();
    const t0 = when ?? this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * dur;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(g);
    g.connect(this.sfxGain);
    src.start(t0);
  }

  sfx(name) {
    if (!this.enabled) return;
    this.ensureCtx();
    switch (name) {
      case 'attack': this.tone(440, 0.06, 'square', null, 0.2); break;
      case 'hit': this.tone(180, 0.08, 'sawtooth', null, 0.25); this.noise(0.05, 0.15); break;
      case 'enemyHit': this.tone(300, 0.05, 'square', null, 0.2); break;
      case 'enemyDie': this.noise(0.15, 0.2); this.tone(120, 0.2, 'sawtooth', null, 0.15); break;
      case 'playerHurt': this.tone(140, 0.2, 'sawtooth', null, 0.3); this.noise(0.15, 0.2); break;
      case 'jump': this.tone(300, 0.1, 'square', null, 0.15, null); break;
      case 'pickupSoul': this.tone(700, 0.08, 'sine', null, 0.2); this.tone(1000, 0.1, 'sine', null, 0.15, this.ctx.currentTime + 0.06); break;
      case 'pickupHeart': this.tone(500, 0.08, 'triangle', null, 0.2); this.tone(650, 0.1, 'triangle', null, 0.15, this.ctx.currentTime + 0.05); break;
      case 'subweapon': this.tone(600, 0.05, 'square', null, 0.2); this.tone(400, 0.05, 'square', null, 0.15, this.ctx.currentTime + 0.04); break;
      case 'select': this.tone(500, 0.06, 'square', null, 0.2); break;
      case 'confirm': this.tone(600, 0.06, 'square', null, 0.2); this.tone(800, 0.08, 'square', null, 0.2, this.ctx.currentTime + 0.05); break;
      case 'death': this.tone(200, 0.4, 'sawtooth', null, 0.3); this.tone(120, 0.6, 'sawtooth', null, 0.25, this.ctx.currentTime + 0.15); break;
      case 'victory': {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((f, i) => this.tone(f, 0.22, 'square', null, 0.25, this.ctx.currentTime + i * 0.13));
        break;
      }
      case 'bossRoar': this.noise(0.4, 0.3); this.tone(80, 0.5, 'sawtooth', null, 0.3); break;
      default: break;
    }
  }

  startMusic(zoneKey) {
    this.ensureCtx();
    if (this.currentZone === zoneKey && this.musicTimer) return;
    this.stopMusic();
    this.currentZone = zoneKey;
    const track = ZONE_TRACKS[zoneKey] || ZONE_TRACKS.crypt;
    const stepDur = 60 / track.tempo / 2;
    this.step = 0;
    let nextTime = this.ctx.currentTime + 0.05;

    const scheduleStep = () => {
      const bassNote = track.bass[this.step % track.bass.length];
      const leadNote = track.lead[this.step % track.lead.length];
      if (bassNote) this.tone(NOTE[bassNote], stepDur * 0.9, 'triangle', this.musicGain, 0.35, nextTime);
      if (leadNote) this.tone(NOTE[leadNote], stepDur * 0.8, 'square', this.musicGain, 0.18, nextTime);
      this.step++;
    };

    const scheduler = () => {
      while (nextTime < this.ctx.currentTime + 0.15) {
        scheduleStep();
        nextTime += stepDur;
      }
    };
    scheduler();
    this.musicTimer = setInterval(scheduler, 50);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.currentZone = null;
  }
}

export const audio = new AudioEngine();
