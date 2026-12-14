// Pure Web Audio API Procedural White Noise Mixer & 8-bit Cozy SFX
// 100% offline, zero external MP3 assets, seamless infinite looping.

(function (global) {
  const CHANNELS = [
    { id: 'rain', name: '细雨滴答', icon: '🌧️', weatherHint: '雨丝飘落' },
    { id: 'fireplace', name: '温暖壁炉', icon: '🔥', weatherHint: '暖光火星' },
    { id: 'wind', name: '林间微风', icon: '🍃', weatherHint: '落叶摇曳' },
    { id: 'keyboard', name: '机械键盘', icon: '⌨️', weatherHint: '轻脆码字' },
    { id: 'cafe', name: '深夜咖啡馆', icon: '☕', weatherHint: '热茶袅袅' },
    { id: 'crickets', name: '夏夜虫鸣', icon: '🌌', weatherHint: '星夜萤火' },
    { id: 'ocean', name: '海浪轻拍', icon: '🌊', weatherHint: '潮汐海浪' },
    { id: 'chimes', name: '玻璃风铃', icon: '🎐', weatherHint: '清脆铃音' },
    { id: 'musicbox', name: '治愈八音盒', icon: '🎹', weatherHint: '温柔旋律' },
  ];

  const PRESETS = [
    {
      id: 'rainy_study',
      name: '雨夜自习室',
      icon: '🌧️',
      levels: { rain: 0.65, fireplace: 0.35, wind: 0.15, keyboard: 0.25, cafe: 0, crickets: 0, ocean: 0, chimes: 0, musicbox: 0 },
    },
    {
      id: 'cozy_hearth',
      name: '壁炉阅读',
      icon: '🔥',
      levels: { rain: 0, fireplace: 0.72, wind: 0, keyboard: 0, cafe: 0.32, crickets: 0, ocean: 0, chimes: 0, musicbox: 0 },
    },
    {
      id: 'seaside_breeze',
      name: '海边风铃',
      icon: '🌊',
      levels: { rain: 0, fireplace: 0, wind: 0.25, keyboard: 0, cafe: 0, crickets: 0, ocean: 0.65, chimes: 0.42, musicbox: 0 },
    },
    {
      id: 'sakura_lofi',
      name: '樱庭八音盒',
      icon: '🌸',
      levels: { rain: 0, fireplace: 0, wind: 0.22, keyboard: 0, cafe: 0, crickets: 0, ocean: 0, chimes: 0.3, musicbox: 0.55 },
    },
    {
      id: 'silent',
      name: '全部静音',
      icon: '🔇',
      levels: { rain: 0, fireplace: 0, wind: 0, keyboard: 0, cafe: 0, crickets: 0, ocean: 0, chimes: 0, musicbox: 0 },
    },
  ];

  class SoundscapeEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.channelGains = {};
      this.levels = {
        rain: 0,
        fireplace: 0,
        wind: 0,
        keyboard: 0,
        cafe: 0,
        crickets: 0,
        ocean: 0,
        chimes: 0,
        musicbox: 0,
      };
      this.masterVolume = 0.75;
      this.muted = false;
      this.initialized = false;
      this.timers = [];
      this.buffers = {};
    }

    ensureInit() {
      if (this.initialized) {
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;
      this.masterGain.connect(this.ctx.destination);

      // Pre-generate seamless 4-second Pink & Brown noise buffers
      this.buffers.pink = this._createNoiseBuffer('pink', 4);
      this.buffers.brown = this._createNoiseBuffer('brown', 4);
      this.buffers.white = this._createNoiseBuffer('white', 2);

      this._setupRain();
      this._setupFireplace();
      this._setupWind();
      this._setupKeyboard();
      this._setupCafe();
      this._setupCrickets();
      this._setupOcean();
      this._setupChimes();
      this._setupMusicBox();

      this.initialized = true;
      this._applyAllGains();
    }

    _createNoiseBuffer(type, seconds) {
      const rate = this.ctx.sampleRate;
      const length = rate * seconds;
      const buffer = this.ctx.createBuffer(2, length, rate);

      for (let ch = 0; ch < 2; ch++) {
        const data = buffer.getChannelData(ch);
        if (type === 'white') {
          for (let i = 0; i < length; i++) {
            data[i] = Math.random() * 2 - 1;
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
            data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
            b6 = white * 0.115926;
          }
        } else {
          // Brown noise with soft leak to prevent DC drift
          let last = 0;
          for (let i = 0; i < length; i++) {
            const white = Math.random() * 2 - 1;
            last = (last + 0.02 * white) / 1.02;
            data[i] = last * 1.8;
          }
        }
        // Tiny crossfade at buffer edges for clickless looping
        const fade = Math.min(2048, Math.floor(length * 0.05));
        for (let i = 0; i < fade; i++) {
          const t = i / fade;
          data[length - fade + i] = data[length - fade + i] * (1 - t) + data[i] * t;
        }
      }
      return buffer;
    }

    _makeChannelGain(id) {
      const g = this.ctx.createGain();
      g.gain.value = 0;
      g.connect(this.masterGain);
      this.channelGains[id] = g;
      return g;
    }

    _loopNoise(bufferName) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.buffers[bufferName];
      src.loop = true;
      src.start();
      return src;
    }

    // 1. Rain: Soft filtered pink noise + occasional gentle water droplets
    _setupRain() {
      const out = this._makeChannelGain('rain');

      const src = this._loopNoise('pink');
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 260;

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1850;

      const bedGain = this.ctx.createGain();
      bedGain.gain.value = 0.65;

      src.connect(hp);
      hp.connect(lp);
      lp.connect(bedGain);
      bedGain.connect(out);

      // Gentle raindrop plinks
      const timer = setInterval(() => {
        if (!this.ctx || this.levels.rain < 0.05 || this.muted) return;
        if (Math.random() > 0.35 + this.levels.rain * 0.45) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const baseFreq = 900 + Math.random() * 1400;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, now + 0.045);

        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.028 * Math.random() + 0.008, now + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 0.06);
      }, 220);
      this.timers.push(timer);
    }

    // 2. Fireplace: Deep cozy rumble + organic soft wood crackles
    _setupFireplace() {
      const out = this._makeChannelGain('fireplace');

      const src = this._loopNoise('brown');
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 220;

      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = 0.22;
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.value = 45;
      lfo.connect(lfoGain);
      lfoGain.connect(lp.frequency);
      lfo.start();

      const bedGain = this.ctx.createGain();
      bedGain.gain.value = 0.9;

      src.connect(lp);
      lp.connect(bedGain);
      bedGain.connect(out);

      // Organic crackles & pops
      const timer = setInterval(() => {
        if (!this.ctx || this.levels.fireplace < 0.05 || this.muted) return;
        if (Math.random() > 0.42) return;
        const now = this.ctx.currentTime;
        const burst = this.ctx.createBufferSource();
        burst.buffer = this.buffers.white;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1800 + Math.random() * 2600;
        bp.Q.value = 2.4;

        const g = this.ctx.createGain();
        const peak = 0.04 + Math.random() * 0.09;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(peak, now + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.025 + Math.random() * 0.02);

        burst.connect(bp);
        bp.connect(g);
        g.connect(out);
        burst.start(now, Math.random() * 1.5, 0.06);
      }, 150);
      this.timers.push(timer);
    }

    // 3. Forest Wind: Slow breathing bandpass foliage breeze + soft distant bird chirps
    _setupWind() {
      const out = this._makeChannelGain('wind');

      const src = this._loopNoise('pink');
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 480;
      bp.Q.value = 1.6;

      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = 0.09;
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.value = 210;
      lfo.connect(lfoGain);
      lfoGain.connect(bp.frequency);
      lfo.start();

      const bedGain = this.ctx.createGain();
      bedGain.gain.value = 0.78;

      src.connect(bp);
      bp.connect(bedGain);
      bedGain.connect(out);

      // Occasional gentle distant songbird
      const timer = setInterval(() => {
        if (!this.ctx || this.levels.wind < 0.1 || this.muted) return;
        if (Math.random() > 0.18) return;
        const now = this.ctx.currentTime;
        const notes = [2200, 2650, 2400];
        const count = Math.random() > 0.5 ? 2 : 3;
        for (let i = 0; i < count; i++) {
          const t = now + i * 0.12;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          const f = notes[i % notes.length] + (Math.random() - 0.5) * 180;
          osc.frequency.setValueAtTime(f, t);
          osc.frequency.exponentialRampToValueAtTime(f * 1.12, t + 0.06);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.018, t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
          osc.connect(g);
          g.connect(out);
          osc.start(t);
          osc.stop(t + 0.1);
        }
      }, 2400);
      this.timers.push(timer);
    }

    // 4. Mechanical Keyboard: Soft, thocky human-cadence typing accompaniment
    _setupKeyboard() {
      const out = this._makeChannelGain('keyboard');
      let pauseTicks = 0;

      const triggerKey = (isSpace) => {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        // Low body "thock"
        const osc = this.ctx.createOscillator();
        const thockGain = this.ctx.createGain();
        osc.type = 'triangle';
        const startF = isSpace ? 135 : 185 + Math.random() * 45;
        osc.frequency.setValueAtTime(startF, now);
        osc.frequency.exponentialRampToValueAtTime(55, now + 0.032);
        thockGain.gain.setValueAtTime(0.0001, now);
        thockGain.gain.linearRampToValueAtTime(isSpace ? 0.14 : 0.1, now + 0.004);
        thockGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);
        osc.connect(thockGain);
        thockGain.connect(out);
        osc.start(now);
        osc.stop(now + 0.042);

        // Crisp tactile switch click
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.buffers.white;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = isSpace ? 1500 : 2500 + Math.random() * 900;
        bp.Q.value = 1.8;

        const clickGain = this.ctx.createGain();
        clickGain.gain.setValueAtTime(0.0001, now);
        clickGain.gain.linearRampToValueAtTime(0.075, now + 0.002);
        clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

        noise.connect(bp);
        bp.connect(clickGain);
        clickGain.connect(out);
        noise.start(now, Math.random() * 1.2, 0.025);
      };

      const timer = setInterval(() => {
        if (!this.ctx || this.levels.keyboard < 0.05 || this.muted) return;
        if (pauseTicks > 0) {
          pauseTicks--;
          return;
        }
        if (Math.random() < 0.14) {
          // Brief natural human thinking pause
          pauseTicks = 2 + Math.floor(Math.random() * 5);
          return;
        }
        if (Math.random() < 0.72) {
          triggerKey(Math.random() < 0.15);
        }
      }, 135);
      this.timers.push(timer);
    }

    // 5. Late-night Cafe: Warm low-mid room ambience + occasional ceramic clink
    _setupCafe() {
      const out = this._makeChannelGain('cafe');

      const src = this._loopNoise('brown');
      const bp1 = this.ctx.createBiquadFilter();
      bp1.type = 'bandpass';
      bp1.frequency.value = 340;
      bp1.Q.value = 0.85;

      const bp2 = this.ctx.createBiquadFilter();
      bp2.type = 'bandpass';
      bp2.frequency.value = 780;
      bp2.Q.value = 1.1;

      const g1 = this.ctx.createGain();
      g1.gain.value = 0.6;
      const g2 = this.ctx.createGain();
      g2.gain.value = 0.26;

      src.connect(bp1);
      bp1.connect(g1);
      g1.connect(out);

      src.connect(bp2);
      bp2.connect(g2);
      g2.connect(out);

      // Gentle occasional ceramic cup clink
      const timer = setInterval(() => {
        if (!this.ctx || this.levels.cafe < 0.1 || this.muted) return;
        if (Math.random() > 0.14) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 2300 + Math.random() * 600;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.014, now + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 0.16);
      }, 2800);
      this.timers.push(timer);
    }

    // 6. Summer Night Crickets: Gentle starry breeze + calm soft cricket chirps
    _setupCrickets() {
      const out = this._makeChannelGain('crickets');

      const src = this._loopNoise('pink');
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 420;
      const airGain = this.ctx.createGain();
      airGain.gain.value = 0.25;
      src.connect(lp);
      lp.connect(airGain);
      airGain.connect(out);

      const timer = setInterval(() => {
        if (!this.ctx || this.levels.crickets < 0.05 || this.muted) return;
        if (Math.random() > 0.55) return;
        const now = this.ctx.currentTime;
        const pulses = 3 + Math.floor(Math.random() * 2);
        const freq = 3700 + Math.random() * 350;

        for (let i = 0; i < pulses; i++) {
          const t = now + i * 0.065;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = freq;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.016, t + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.048);
          osc.connect(g);
          g.connect(out);
          osc.start(t);
          osc.stop(t + 0.052);
        }
      }, 1150);
      this.timers.push(timer);
    }

    // 7. Ocean Waves: Slow rolling surf with natural tidal swell LFO
    _setupOcean() {
      const out = this._makeChannelGain('ocean');

      const src = this._loopNoise('pink');
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 520;

      const waveGain = this.ctx.createGain();
      waveGain.gain.value = 0.52;

      // Tidal swell LFO (~7 second wave cycle)
      const lfo = this.ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.14;

      const lfoFilterGain = this.ctx.createGain();
      lfoFilterGain.gain.value = 340;
      lfo.connect(lfoFilterGain);
      lfoFilterGain.connect(lp.frequency);

      const lfoAmpGain = this.ctx.createGain();
      lfoAmpGain.gain.value = 0.28;
      lfo.connect(lfoAmpGain);
      lfoAmpGain.connect(waveGain.gain);
      lfo.start();

      src.connect(lp);
      lp.connect(waveGain);
      waveGain.connect(out);
    }

    // 8. Glass Wind Chimes: Delicate Japanese pentatonic bell sparkles
    _setupChimes() {
      const out = this._makeChannelGain('chimes');
      const scale = [1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0];

      const ringNote = (freq, delaySec) => {
        if (!this.ctx) return;
        const now = this.ctx.currentTime + delaySec;
        const osc = this.ctx.createOscillator();
        const overtone = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const g2 = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.value = freq;
        overtone.type = 'sine';
        overtone.frequency.value = freq * 2.756; // crystalline glass chime overtone

        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.055, now + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);

        g2.gain.setValueAtTime(0.0001, now);
        g2.gain.linearRampToValueAtTime(0.015, now + 0.008);
        g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

        osc.connect(g);
        g.connect(out);
        overtone.connect(g2);
        g2.connect(out);

        osc.start(now);
        overtone.start(now);
        osc.stop(now + 1.7);
        overtone.stop(now + 0.6);
      };

      const timer = setInterval(() => {
        if (!this.ctx || this.levels.chimes < 0.05 || this.muted) return;
        if (Math.random() > 0.32 + this.levels.chimes * 0.25) return;
        const count = Math.random() > 0.6 ? 2 : 1;
        for (let i = 0; i < count; i++) {
          const f = scale[Math.floor(Math.random() * scale.length)];
          ringNote(f, i * (0.18 + Math.random() * 0.22));
        }
      }, 1900);
      this.timers.push(timer);
    }

    // 9. Dreamy Anime Music Box: Soft celesta/music-box chord arpeggios (Fmaj7 -> Em7 -> Dm7 -> Cmaj7)
    _setupMusicBox() {
      const out = this._makeChannelGain('musicbox');
      const progressions = [
        [349.23, 523.25, 659.25, 880.0], // Fmaj7
        [329.63, 493.88, 659.25, 783.99], // Em7
        [293.66, 440.0, 523.25, 659.25], // Dm9
        [261.63, 392.0, 493.88, 659.25], // Cmaj7
      ];
      let step = 0;

      const playMusicNote = (freq) => {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const over = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const g2 = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.value = freq;
        over.type = 'triangle';
        over.frequency.value = freq * 2;

        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.065, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

        g2.gain.setValueAtTime(0.0001, now);
        g2.gain.linearRampToValueAtTime(0.014, now + 0.01);
        g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);

        osc.connect(g);
        g.connect(out);
        over.connect(g2);
        g2.connect(out);

        osc.start(now);
        over.start(now);
        osc.stop(now + 1.5);
        over.stop(now + 0.45);
      };

      const timer = setInterval(() => {
        if (!this.ctx || this.levels.musicbox < 0.05 || this.muted) return;
        const chord = progressions[Math.floor(step / 4) % progressions.length];
        const noteIdx = step % 4;
        // Occasional gentle breath pause for organic anime ED feel
        if (!(noteIdx === 3 && Math.random() < 0.28)) {
          const octaveShift = noteIdx === 3 && Math.random() < 0.35 ? 2 : 1;
          playMusicNote(chord[noteIdx] * octaveShift);
        }
        step++;
      }, 680);
      this.timers.push(timer);
    }

    setChannelLevel(id, value) {
      const v = Math.max(0, Math.min(1, Number(value) || 0));
      this.levels[id] = v;
      if (v > 0) this.ensureInit();
      this._applyChannelGain(id);
    }

    setAllLevels(levelsObj) {
      let anyActive = false;
      for (const ch of CHANNELS) {
        const v = Math.max(0, Math.min(1, Number(levelsObj[ch.id]) || 0));
        this.levels[ch.id] = v;
        if (v > 0) anyActive = true;
      }
      if (anyActive) this.ensureInit();
      this._applyAllGains();
    }

    setMasterVolume(vol) {
      this.masterVolume = Math.max(0, Math.min(1, Number(vol) || 0));
      if (this.masterGain && this.ctx) {
        const target = this.muted ? 0 : this.masterVolume;
        this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
      }
    }

    setMuted(flag) {
      this.muted = Boolean(flag);
      if (this.masterGain && this.ctx) {
        const target = this.muted ? 0 : this.masterVolume;
        this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
      }
    }

    hasAnyActiveSound() {
      return Object.values(this.levels).some((v) => v > 0.01);
    }

    _applyChannelGain(id) {
      const g = this.channelGains[id];
      if (!g || !this.ctx) return;
      // Smooth exponential feel for volume slider
      const v = this.levels[id] || 0;
      const scaled = v * v * 0.9;
      g.gain.setTargetAtTime(scaled, this.ctx.currentTime, 0.06);
    }

    _applyAllGains() {
      for (const ch of CHANNELS) {
        this._applyChannelGain(ch.id);
      }
    }

    // --- Cozy 8-bit Pixel SFX ---
    _playTone(freq, startOffset, duration, type = 'triangle', peak = 0.12) {
      this.ensureInit();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime + startOffset;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playSeed() {
      this._playTone(392, 0, 0.09, 'triangle', 0.11); // G4
      this._playTone(523.25, 0.08, 0.14, 'triangle', 0.12); // C5
    }

    playBloom() {
      // Cozy Stardew-style major 9th pixel arpeggio
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
      notes.forEach((f, idx) => {
        this._playTone(f, idx * 0.09, idx === notes.length - 1 ? 0.45 : 0.16, 'triangle', 0.14);
      });
    }

    playBreakDone() {
      this._playTone(659.25, 0, 0.18, 'sine', 0.12);
      this._playTone(523.25, 0.15, 0.25, 'sine', 0.12);
      this._playTone(783.99, 0.32, 0.35, 'sine', 0.13);
    }

    playWater() {
      this.ensureInit();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.11);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.15);
    }

    playWither() {
      this._playTone(330, 0, 0.14, 'triangle', 0.09);
      this._playTone(261.6, 0.13, 0.25, 'triangle', 0.09);
    }

    playMeow() {
      this.ensureInit();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(860, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(540, now + 0.22);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.1, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.26);
    }

    playMagic() {
      // Sparkling magical-girl wand chime
      [783.99, 1046.5, 1318.51, 1567.98].forEach((f, idx) => {
        this._playTone(f, idx * 0.055, 0.22, 'sine', 0.09);
      });
    }

    playShrineBell() {
      // Crisp shrine suzu bell shimmer
      this._playTone(1318.51, 0, 0.45, 'sine', 0.09);
      this._playTone(1975.53, 0.03, 0.38, 'sine', 0.055);
      this._playTone(2637.02, 0.06, 0.32, 'sine', 0.035);
    }
  }

  global.PixelAudio = {
    CHANNELS,
    PRESETS,
    SoundscapeEngine,
  };
})(window);
