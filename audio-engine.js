/**
 * Procedural Web Audio API engine for minimalist radio stations & soundscapes.
 * Generates Lo-Fi beats/chords, Brown, White, Pink, Black noise, Rain, Beach, and Fireplace
 * completely offline with zero external audio assets.
 */

export const STATIONS = [
  {
    id: 'lofi',
    name: 'Lo-Fi Chill',
    subtitle: 'Acordes quentes & vinil',
    freq: '88.5 FM',
    accent: '#f59e0b',
    icon: 'lofi',
  },
  {
    id: 'brown',
    name: 'Ruído Marrom',
    subtitle: 'Grave profundo & foco',
    freq: '91.2 FM',
    accent: '#d97706',
    icon: 'wave',
  },
  {
    id: 'white',
    name: 'Ruído Branco',
    subtitle: 'Estática suave equilibrada',
    freq: '94.0 FM',
    accent: '#94a3b8',
    icon: 'spark',
  },
  {
    id: 'pink',
    name: 'Ruído Rosa',
    subtitle: 'Frequência natural 1/f',
    freq: '96.4 FM',
    accent: '#f472b6',
    icon: 'wave',
  },
  {
    id: 'black',
    name: 'Ruído Preto',
    subtitle: 'Sub-grave cósmico sutil',
    freq: '99.1 FM',
    accent: '#818cf8',
    icon: 'moon',
  },
  {
    id: 'rain',
    name: 'Chuva',
    subtitle: 'Garoa contínua & gotas',
    freq: '101.8 FM',
    accent: '#38bdf8',
    icon: 'rain',
  },
  {
    id: 'beach',
    name: 'Praia',
    subtitle: 'Ondas calmas & maré',
    freq: '104.3 FM',
    accent: '#2dd4bf',
    icon: 'beach',
  },
  {
    id: 'fire',
    name: 'Lareira',
    subtitle: 'Crepitar aconchegante',
    freq: '107.6 FM',
    accent: '#fb7185',
    icon: 'fire',
  },
];

export class RadioAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.analyser = null;
    this.activeGroup = null;
    this.currentStationId = 'lofi';
    this.isPlaying = false;
    this.volume = 0.65;
    this._buffers = {};
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.82;

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setVolume(value) {
    this.volume = Math.max(0, Math.min(1, value));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
    }
  }

  getFrequencyData(targetArray) {
    if (!this.analyser || !this.isPlaying) {
      targetArray.fill(0);
      return;
    }
    this.analyser.getByteFrequencyData(targetArray);
  }

  async play(stationId = this.currentStationId) {
    this._ensureContext();
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    const switching = this.isPlaying && this.activeGroup && this.currentStationId !== stationId;
    if (this.isPlaying && !switching && this.activeGroup) {
      return;
    }

    this.currentStationId = stationId;
    this.isPlaying = true;

    if (this.activeGroup) {
      this._fadeOutAndDispose(this.activeGroup, 0.45);
      this.activeGroup = null;
    }

    const group = this._createStationGroup(stationId);
    this.activeGroup = group;

    const now = this.ctx.currentTime;
    group.gain.gain.setValueAtTime(0.0001, now);
    group.gain.gain.linearRampToValueAtTime(1.0, now + 0.55);
  }

  pause() {
    this.isPlaying = false;
    if (this.activeGroup) {
      this._fadeOutAndDispose(this.activeGroup, 0.35);
      this.activeGroup = null;
    }
  }

  fadeOutAndPause(durationSec = 4) {
    if (!this.isPlaying || !this.activeGroup) return;
    this.isPlaying = false;
    this._fadeOutAndDispose(this.activeGroup, durationSec);
    this.activeGroup = null;
  }

  _fadeOutAndDispose(group, durationSec) {
    if (!this.ctx || !group) return;
    const now = this.ctx.currentTime;
    try {
      group.gain.gain.cancelScheduledValues(now);
      group.gain.gain.setValueAtTime(Math.max(group.gain.gain.value, 0.0001), now);
      group.gain.gain.linearRampToValueAtTime(0.0001, now + durationSec);
    } catch {
      // Ignore if context closed
    }
    setTimeout(() => {
      group.cleanup();
    }, (durationSec + 0.1) * 1000);
  }

  _getNoiseBuffer(type) {
    if (this._buffers[type]) return this._buffers[type];

    const sampleRate = this.ctx.sampleRate;
    const duration = 6; // 6-second seamless stereo loop
    const length = sampleRate * duration;
    const buffer = this.ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);

      if (type === 'white') {
        for (let i = 0; i < length; i++) {
          data[i] = (Math.random() * 2 - 1) * 0.35;
        }
      } else if (type === 'pink') {
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
          b6 = white * 0.115926;
        }
      } else if (type === 'brown') {
        let lastOut = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          lastOut = (lastOut + 0.02 * white) / 1.02;
          data[i] = lastOut * 2.4;
        }
      } else if (type === 'crackle') {
        for (let i = 0; i < length; i++) {
          const r = Math.random();
          if (r > 0.9988) {
            data[i] = (Math.random() * 2 - 1) * 0.45;
          } else if (r > 0.994) {
            data[i] = (Math.random() * 2 - 1) * 0.06;
          } else {
            data[i] = (Math.random() * 2 - 1) * 0.004;
          }
        }
      }

      // Crossfade edges for seamless looping
      const fadeSamples = Math.floor(sampleRate * 0.05);
      for (let i = 0; i < fadeSamples; i++) {
        const t = i / fadeSamples;
        const endIdx = length - fadeSamples + i;
        data[i] = data[i] * t + data[endIdx] * (1 - t);
      }
    }

    this._buffers[type] = buffer;
    return buffer;
  }

  _createLoopedNoise(type) {
    const src = this.ctx.createBufferSource();
    src.buffer = this._getNoiseBuffer(type);
    src.loop = true;
    src.start();
    return src;
  }

  _createStationGroup(stationId) {
    const groupGain = this.ctx.createGain();
    groupGain.connect(this.masterGain);

    const nodes = [];
    const timers = [];

    const cleanup = () => {
      timers.forEach((id) => clearInterval(id));
      nodes.forEach((n) => {
        try {
          if (typeof n.stop === 'function') n.stop();
        } catch {}
        try {
          n.disconnect();
        } catch {}
      });
      try {
        groupGain.disconnect();
      } catch {}
    };

    switch (stationId) {
      case 'brown':
        this._buildBrownNoise(groupGain, nodes);
        break;
      case 'white':
        this._buildWhiteNoise(groupGain, nodes);
        break;
      case 'pink':
        this._buildPinkNoise(groupGain, nodes);
        break;
      case 'black':
        this._buildBlackNoise(groupGain, nodes);
        break;
      case 'rain':
        this._buildRain(groupGain, nodes, timers);
        break;
      case 'beach':
        this._buildBeach(groupGain, nodes);
        break;
      case 'fire':
        this._buildFire(groupGain, nodes, timers);
        break;
      case 'lofi':
      default:
        this._buildLoFi(groupGain, nodes, timers);
        break;
    }

    return { gain: groupGain, cleanup };
  }

  _buildBrownNoise(dest, nodes) {
    const src = this._createLoopedNoise('brown');
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 380;
    lp.Q.value = 0.6;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.95;

    src.connect(lp).connect(gain).connect(dest);
    nodes.push(src, lp, gain);
  }

  _buildWhiteNoise(dest, nodes) {
    const src = this._createLoopedNoise('white');
    const shelf = this.ctx.createBiquadFilter();
    shelf.type = 'highshelf';
    shelf.frequency.value = 3200;
    shelf.gain.value = -5;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.45;

    src.connect(shelf).connect(gain).connect(dest);
    nodes.push(src, shelf, gain);
  }

  _buildPinkNoise(dest, nodes) {
    const src = this._createLoopedNoise('pink');
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 6500;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.85;

    src.connect(lp).connect(gain).connect(dest);
    nodes.push(src, lp, gain);
  }

  _buildBlackNoise(dest, nodes) {
    // Ultra-deep sub-bass noise (< 95 Hz) + subtle warm 52 Hz cosmic drone
    const src = this._createLoopedNoise('brown');
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 95;
    lp.Q.value = 0.8;

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.value = 0.7;
    src.connect(lp).connect(noiseGain).connect(dest);

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 52;

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = 78;

    const droneGain = this.ctx.createGain();
    droneGain.gain.value = 0.08;

    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.03;
    lfo.connect(lfoGain).connect(droneGain.gain);

    osc1.connect(droneGain);
    osc2.connect(droneGain);
    droneGain.connect(dest);

    osc1.start();
    osc2.start();
    lfo.start();
    nodes.push(src, lp, noiseGain, osc1, osc2, droneGain, lfo, lfoGain);
  }

  _buildRain(dest, nodes, timers) {
    // Steady rainfall bed
    const bed = this._createLoopedNoise('pink');
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1400;
    bp.Q.value = 0.45;

    const bedGain = this.ctx.createGain();
    bedGain.gain.value = 0.7;
    bed.connect(bp).connect(bedGain).connect(dest);

    // Soft low rumble under-layer
    const low = this._createLoopedNoise('brown');
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 260;
    const lowGain = this.ctx.createGain();
    lowGain.gain.value = 0.45;
    low.connect(lp).connect(lowGain).connect(dest);

    nodes.push(bed, bp, bedGain, low, lp, lowGain);

    // Randomized gentle raindrop pings
    const dropTimer = setInterval(() => {
      if (!this.ctx || !this.isPlaying || this.currentStationId !== 'rain') return;
      if (Math.random() > 0.68) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const baseFreq = 900 + Math.random() * 1900;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, now + 0.045);

      const peak = 0.015 + Math.random() * 0.025;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

      osc.connect(g).connect(dest);
      osc.start(now);
      osc.stop(now + 0.1);
    }, 110);

    timers.push(dropTimer);
  }

  _buildBeach(dest, nodes) {
    // Ocean waves: rhythmic LFO-modulated surf swell + airy shoreline hiss
    const surf = this._createLoopedNoise('brown');
    const surfFilter = this.ctx.createBiquadFilter();
    surfFilter.type = 'lowpass';
    surfFilter.frequency.value = 520;
    surfFilter.Q.value = 0.7;

    const surfGain = this.ctx.createGain();
    surfGain.gain.value = 0.55;

    const hiss = this._createLoopedNoise('pink');
    const hissFilter = this.ctx.createBiquadFilter();
    hissFilter.type = 'highpass';
    hissFilter.frequency.value = 900;

    const hissGain = this.ctx.createGain();
    hissGain.gain.value = 0.18;

    // Slow organic wave cycle (~0.11 Hz = ~9s per wave)
    const waveLfo = this.ctx.createOscillator();
    waveLfo.type = 'sine';
    waveLfo.frequency.value = 0.11;

    const surfLfoDepth = this.ctx.createGain();
    surfLfoDepth.gain.value = 0.35;

    const filterLfoDepth = this.ctx.createGain();
    filterLfoDepth.gain.value = 340;

    const hissLfoDepth = this.ctx.createGain();
    hissLfoDepth.gain.value = 0.14;

    waveLfo.connect(surfLfoDepth).connect(surfGain.gain);
    waveLfo.connect(filterLfoDepth).connect(surfFilter.frequency);
    waveLfo.connect(hissLfoDepth).connect(hissGain.gain);

    surf.connect(surfFilter).connect(surfGain).connect(dest);
    hiss.connect(hissFilter).connect(hissGain).connect(dest);

    waveLfo.start();
    nodes.push(
      surf, surfFilter, surfGain,
      hiss, hissFilter, hissGain,
      waveLfo, surfLfoDepth, filterLfoDepth, hissLfoDepth
    );
  }

  _buildFire(dest, nodes, timers) {
    // Warm hearth rumble + wood crackles
    const rumble = this._createLoopedNoise('brown');
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 210;
    const rumbleGain = this.ctx.createGain();
    rumbleGain.gain.value = 0.65;
    rumble.connect(lp).connect(rumbleGain).connect(dest);

    const crackle = this._createLoopedNoise('crackle');
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 2200;
    hp.Q.value = 0.8;
    const crackleGain = this.ctx.createGain();
    crackleGain.gain.value = 0.55;
    crackle.connect(hp).connect(crackleGain).connect(dest);

    nodes.push(rumble, lp, rumbleGain, crackle, hp, crackleGain);

    // Occasional soft wood pop
    const popTimer = setInterval(() => {
      if (!this.ctx || !this.isPlaying || this.currentStationId !== 'fire') return;
      if (Math.random() > 0.35) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180 + Math.random() * 280, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.04);

      g.gain.setValueAtTime(0.08 + Math.random() * 0.08, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

      osc.connect(g).connect(dest);
      osc.start(now);
      osc.stop(now + 0.05);
    }, 240);

    timers.push(popTimer);
  }

  _buildLoFi(dest, nodes, timers) {
    // Subtle vinyl crackle bed
    const crackle = this._createLoopedNoise('crackle');
    const crackleHp = this.ctx.createBiquadFilter();
    crackleHp.type = 'bandpass';
    crackleHp.frequency.value = 2800;
    crackleHp.Q.value = 0.7;
    const crackleGain = this.ctx.createGain();
    crackleGain.gain.value = 0.14;
    crackle.connect(crackleHp).connect(crackleGain).connect(dest);

    // Warm master low-pass for the lo-fi music bus
    const musicFilter = this.ctx.createBiquadFilter();
    musicFilter.type = 'lowpass';
    musicFilter.frequency.value = 1650;
    musicFilter.Q.value = 0.5;
    const musicGain = this.ctx.createGain();
    musicGain.gain.value = 0.58;
    musicFilter.connect(musicGain).connect(dest);

    nodes.push(crackle, crackleHp, crackleGain, musicFilter, musicGain);

    // Chill 4-chord progression (Dm9 -> G13 -> Cmaj9 -> A7alt)
    const chords = [
      [146.83, 174.61, 220.00, 261.63, 329.63], // Dm9
      [196.00, 246.94, 293.66, 329.63, 349.23], // G13
      [130.81, 164.81, 196.00, 246.94, 293.66], // Cmaj9
      [110.00, 138.59, 174.61, 196.00, 261.63], // A7sus/alt
    ];

    const stepMs = 375; // ~80 BPM eighth notes
    let step = 0;

    const playChord = (notes, durationSec) => {
      const now = this.ctx.currentTime;
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        // Slight analog tape detune
        osc.frequency.setValueAtTime(freq * (1 + (Math.random() - 0.5) * 0.004), now);

        const voiceGain = this.ctx.createGain();
        const stagger = idx * 0.025;
        voiceGain.gain.setValueAtTime(0.0001, now + stagger);
        voiceGain.gain.linearRampToValueAtTime(0.085, now + stagger + 0.08);
        voiceGain.gain.exponentialRampToValueAtTime(0.035, now + durationSec * 0.7);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

        osc.connect(voiceGain).connect(musicFilter);
        osc.start(now + stagger);
        osc.stop(now + durationSec + 0.05);
      });
    };

    const playKick = () => {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);

      g.gain.setValueAtTime(0.42, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

      osc.connect(g).connect(musicFilter);
      osc.start(now);
      osc.stop(now + 0.26);
    };

    const playSnare = () => {
      const now = this.ctx.currentTime;
      const noise = this._createLoopedNoise('pink');
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1100;
      bp.Q.value = 0.8;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);

      noise.connect(bp).connect(g).connect(musicFilter);
      setTimeout(() => {
        try { noise.stop(); noise.disconnect(); } catch {}
      }, 150);
    };

    const playHat = (accent = false) => {
      const now = this.ctx.currentTime;
      const noise = this._createLoopedNoise('white');
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 5000;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(accent ? 0.05 : 0.025, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

      noise.connect(hp).connect(g).connect(musicFilter);
      setTimeout(() => {
        try { noise.stop(); noise.disconnect(); } catch {}
      }, 70);
    };

    const tick = () => {
      if (!this.ctx || !this.isPlaying || this.currentStationId !== 'lofi') return;

      const barStep = step % 8;
      const chordIdx = Math.floor(step / 8) % chords.length;

      if (barStep === 0) {
        playChord(chords[chordIdx], (stepMs * 8) / 1000);
        playKick();
      } else if (barStep === 3 || barStep === 5) {
        if (Math.random() > 0.2) playKick();
      }

      if (barStep === 2 || barStep === 6) {
        playSnare();
      }

      playHat(barStep % 2 === 0);
      step++;
    };

    // Start immediately
    tick();
    const loopTimer = setInterval(tick, stepMs);
    timers.push(loopTimer);
  }
}
