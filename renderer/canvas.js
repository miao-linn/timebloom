// Animated HTML5 Pixel Canvas renderer for Pixel Garden Pomodoro
// Supports:
// - 5 rich pixel-art scenes (Greenhouse, City Night, Seaside, Snowy Cabin, Starry Terrace)
// - Interactive pixel cat visitor + drifting butterflies + shooting stars + weather particles
// - 6 custom pot styles (including a cute cat-face pot!)

(function (global) {
  const SCENES = [
    {
      id: 'greenhouse',
      name: '阳光温室',
      icon: '🌿',
      preview: 'linear-gradient(180deg, #4d8ca0 0%, #8ec5bd 62%, #4a7856 62%, #6b4735 100%)',
    },
    {
      id: 'sakura_shrine',
      name: '樱吹雪神社',
      icon: '⛩️',
      preview: 'linear-gradient(180deg, #6d4f7d 0%, #f2b5c4 62%, #d9383a 62%, #5c3a32 100%)',
    },
    {
      id: 'anime_classroom',
      name: '放学后教室',
      icon: '🌇',
      preview: 'linear-gradient(180deg, #4d3063 0%, #d96b63 45%, #ffd285 72%, #5e3b29 100%)',
    },
    {
      id: 'city_night',
      name: '城市雨夜',
      icon: '🏙️',
      preview: 'linear-gradient(180deg, #12172b 0%, #2a2e52 60%, #161b2b 60%, #4d352a 100%)',
    },
    {
      id: 'seaside',
      name: '海边木屋',
      icon: '🌊',
      preview: 'linear-gradient(180deg, #5cb0d9 0%, #bce8f2 48%, #2e82b8 48%, #b08b65 100%)',
    },
    {
      id: 'snowy_cabin',
      name: '雪夜木屋',
      icon: '🏔️',
      preview: 'linear-gradient(180deg, #212e4a 0%, #4e6485 58%, #dce8f5 58%, #5e3d28 100%)',
    },
    {
      id: 'starry_terrace',
      name: '星空露台',
      icon: '🌌',
      preview: 'linear-gradient(180deg, #0d122b 0%, #2a3a66 36%, #45998c 54%, #3c405c 100%)',
    },
    {
      id: 'bamboo_tea',
      name: '竹林茶室',
      icon: '🎋',
      preview: 'linear-gradient(180deg, #355952 0%, #7ea690 58%, #3c734e 58%, #6b4c35 100%)',
    },
    {
      id: 'night_train',
      name: '夜行电车',
      icon: '🚂',
      preview: 'linear-gradient(180deg, #0e1429 0%, #1d294d 58%, #131a30 58%, #52382b 100%)',
    },
    {
      id: 'autumn_ginkgo',
      name: '秋日银杏',
      icon: '🍂',
      preview: 'linear-gradient(180deg, #4f85b0 0%, #a8cce0 48%, #e6a838 48%, #70472c 100%)',
    },
    {
      id: 'deep_sea',
      name: '深海潜艇',
      icon: '🐠',
      preview: 'linear-gradient(180deg, #278099 0%, #144969 52%, #0a2238 82%, #3a3f4d 100%)',
    },
    {
      id: 'sky_castle',
      name: '云端飞艇',
      icon: '☁️',
      preview: 'linear-gradient(180deg, #357abd 0%, #8bc9ed 56%, #f0f8ff 56%, #8f6b47 100%)',
    },
  ];

  const COMPANIONS = [
    {
      id: 'orange_cat',
      name: '小橘猫',
      icon: '🐱',
      sfx: 'meow',
      petLines: [
        '喵呜～今天也要一起加油哦！',
        '呼噜呼噜…蹭蹭你的手心～',
        '这里好暖和，陪你一起专注！',
      ],
      startLines: ['喵！专注模式启动，帮你盯梢！', '开始种花咯～不许偷偷摸鱼喵！'],
      bloomLines: ['喵呜！！花开啦，太棒了！', '好漂亮的花呀，奖励摸摸头喵～'],
    },
    {
      id: 'witch_girl',
      name: '小魔女',
      icon: '🪄',
      sfx: 'magic',
      petLines: [
        '星辰魔力注入！专注力 UP✨',
        '摸魔女帽会带来今日份幸运哦～',
        '结界已展开，拖延症退散！',
      ],
      startLines: ['吟唱开始——心流结界·展开✨', '魔力汇聚中，让我们种出奇迹吧！'],
      bloomLines: ['哇！魔力植物成功炼成啦✨', '不愧是你，星辰在为你鼓掌呢！'],
    },
    {
      id: 'neko_maid',
      name: '猫耳女仆',
      icon: '🎀',
      sfx: 'meow',
      petLines: [
        '辛苦啦～先喝口热茶吧♪',
        '一直在旁边为你加油哦！',
        '欸嘿嘿…被摸头有点害羞喵♡',
      ],
      startLines: ['收到！已开启元气应援模式♪', '加油，在旁边守着你哦！'],
      bloomLines: ['太好啦！快看看这株可爱的新植物♡', '满分专注！给你比个大大的心♪'],
    },
    {
      id: 'kitsune',
      name: '狐灵',
      icon: '🦊',
      sfx: 'bell',
      petLines: [
        '吾乃花田守护狐灵，赐汝好运！',
        '狐火微暖，愿君心境如水澄明。',
        '唔…摸耳朵的话，就多送你一点灵气吧！',
      ],
      startLines: ['铃声响起，杂念退散，静心入定吧。', '吾会在此以狐火护佑这株嫩芽。'],
      bloomLines: ['灵芽已成正果！实乃大吉之兆⛩️', '善哉善哉，今日运势大吉！'],
    },
    {
      id: 'none',
      name: '暂休',
      icon: '☕',
      sfx: 'water',
      petLines: [],
      startLines: [],
      bloomLines: [],
    },
  ];

  const POT_STYLES = {
    terracotta: {
      outline: '#5e2c1d',
      rim: '#e08460',
      rimHi: '#f2a583',
      body: '#c76846',
      shadow: '#9c4a2f',
      soil: '#4a3123',
      soilHi: '#6b4733',
    },
    sage: {
      outline: '#27473e',
      rim: '#73b59f',
      rimHi: '#9ed6c3',
      body: '#528f7b',
      shadow: '#3b6b5c',
      soil: '#4a3123',
      soilHi: '#6b4733',
    },
    cream: {
      outline: '#695c4e',
      rim: '#f5efe1',
      rimHi: '#ffffff',
      body: '#e6dcc8',
      shadow: '#c7bba3',
      soil: '#4a3123',
      soilHi: '#6b4733',
    },
    indigo: {
      outline: '#24234a',
      rim: '#7878c4',
      rimHi: '#a4a4eb',
      body: '#56549c',
      shadow: '#3c3a75',
      soil: '#4a3123',
      soilHi: '#6b4733',
    },
    gold: {
      outline: '#69440d',
      rim: '#ffd966',
      rimHi: '#fff2b2',
      body: '#d99e26',
      shadow: '#a87114',
      soil: '#4a3123',
      soilHi: '#6b4733',
    },
    cat: {
      outline: '#4f3c30',
      rim: '#fff5e4',
      rimHi: '#ffffff',
      body: '#f7e7ce',
      shadow: '#d9c5a7',
      soil: '#4a3123',
      soilHi: '#6b4733',
      isCat: true,
    },
  };

  function drawPixelSprite(ctx, sprite, offsetX, offsetY, scale, silhouetteColor = null) {
    const rows = sprite.pixels;
    const palette = sprite.palette;
    for (let y = 0; y < rows.length; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.' || !palette[ch]) continue;
        ctx.fillStyle = silhouetteColor || palette[ch];
        ctx.fillRect(
          Math.floor(offsetX + x * scale),
          Math.floor(offsetY + y * scale),
          Math.ceil(scale),
          Math.ceil(scale)
        );
      }
    }
  }

  function drawPixelPot(ctx, cx, topY, scale, potStyleName = 'terracotta') {
    const c = POT_STYLES[potStyleName] || POT_STYLES.terracotta;
    const p = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(
        Math.floor(cx + x * scale),
        Math.floor(topY + y * scale),
        Math.ceil(w * scale),
        Math.ceil(h * scale)
      );
    };

    // Soil oval on top
    p(-5, -1, 10, 2, c.soil);
    p(-4, -1, 6, 1, c.soilHi);

    // Cute cat ears on pot rim if cat pot!
    if (c.isCat) {
      p(-6, -2, 2, 2, c.outline);
      p(-5, -1, 1, 1, '#f7a6b6');
      p(4, -2, 2, 2, c.outline);
      p(4, -1, 1, 1, '#f7a6b6');
    }

    // Pot rim
    p(-7, 0, 14, 1, c.outline);
    p(-7, 1, 1, 2, c.outline);
    p(6, 1, 1, 2, c.outline);
    p(-6, 1, 12, 2, c.rim);
    p(-6, 1, 9, 1, c.rimHi);
    p(-6, 3, 12, 1, c.outline);

    // Pot body
    p(-5, 4, 10, 4, c.body);
    p(-6, 4, 1, 4, c.outline);
    p(5, 4, 1, 4, c.outline);
    p(2, 4, 3, 4, c.shadow);

    p(-4, 8, 8, 2, c.body);
    p(-5, 8, 1, 2, c.outline);
    p(4, 8, 1, 2, c.outline);
    p(2, 8, 2, 2, c.shadow);

    if (c.isCat) {
      // Cute cat face on pot!
      p(-3, 5, 1, 1, '#3b2b23');
      p(2, 5, 1, 1, '#3b2b23');
      p(-1, 6, 2, 1, '#f28ca0');
      p(-4, 6, 1, 1, '#f7b2c0');
      p(3, 6, 1, 1, '#f7b2c0');
    } else {
      p(-4, 5, 1, 2, c.rimHi);
    }

    // Bottom outline
    p(-4, 10, 8, 1, c.outline);
  }

  function renderPlantIcon(canvas, plant, options = {}) {
    const { locked = false, size = 72, potStyle = null } = options;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;

    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const scale = Math.max(2, Math.floor(size / 26));
    const cx = Math.floor(size / 2);
    const potTopY = Math.floor(size * 0.6);

    const rarityInfo = global.PixelPlants.RARITIES[plant.rarity] || global.PixelPlants.RARITIES.common;
    const chosenPot = locked
      ? 'terracotta'
      : potStyle && potStyle !== 'auto'
      ? potStyle
      : rarityInfo.potStyle;

    if (!locked && (plant.rarity === 'legendary' || plant.rarity === 'epic')) {
      ctx.fillStyle =
        plant.rarity === 'legendary' ? 'rgba(255, 214, 102, 0.14)' : 'rgba(186, 136, 255, 0.14)';
      ctx.fillRect(cx - scale * 7, potTopY - scale * 15, scale * 14, scale * 14);
    }

    drawPixelPot(ctx, cx, potTopY, scale, chosenPot);

    const spriteX = cx - 8 * scale;
    const spriteY = potTopY - 15 * scale;
    drawPixelSprite(ctx, plant, spriteX, spriteY, scale, locked ? '#2d3832' : null);
  }

  class GardenStageRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.pillCanvas = null;
      this.pillCtx = null;
      this.time = 0;
      this.rafId = null;

      this.state = {
        mode: 'focus',
        running: false,
        progress: 0,
        targetPlant: global.PixelPlants.PLANTS[0],
        bloomedPlant: null,
        withered: false,
        overwatered: false,
        scene: 'greenhouse',
        potStyle: 'auto',
        companion: 'orange_cat',
        showCat: true,
        sounds: {
          rain: 0,
          fireplace: 0,
          wind: 0,
          keyboard: 0,
          cafe: 0,
          crickets: 0,
          ocean: 0,
          chimes: 0,
          musicbox: 0,
        },
        miniMode: false,
      };

      // Companion interaction state
      this.catHappyUntil = 0;
      this.companionBounceStart = -99;

      // Focus Easter-egg cameo (meteor / glowing butterfly / sky lantern)
      this.cameo = null;
      this.cameoCooldown = 45;
      this._resizing = false;
      this._visible = true;
      this._lastRafTime = 0;
      this._lastDrawTime = 0;
      this._accum = 0;

      // Particle pools
      this.raindrops = [];
      this.snowflakes = [];
      this.sakuraPetals = [];
      this.autumnLeaves = [];
      this.bubbles = [];
      this.embers = [];
      this.leaves = [];
      this.fireflies = [];
      this.sparkles = [];
      this.floatTexts = [];
      this.shootingStars = [];
      this.butterfly = { x: -10, y: 38, active: false, phase: 0, cooldown: 5 };

      this.stars = Array.from({ length: 34 }, (_, i) => ({
        x: (i * 41 + 11) % 154 + 3,
        y: (i * 23 + 7) % 56 + 4,
        phase: i * 0.7,
        bright: i % 5 === 0,
      }));

      // Pre-seeded city skyline buildings for city_night scene
      this.buildings = [
        { x: 4, w: 20, h: 48, col: '#1a2033' },
        { x: 26, w: 16, h: 36, col: '#1f273d' },
        { x: 44, w: 22, h: 54, col: '#161b2b' },
        { x: 68, w: 18, h: 40, col: '#1d2438' },
        { x: 88, w: 24, h: 58, col: '#151a29' },
        { x: 114, w: 17, h: 42, col: '#1e253b' },
        { x: 133, w: 23, h: 50, col: '#181e30' },
      ];
    }

    updateState(partial) {
      Object.assign(this.state, partial);
    }

    // Check if canvas click (normalized 0..1) hits an active Easter-egg cameo
    hitTestCameo(normX, normY) {
      if (!this.cameo) return false;
      const lx = normX * 160;
      const ly = normY * 112;
      const dx = lx - this.cameo.x;
      const dy = ly - this.cameo.y;
      return dx * dx + dy * dy <= 14 * 14;
    }

    catchCameo() {
      if (!this.cameo) return null;
      const caught = this.cameo;
      this.cameo = null;
      this.spawnBurstAt(caught.x, caught.y, 'sparkle', 16);
      this.floatTexts.push({
        x: Math.max(24, Math.min(136, caught.x)),
        y: Math.max(18, caught.y - 4),
        vy: -0.28,
        life: 1.25,
        text: '+15 EXP',
        color: '#ffe066',
      });
      return caught.type;
    }

    // Check if canvas click (normalized 0..1) hits our pixel companion on the right sill
    hitTestCat(normX, normY) {
      const comp = this.state.companion || (this.state.showCat ? 'orange_cat' : 'none');
      if (comp === 'none') return false;
      const lx = normX * 160;
      const ly = normY * 112;
      return lx >= 112 && lx <= 148 && ly >= 60 && ly <= 96;
    }

    petCat() {
      this.companionBounceStart = this.time;
      this.catHappyUntil = this.time + 1.8;
      const comp = this.state.companion || 'orange_cat';
      this.spawnBurstAt(129, 72, comp === 'witch_girl' ? 'sparkle' : 'heart', 9);
    }

    _getCompanionBounce() {
      const elapsed = this.time - this.companionBounceStart;
      const duration = 0.78; // exactly 3 crisp gentle hops (0.26s each)
      if (elapsed < 0 || elapsed >= duration) return 0;
      return Math.round(Math.abs(Math.sin((elapsed / duration) * Math.PI * 3)) * -2);
    }

    spawnBurstAt(cx, cy, type = 'sparkle', count = 14) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const speed = 0.3 + Math.random() * 0.75;
        this.sparkles.push({
          x: cx + (Math.random() - 0.5) * 12,
          y: cy + (Math.random() - 0.5) * 10,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.5,
          life: 1,
          decay: 0.015 + Math.random() * 0.012,
          type,
          color:
            type === 'heart'
              ? '#ff7b9c'
              : type === 'drop'
              ? '#7fd8ff'
              : ['#fff4a3', '#a6f2a6', '#8be9fd', '#ffd166'][i % 4],
        });
      }
    }

    spawnBurst(type = 'sparkle', count = 18) {
      this.spawnBurstAt(80, 52, type, count);
    }

    spawnFloatText(text, color = '#9ef59b') {
      this.floatTexts.push({
        x: 80 + (Math.random() - 0.5) * 14,
        y: 44,
        vy: -0.32,
        life: 1,
        text,
        color,
      });
    }

    attachPillCanvas(canvas) {
      this.pillCanvas = canvas;
      this.pillCtx = canvas ? canvas.getContext('2d') : null;
    }

    setResizing(flag) {
      this._resizing = Boolean(flag);
    }

    setVisible(flag) {
      const next = Boolean(flag);
      if (next === this._visible) return;
      this._visible = next;
      if (!next) {
        this.stop();
      } else {
        this.draw();
        if (this.pillCanvas && this.state.pillMode) {
          this.drawPillAvatar();
        }
        this.start();
      }
    }

    start() {
      if (this.rafId || !this._visible) return;
      this._lastRafTime = 0;
      this._lastDrawTime = 0;
      this._accum = 0;
      const loop = (now) => {
        if (!this._lastRafTime) {
          this._lastRafTime = now;
          this._lastDrawTime = now;
        }
        const dt = Math.min(0.1, Math.max(0, (now - this._lastRafTime) / 1000));
        this._lastRafTime = now;

        // Keep physics/particles at exact 60Hz feel, while throttling GPU canvas draw to 24fps (15fps while resizing)
        const drawIntervalMs = this._resizing ? 66 : 41.6;
        if (now - this._lastDrawTime >= drawIntervalMs) {
          this._accum += (now - this._lastDrawTime) / 1000;
          this._lastDrawTime = now;
          let steps = 0;
          while (this._accum >= 1 / 60 && steps < 4) {
            this.time += 1 / 60;
            this.stepParticles();
            this._accum -= 1 / 60;
            steps++;
          }
          if (this._accum > 0.1) this._accum = 0;
          this.draw();
          if (this.pillCanvas && this.state.pillMode) {
            this.drawPillAvatar();
          }
        }
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    stop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    _getDayPhase() {
      const hr = new Date().getHours();
      if (hr >= 6 && hr < 11) return 'morning';
      if (hr >= 11 && hr < 17) return 'day';
      if (hr >= 17 && hr < 20) return 'sunset';
      return 'night';
    }

    stepParticles() {
      const s = this.state.sounds;
      const scene = this.state.scene || 'greenhouse';
      const W = 160;
      const H = 112;

      // Raindrops
      if (s.rain > 0.02) {
        const spawnCount = Math.ceil(s.rain * 3);
        for (let i = 0; i < spawnCount; i++) {
          if (Math.random() < 0.65) {
            this.raindrops.push({
              x: Math.random() * (W + 20),
              y: -4,
              vy: 2.2 + s.rain * 1.4,
              vx: -0.45 - (s.wind || 0) * 0.8,
            });
          }
        }
      }
      for (let i = this.raindrops.length - 1; i >= 0; i--) {
        const r = this.raindrops[i];
        r.x += r.vx;
        r.y += r.vy;
        if (r.y > H - 22) this.raindrops.splice(i, 1);
      }

      // Snowflakes (automatic in snowy_cabin!)
      if (scene === 'snowy_cabin' && Math.random() < 0.32) {
        this.snowflakes.push({
          x: Math.random() * W,
          y: -2,
          vy: 0.35 + Math.random() * 0.35,
          vx: -0.12 - (s.wind || 0) * 0.45,
          phase: Math.random() * 6,
          size: Math.random() > 0.72 ? 2 : 1,
        });
      }
      for (let i = this.snowflakes.length - 1; i >= 0; i--) {
        const fl = this.snowflakes[i];
        fl.x += fl.vx + Math.sin(this.time * 2 + fl.phase) * 0.14;
        fl.y += fl.vy;
        if (fl.y > H - 22 || fl.x < -4) this.snowflakes.splice(i, 1);
      }

      // Drifting anime sakura petals (automatic in sakura_shrine!)
      if (scene === 'sakura_shrine' && Math.random() < 0.24) {
        this.sakuraPetals.push({
          x: Math.random() * (W + 30),
          y: -3,
          vx: -0.32 - (s.wind || 0) * 0.55,
          vy: 0.28 + Math.random() * 0.25,
          phase: Math.random() * 6,
          col: Math.random() > 0.35 ? '#ffb3cb' : '#ffe3ec',
        });
      }
      for (let i = this.sakuraPetals.length - 1; i >= 0; i--) {
        const pt = this.sakuraPetals[i];
        pt.x += pt.vx + Math.sin(this.time * 2.4 + pt.phase) * 0.22;
        pt.y += pt.vy;
        if (pt.y > H - 20 || pt.x < -6) this.sakuraPetals.splice(i, 1);
      }

      // Drifting golden ginkgo & crimson maple leaves (automatic in autumn_ginkgo!)
      if (scene === 'autumn_ginkgo' && Math.random() < 0.18) {
        const cols = ['#ffd166', '#f4a236', '#e0643b', '#ffbe4f'];
        this.autumnLeaves.push({
          x: Math.random() * (W + 24),
          y: -3,
          vx: -0.25 - (s.wind || 0) * 0.5,
          vy: 0.32 + Math.random() * 0.24,
          phase: Math.random() * 6,
          col: cols[Math.floor(Math.random() * cols.length)],
        });
      }
      for (let i = this.autumnLeaves.length - 1; i >= 0; i--) {
        const al = this.autumnLeaves[i];
        al.x += al.vx + Math.sin(this.time * 2.6 + al.phase) * 0.28;
        al.y += al.vy;
        if (al.y > H - 20 || al.x < -6) this.autumnLeaves.splice(i, 1);
      }

      // Slowly rising underwater bubbles (automatic in deep_sea!)
      if (scene === 'deep_sea' && Math.random() < 0.14) {
        this.bubbles.push({
          x: 10 + Math.random() * (W - 20),
          y: H - 22,
          vy: -0.28 - Math.random() * 0.3,
          phase: Math.random() * 6,
          big: Math.random() > 0.65,
        });
      }
      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const b = this.bubbles[i];
        b.y += b.vy;
        b.x += Math.sin(this.time * 3 + b.phase) * 0.12;
        if (b.y < -4) this.bubbles.splice(i, 1);
      }

      // Fireplace embers
      if (s.fireplace > 0.02 && Math.random() < 0.14 + s.fireplace * 0.25) {
        this.embers.push({
          x: 12 + Math.random() * (W - 24),
          y: H - 16,
          vx: (Math.random() - 0.5) * 0.25,
          vy: -0.25 - Math.random() * 0.4,
          life: 1,
        });
      }
      for (let i = this.embers.length - 1; i >= 0; i--) {
        const e = this.embers[i];
        e.x += e.vx + Math.sin(this.time * 4 + i) * 0.08;
        e.y += e.vy;
        e.life -= 0.012;
        if (e.life <= 0) this.embers.splice(i, 1);
      }

      // Wind leaves
      if (s.wind > 0.02 && Math.random() < 0.04 + s.wind * 0.08) {
        this.leaves.push({
          x: -6,
          y: 12 + Math.random() * 55,
          vx: 0.65 + s.wind * 1.1,
          vy: 0.15 + Math.random() * 0.2,
          phase: Math.random() * 6,
          color: Math.random() > 0.4 ? '#7bc96f' : '#a8e082',
        });
      }
      for (let i = this.leaves.length - 1; i >= 0; i--) {
        const lf = this.leaves[i];
        lf.x += lf.vx;
        lf.y += lf.vy + Math.sin(this.time * 3 + lf.phase) * 0.25;
        if (lf.x > W + 8 || lf.y > H - 20) this.leaves.splice(i, 1);
      }

      // Fireflies (when crickets active or starry_terrace)
      const wantFireflies = s.crickets > 0.02 || scene === 'starry_terrace';
      const maxFireflies = scene === 'starry_terrace' ? 10 : Math.ceil(6 + (s.crickets || 0) * 10);
      if (wantFireflies && this.fireflies.length < maxFireflies) {
        this.fireflies.push({
          x: 12 + Math.random() * (W - 24),
          y: 16 + Math.random() * 62,
          vx: (Math.random() - 0.5) * 0.2,
          vy: (Math.random() - 0.5) * 0.15,
          phase: Math.random() * Math.PI * 2,
        });
      } else if (!wantFireflies && this.fireflies.length > 0) {
        this.fireflies.pop();
      }
      for (const f of this.fireflies) {
        f.x += f.vx + Math.sin(this.time + f.phase) * 0.08;
        f.y += f.vy + Math.cos(this.time * 0.8 + f.phase) * 0.07;
        if (f.x < 8) f.x = W - 10;
        if (f.x > W - 8) f.x = 10;
        if (f.y < 10) f.y = 70;
        if (f.y > 76) f.y = 14;
      }

      // Shooting stars (starry_terrace or night skies)
      if (scene === 'starry_terrace' && Math.random() < 0.008) {
        this.shootingStars.push({
          x: 20 + Math.random() * 110,
          y: 6 + Math.random() * 24,
          vx: 1.9 + Math.random() * 0.8,
          vy: 0.75 + Math.random() * 0.4,
          life: 1,
        });
      }
      for (let i = this.shootingStars.length - 1; i >= 0; i--) {
        const st = this.shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life -= 0.032;
        if (st.life <= 0) this.shootingStars.splice(i, 1);
      }

      // Occasional daytime butterfly (greenhouse / seaside when not raining)
      if ((scene === 'greenhouse' || scene === 'seaside') && s.rain < 0.05) {
        if (!this.butterfly.active) {
          this.butterfly.cooldown -= 1 / 60;
          if (this.butterfly.cooldown <= 0) {
            this.butterfly.active = true;
            this.butterfly.x = -6;
            this.butterfly.y = 26 + Math.random() * 30;
            this.butterfly.phase = Math.random() * 6;
          }
        } else {
          this.butterfly.x += 0.42;
          this.butterfly.y += Math.sin(this.time * 4.2 + this.butterfly.phase) * 0.35;
          if (this.butterfly.x > W + 10) {
            this.butterfly.active = false;
            this.butterfly.cooldown = 7 + Math.random() * 9;
          }
        }
      } else {
        this.butterfly.active = false;
      }

      // Interactive focus cameo Easter eggs (meteor / glowing butterfly / sky lantern)
      if (this.cameo) {
        const c = this.cameo;
        c.age += 1 / 60;
        if (c.type === 'meteor') {
          c.x += c.vx;
          c.y += c.vy;
        } else if (c.type === 'butterfly') {
          c.x += c.vx;
          c.y = c.baseY + Math.sin(this.time * 3.8 + c.phase) * 7;
        } else {
          // sky lantern floating gently upward
          c.x = c.baseX + Math.sin(this.time * 1.4 + c.phase) * 6;
          c.y += c.vy;
        }
        if (Math.random() < 0.22) {
          this.sparkles.push({
            x: c.x + (Math.random() - 0.5) * 4,
            y: c.y + (Math.random() - 0.5) * 4,
            vx: (Math.random() - 0.5) * 0.12,
            vy: 0.08 + Math.random() * 0.1,
            life: 0.55,
            decay: 0.025,
            type: 'sparkle',
            color: c.type === 'lantern' ? '#ffd166' : c.type === 'butterfly' ? '#7ef9ff' : '#fff4a3',
          });
        }
        if (c.x < -16 || c.x > W + 16 || c.y < -14 || c.y > H) {
          this.cameo = null;
        }
      } else if (this.state.running && this.state.mode === 'focus' && !this.state.bloomedPlant) {
        this.cameoCooldown -= 1 / 60;
        if (this.cameoCooldown <= 0) {
          const types = ['meteor', 'butterfly', 'lantern'];
          const pick = types[Math.floor(Math.random() * types.length)];
          if (pick === 'meteor') {
            this.cameo = {
              type: 'meteor',
              x: -6,
              y: 12 + Math.random() * 14,
              vx: 0.34,
              vy: 0.08,
              age: 0,
              phase: 0,
            };
          } else if (pick === 'butterfly') {
            const fromLeft = Math.random() < 0.5;
            const by = 32 + Math.random() * 20;
            this.cameo = {
              type: 'butterfly',
              x: fromLeft ? -6 : W + 6,
              y: by,
              baseY: by,
              vx: fromLeft ? 0.28 : -0.28,
              vy: 0,
              age: 0,
              phase: Math.random() * 6,
            };
          } else {
            const lx = 26 + Math.random() * 76;
            this.cameo = {
              type: 'lantern',
              x: lx,
              y: 86,
              baseX: lx,
              vx: 0,
              vy: -0.15,
              age: 0,
              phase: Math.random() * 6,
            };
          }
          this.cameoCooldown = 140 + Math.random() * 100;
        }
      }

      // Celebration / watering sparkles
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const sp = this.sparkles[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.015;
        sp.life -= sp.decay;
        if (sp.life <= 0) this.sparkles.splice(i, 1);
      }

      // Floating boost texts ("-4s")
      for (let i = this.floatTexts.length - 1; i >= 0; i--) {
        const ft = this.floatTexts[i];
        ft.y += ft.vy;
        ft.life -= 0.018;
        if (ft.life <= 0) this.floatTexts.splice(i, 1);
      }
    }

    draw() {
      const W = 160;
      const H = 112;
      if (this.canvas.width !== W || this.canvas.height !== H) {
        this.canvas.width = W;
        this.canvas.height = H;
      }

      const ctx = this.ctx;
      ctx.imageSmoothingEnabled = false;
      const s = this.state.sounds;
      const scene = this.state.scene || 'greenhouse';

      // 1. Render chosen pixel-art background scene
      if (scene === 'sakura_shrine') {
        this.drawSakuraShrineScene(ctx, W, H, s);
      } else if (scene === 'anime_classroom') {
        this.drawAnimeClassroomScene(ctx, W, H, s);
      } else if (scene === 'city_night') {
        this.drawCityNightScene(ctx, W, H, s);
      } else if (scene === 'seaside') {
        this.drawSeasideScene(ctx, W, H, s);
      } else if (scene === 'snowy_cabin') {
        this.drawSnowyCabinScene(ctx, W, H, s);
      } else if (scene === 'starry_terrace') {
        this.drawStarryTerraceScene(ctx, W, H, s);
      } else if (scene === 'bamboo_tea') {
        this.drawBambooTeaScene(ctx, W, H, s);
      } else if (scene === 'night_train') {
        this.drawNightTrainScene(ctx, W, H, s);
      } else if (scene === 'autumn_ginkgo') {
        this.drawAutumnGinkgoScene(ctx, W, H, s);
      } else if (scene === 'deep_sea') {
        this.drawDeepSeaScene(ctx, W, H, s);
      } else if (scene === 'sky_castle') {
        this.drawSkyCastleScene(ctx, W, H, s);
      } else {
        this.drawGreenhouseScene(ctx, W, H, s);
      }

      // Warm hearth overlay when fireplace white noise is on
      if (s.fireplace > 0.05) {
        const flicker = 0.07 + Math.sin(this.time * 9) * 0.025 + s.fireplace * 0.13;
        ctx.fillStyle = `rgba(255, 138, 61, ${flicker.toFixed(3)})`;
        ctx.fillRect(0, 0, W, H);
      }

      // 2. Midground weather particles (rain, snow, sakura, autumn, bubbles, leaves, butterfly)
      if (this.raindrops.length > 0) {
        ctx.fillStyle = 'rgba(186, 224, 245, 0.75)';
        for (const r of this.raindrops) {
          ctx.fillRect(Math.floor(r.x), Math.floor(r.y), 1, 4);
        }
      }

      if (this.snowflakes.length > 0) {
        ctx.fillStyle = 'rgba(240, 248, 255, 0.88)';
        for (const fl of this.snowflakes) {
          ctx.fillRect(Math.floor(fl.x), Math.floor(fl.y), fl.size, fl.size);
        }
      }

      if (this.sakuraPetals.length > 0) {
        for (const pt of this.sakuraPetals) {
          ctx.fillStyle = pt.col;
          ctx.fillRect(Math.floor(pt.x), Math.floor(pt.y), 2, 1);
          ctx.fillRect(Math.floor(pt.x) + 1, Math.floor(pt.y) + 1, 1, 1);
        }
      }

      if (this.autumnLeaves.length > 0) {
        for (const al of this.autumnLeaves) {
          ctx.fillStyle = al.col;
          ctx.fillRect(Math.floor(al.x), Math.floor(al.y), 2, 2);
        }
      }

      if (this.bubbles.length > 0) {
        for (const b of this.bubbles) {
          const bx = Math.floor(b.x);
          const by = Math.floor(b.y);
          ctx.fillStyle = 'rgba(186, 244, 255, 0.55)';
          ctx.fillRect(bx, by, b.big ? 3 : 2, b.big ? 3 : 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.fillRect(bx, by, 1, 1);
        }
      }

      for (const lf of this.leaves) {
        ctx.fillStyle = lf.color;
        ctx.fillRect(Math.floor(lf.x), Math.floor(lf.y), 2, 2);
      }

      if (this.butterfly.active) {
        const bx = Math.floor(this.butterfly.x);
        const by = Math.floor(this.butterfly.y);
        const flap = Math.floor(this.time * 12) % 2 === 0;
        ctx.fillStyle = '#ffe066';
        ctx.fillRect(bx - 1, by, 1, flap ? 2 : 1);
        ctx.fillRect(bx + 1, by, 1, flap ? 2 : 1);
        ctx.fillStyle = '#5c4028';
        ctx.fillRect(bx, by, 1, 2);
      }

      // 3. Windowsill / Terrace floor (styled per scene!)
      this.drawSillFloor(ctx, W, H, scene);

      // 4. Left & right sill props + cute pixel anime companion!
      const compId = this.state.companion || (this.state.showCat ? 'orange_cat' : 'none');
      this.drawSillProps(ctx, H - 22, scene, s.cafe > 0.05 || this.state.mode === 'break', compId !== 'none');
      if (compId !== 'none') {
        this.drawCompanion(ctx, compId, 118, H - 22);
      }

      // 5. Center Pot + Growing Pixel Plant
      const cx = Math.floor(W / 2);
      const potTopY = H - 39;
      const scale = 2;

      // Ground shadow under pot
      ctx.fillStyle = 'rgba(20, 12, 8, 0.35)';
      ctx.fillRect(cx - 12, H - 18, 24, 3);

      // Natural organic pixel puddle when overwatered — shrinks & evaporates smoothly over 12s
      const puddleRemain = (this.state.overwaterUntil || 0) - Date.now();
      const puddleLvl = puddleRemain > 0 ? Math.min(1, puddleRemain / 12000) : 0;
      if (puddleLvl > 0.01) {
        const alpha = Math.min(1, puddleLvl * 1.35);
        const halfW = Math.round(7 + puddleLvl * 10); // shrinks smoothly from 17px -> 7px each side
        const topHalfW = Math.max(4, halfW - 3);
        const botHalfW = Math.max(5, halfW - 2);

        // Subtle damp halo absorbed into sill wood/stone
        ctx.fillStyle = `rgba(28, 68, 92, ${(0.28 * alpha).toFixed(2)})`;
        ctx.fillRect(cx - halfW - 1, H - 17, (halfW + 1) * 2, 3);
        ctx.fillRect(cx - botHalfW, H - 14, botHalfW * 2, 1);

        // Main organic stepped puddle silhouette (asymmetric natural contour)
        ctx.fillStyle = `rgba(68, 162, 212, ${(0.56 * alpha).toFixed(2)})`;
        ctx.fillRect(cx - topHalfW, H - 18, topHalfW * 2 - 1, 1);
        ctx.fillRect(cx - halfW, H - 17, halfW * 2, 2);
        ctx.fillRect(cx - botHalfW + 1, H - 15, botHalfW * 2 - 2, 1);

        // Slightly deeper pool center right around pot base
        const coreHalf = Math.max(3, Math.round(halfW * 0.62));
        ctx.fillStyle = `rgba(54, 144, 196, ${(0.42 * alpha).toFixed(2)})`;
        ctx.fillRect(cx - coreHalf, H - 17, coreHalf * 2, 2);

        // Detached tiny splash droplets around puddle (evaporate first!)
        if (puddleLvl > 0.42) {
          const dropA = Math.min(1, (puddleLvl - 0.42) / 0.35);
          ctx.fillStyle = `rgba(88, 184, 228, ${(0.55 * dropA).toFixed(2)})`;
          ctx.fillRect(cx - halfW - 4, H - 16, 2, 1);
          ctx.fillRect(cx + halfW + 2, H - 15, 2, 1);
          if (puddleLvl > 0.68) {
            ctx.fillRect(cx - halfW - 2, H - 14, 1, 1);
            ctx.fillRect(cx + halfW + 4, H - 17, 1, 1);
          }
        }

        // Gentle shimmering water surface highlight
        if (puddleLvl > 0.2) {
          const shimmer = 0.32 + 0.22 * Math.sin(this.time * 5.2);
          const shimShift = Math.round(Math.sin(this.time * 2.2));
          ctx.fillStyle = `rgba(184, 236, 255, ${(shimmer * alpha).toFixed(2)})`;
          const leftSpan = Math.max(2, Math.round(puddleLvl * 5));
          const rightSpan = Math.max(2, Math.round(puddleLvl * 4));
          ctx.fillRect(cx - halfW + 3 + shimShift, H - 17, leftSpan, 1);
          ctx.fillRect(cx + Math.max(2, halfW - rightSpan - 3) - shimShift, H - 16, rightSpan, 1);
        }
      }

      let sprite;
      let rarityPot = 'terracotta';
      if (this.state.withered) {
        sprite = global.PixelPlants.WITHERED_PLANT;
      } else if (this.state.bloomedPlant) {
        sprite = this.state.bloomedPlant;
        const rInfo = global.PixelPlants.RARITIES[sprite.rarity];
        rarityPot = rInfo ? rInfo.potStyle : 'terracotta';
      } else {
        const p = this.state.progress;
        if (p >= 1) {
          sprite = this.state.targetPlant;
          const rInfo = global.PixelPlants.RARITIES[sprite.rarity];
          rarityPot = rInfo ? rInfo.potStyle : 'terracotta';
        } else if (p >= 0.8) {
          sprite = global.PixelPlants.GROWTH_STAGES[3];
        } else if (p >= 0.5) {
          sprite = global.PixelPlants.GROWTH_STAGES[2];
        } else if (p >= 0.2) {
          sprite = global.PixelPlants.GROWTH_STAGES[1];
        } else {
          sprite = global.PixelPlants.GROWTH_STAGES[0];
        }
      }

      const activePotStyle =
        this.state.potStyle && this.state.potStyle !== 'auto' ? this.state.potStyle : rarityPot;
      drawPixelPot(ctx, cx, potTopY, scale, activePotStyle);

      const windAmp = 0.6 + (s.wind || 0) * 2.2;
      const swayX = this.state.overwatered
        ? Math.round(Math.sin(this.time * 22) * 1.1)
        : this.state.progress > 0.15 || this.state.bloomedPlant
        ? Math.round(Math.sin(this.time * (1.8 + (s.wind || 0) * 2.5)) * windAmp)
        : 0;
      const bobY =
        this.state.running || this.state.bloomedPlant
          ? Math.round(Math.sin(this.time * 3.2) * 0.55)
          : 0;

      if (this.state.bloomedPlant) {
        const glowAlpha = 0.14 + Math.sin(this.time * 4) * 0.06;
        ctx.fillStyle = `rgba(255, 232, 138, ${glowAlpha.toFixed(3)})`;
        ctx.fillRect(cx - 18, potTopY - 34, 36, 32);
      }

      drawPixelSprite(ctx, sprite, cx - 16 + swayX, potTopY - 31 + bobY, scale);

      // 6. Foreground particles: Fireflies, Embers, Sparkles, Float Texts
      for (const f of this.fireflies) {
        const glow = 0.45 + 0.55 * Math.sin(this.time * 4.5 + f.phase);
        ctx.fillStyle = `rgba(218, 255, 138, ${glow.toFixed(2)})`;
        ctx.fillRect(Math.floor(f.x), Math.floor(f.y), 2, 2);
      }

      for (const e of this.embers) {
        ctx.fillStyle = `rgba(255, 166, 77, ${Math.max(0, e.life).toFixed(2)})`;
        ctx.fillRect(Math.floor(e.x), Math.floor(e.y), 1, 1);
      }

      for (const sp of this.sparkles) {
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = Math.max(0, sp.life);
        const sx = Math.floor(sp.x);
        const sy = Math.floor(sp.y);
        if (sp.type === 'heart') {
          ctx.fillRect(sx, sy, 2, 2);
          ctx.fillRect(sx + 2, sy, 2, 2);
          ctx.fillRect(sx + 1, sy + 2, 2, 1);
        } else if (sp.type === 'drop') {
          ctx.fillRect(sx + 1, sy, 1, 1);
          ctx.fillRect(sx, sy + 1, 3, 2);
        } else {
          ctx.fillRect(sx, sy, 2, 2);
        }
        ctx.globalAlpha = 1;
      }

      if (this.cameo) {
        this.drawCameo(ctx, this.cameo);
      }

      if (this.floatTexts.length > 0) {
        ctx.font = 'bold 9px Consolas, monospace';
        ctx.textAlign = 'center';
        for (const ft of this.floatTexts) {
          ctx.globalAlpha = Math.max(0, Math.min(1, ft.life * 1.4));
          const fx = Math.round(ft.x);
          const fy = Math.round(ft.y);
          ctx.fillStyle = '#121c15';
          ctx.fillText(ft.text, fx + 1, fy + 1);
          ctx.fillStyle = ft.color;
          ctx.fillText(ft.text, fx, fy);
        }
        ctx.globalAlpha = 1;
      }

      if (s.keyboard > 0.05) {
        const pulse = Math.sin(this.time * 12) > 0.2;
        ctx.fillStyle = pulse ? '#7ee787' : '#32593a';
        ctx.fillRect(W - 10, H - 8, 3, 2);
      }
    }

    drawCameo(ctx, c) {
      const cx = Math.round(c.x);
      const cy = Math.round(c.y);
      const pulse = 0.55 + 0.45 * Math.sin(this.time * 8);

      if (c.type === 'meteor') {
        // Shimmering stardust tail behind shooting star
        ctx.fillStyle = 'rgba(139, 233, 253, 0.35)';
        ctx.fillRect(cx - 9, cy - 2, 4, 1);
        ctx.fillStyle = 'rgba(174, 244, 255, 0.65)';
        ctx.fillRect(cx - 5, cy - 1, 4, 2);
        // Star halo & bright core
        ctx.fillStyle = `rgba(255, 244, 163, ${(0.35 + pulse * 0.35).toFixed(2)})`;
        ctx.fillRect(cx - 2, cy - 2, 6, 6);
        ctx.fillStyle = '#fff9d6';
        ctx.fillRect(cx, cy - 1, 2, 4);
        ctx.fillRect(cx - 1, cy, 4, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cx, cy, 2, 2);
      } else if (c.type === 'butterfly') {
        const flap = Math.floor(this.time * 10) % 2 === 0;
        ctx.fillStyle = `rgba(126, 249, 255, ${(0.22 + pulse * 0.22).toFixed(2)})`;
        ctx.fillRect(cx - 4, cy - 3, 9, 7);
        ctx.fillStyle = '#7ef9ff';
        ctx.fillRect(cx - 3, cy - (flap ? 2 : 1), 3, flap ? 3 : 2);
        ctx.fillRect(cx + 1, cy - (flap ? 2 : 1), 3, flap ? 3 : 2);
        ctx.fillStyle = '#ffe066';
        ctx.fillRect(cx - 2, cy, 1, 1);
        ctx.fillRect(cx + 2, cy, 1, 1);
        ctx.fillStyle = '#2d3a4b';
        ctx.fillRect(cx, cy - 1, 1, 3);
      } else {
        // Warm glowing sky lantern
        ctx.fillStyle = `rgba(255, 198, 92, ${(0.22 + pulse * 0.2).toFixed(2)})`;
        ctx.fillRect(cx - 4, cy - 4, 10, 11);
        ctx.fillStyle = '#7a3b1e';
        ctx.fillRect(cx - 2, cy - 3, 6, 1);
        ctx.fillRect(cx - 2, cy + 3, 6, 1);
        ctx.fillStyle = '#ff9e4a';
        ctx.fillRect(cx - 2, cy - 2, 6, 5);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(cx - 1, cy - 1, 4, 4);
        ctx.fillStyle = '#fff9d6';
        ctx.fillRect(cx, cy + 1, 2, 2);
      }
    }

    // --- NEW ANIME SCENE A: Sakura Shrine (Torii Gate + Petals) ---
    drawSakuraShrineScene(ctx, W, H, s) {
      const bands = ['#4f3d69', '#8a597c', '#cf8497', '#f5bcc2'];
      const bandH = Math.ceil((H - 22) / bands.length);
      bands.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(0, i * bandH, W, bandH);
      });

      // Soft warm sun disc behind mist
      ctx.fillStyle = 'rgba(255, 240, 224, 0.32)';
      ctx.fillRect(114, 10, 24, 24);
      ctx.fillStyle = '#fff2df';
      ctx.fillRect(120, 16, 12, 12);

      // Distant soft lavender shrine hills
      ctx.fillStyle = '#5e496b';
      ctx.fillRect(0, 72, W, 20);
      for (let x = 0; x < W; x += 22) {
        ctx.fillRect(x, 68, 18, 4);
      }

      // Vermilion Pixel Torii Gate (background center-left)
      const tx = 28;
      ctx.fillStyle = '#2b1d24';
      ctx.fillRect(tx - 4, 34, 46, 3); // top black kasagi cap
      ctx.fillStyle = '#d9383a';
      ctx.fillRect(tx - 2, 37, 42, 4); // upper lintel
      ctx.fillRect(tx + 2, 46, 34, 3); // lower tie-beam
      ctx.fillRect(tx + 6, 41, 4, 49); // left pillar
      ctx.fillRect(tx + 28, 41, 4, 49); // right pillar
      ctx.fillStyle = '#a82328';
      ctx.fillRect(tx + 9, 41, 1, 49);
      ctx.fillRect(tx + 31, 41, 1, 49);
      // Center gold plaque
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(tx + 17, 41, 4, 6);

      // Cherry blossom foliage framing top corners
      const drawBlossomCluster = (bx, by, bw, bh) => {
        ctx.fillStyle = '#d97297';
        ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = '#ffa6c4';
        ctx.fillRect(bx + 2, by + 1, bw - 4, bh - 3);
        ctx.fillStyle = '#ffe3ec';
        ctx.fillRect(bx + 4, by + 2, Math.max(4, bw - 10), Math.max(2, bh - 6));
      };
      drawBlossomCluster(0, 0, 42, 16);
      drawBlossomCluster(0, 12, 22, 14);
      drawBlossomCluster(118, 0, 42, 18);
      drawBlossomCluster(136, 14, 24, 14);
    }

    // --- NEW ANIME SCENE B: Makoto-Shinkai After-School Sunset Classroom ---
    drawAnimeClassroomScene(ctx, W, H, s) {
      const bands = ['#31244f', '#6e3866', '#bd5964', '#f29e63', '#ffd285'];
      const bandH = Math.ceil((H - 22) / bands.length);
      bands.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(0, i * bandH, W, bandH);
      });

      // Golden sunset clouds
      this._drawClouds(ctx, W, 'rgba(255, 224, 178, 0.62)', s.wind || 0.15);

      // Distant sunset town silhouette + power poles & wires
      ctx.fillStyle = '#2d203d';
      ctx.fillRect(0, 74, W, 18);
      ctx.fillRect(24, 46, 2, 32);
      ctx.fillRect(20, 50, 10, 1);
      ctx.fillRect(126, 48, 2, 30);
      ctx.fillRect(122, 52, 10, 1);
      // Catenary power line
      ctx.fillStyle = 'rgba(45, 32, 61, 0.72)';
      for (let x = 26; x < 126; x += 2) {
        const sag = Math.round(Math.sin(((x - 26) / 100) * Math.PI) * 7);
        ctx.fillRect(x, 51 + sag, 2, 1);
      }

      // Passing distant anime commuter train!
      const trainX = Math.floor(((this.time * 14) % (W + 120)) - 60);
      ctx.fillStyle = '#3c3052';
      ctx.fillRect(trainX, 70, 46, 5);
      ctx.fillStyle = '#ffe599';
      for (let wx = 3; wx < 42; wx += 6) {
        ctx.fillRect(trainX + wx, 71, 3, 2);
      }

      // Billowing translucent white anime classroom curtain on left!
      const breeze = Math.sin(this.time * 2.2) * (2 + (s.wind || 0) * 5);
      for (let y = 0; y < H - 22; y += 2) {
        const wave = Math.round(Math.sin(y * 0.08 + this.time * 2.4) * 2.2 + (y / 90) * breeze);
        const cw = Math.max(8, 18 + wave);
        ctx.fillStyle = 'rgba(255, 245, 238, 0.28)';
        ctx.fillRect(3, y, cw, 2);
        ctx.fillStyle = 'rgba(255, 250, 245, 0.42)';
        ctx.fillRect(3 + cw - 2, y, 2, 2);
      }

      // Classroom wooden window frame
      ctx.fillStyle = 'rgba(69, 43, 30, 0.52)';
      ctx.fillRect(0, 0, W, 3);
      ctx.fillRect(0, 0, 3, H);
      ctx.fillRect(W - 3, 0, 3, H);
      ctx.fillRect(79, 0, 2, H - 22);
    }

    // --- SCENE 8: Zen Misty Bamboo Tea Room ---
    drawBambooTeaScene(ctx, W, H, s) {
      const bands = ['#2d4d47', '#4a756a', '#7aa391', '#b6d1be'];
      const bandH = Math.ceil((H - 22) / bands.length);
      bands.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(0, i * bandH, W, bandH);
      });

      // Soft drifting mountain mist
      const mistShift = Math.floor(this.time * 3) % 40;
      ctx.fillStyle = 'rgba(232, 245, 236, 0.25)';
      ctx.fillRect(0, 56, W, 12);
      ctx.fillRect(-mistShift, 64, 90, 8);
      ctx.fillRect(100 - mistShift, 62, 85, 8);

      // Layered swaying emerald bamboo stalks
      const stalks = [
        { x: 14, w: 4, col: '#24523a', hi: '#468a5c', phase: 0 },
        { x: 28, w: 3, col: '#316b49', hi: '#5ea870', phase: 1.2 },
        { x: 46, w: 2, col: '#4a8563', hi: '#79b88c', phase: 2.1 },
        { x: 112, w: 2, col: '#4a8563', hi: '#79b88c', phase: 0.7 },
        { x: 128, w: 3, col: '#316b49', hi: '#5ea870', phase: 1.9 },
        { x: 144, w: 4, col: '#24523a', hi: '#468a5c', phase: 2.8 },
      ];
      stalks.forEach((st) => {
        const sway = Math.sin(this.time * (1.2 + (s.wind || 0) * 2) + st.phase) * (1.2 + (s.wind || 0) * 2.5);
        for (let seg = 0; seg < 6; seg++) {
          const sy = seg * 15;
          const sx = Math.round(st.x + ((6 - seg) / 6) * sway);
          ctx.fillStyle = st.col;
          ctx.fillRect(sx, sy, st.w, 14);
          ctx.fillStyle = st.hi;
          ctx.fillRect(sx, sy, 1, 14);
          // Bamboo node ring
          ctx.fillStyle = '#a8d9a5';
          ctx.fillRect(sx - 1, sy + 14, st.w + 2, 1);
          // Little bamboo leaves
          if ((seg + Math.floor(st.x)) % 2 === 0) {
            ctx.fillStyle = st.hi;
            ctx.fillRect(sx + st.w, sy + 4, 5, 2);
            ctx.fillRect(sx + st.w + 3, sy + 6, 3, 1);
          } else {
            ctx.fillStyle = st.col;
            ctx.fillRect(sx - 5, sy + 5, 5, 2);
          }
        }
      });

      // Shoji timber frame
      ctx.fillStyle = 'rgba(69, 46, 30, 0.5)';
      ctx.fillRect(0, 0, W, 3);
      ctx.fillRect(0, 0, 3, H);
      ctx.fillRect(W - 3, 0, 3, H);
    }

    // --- SCENE 9: Cozy Sleeper Night Train (scrolling moonlit countryside!) ---
    drawNightTrainScene(ctx, W, H, s) {
      const bands = ['#0a0f21', '#131b38', '#1d284f', '#293561'];
      const bandH = Math.ceil((H - 22) / bands.length);
      bands.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(0, i * bandH, W, bandH);
      });

      this._drawStarsAndMoon(ctx, bands[0], 124, 11);

      // Continuously scrolling distant hills
      const hillScroll = Math.floor(this.time * 18) % 40;
      ctx.fillStyle = '#141d36';
      ctx.fillRect(0, 68, W, 24);
      for (let x = -40; x < W + 40; x += 40) {
        ctx.fillRect(x - hillScroll, 62, 24, 6);
        ctx.fillRect(x + 6 - hillScroll, 59, 12, 3);
      }

      // Twinkling distant town lights scrolling past
      const townScroll = Math.floor(this.time * 32) % 80;
      for (let i = 0; i < 6; i++) {
        const lx = ((i * 29 - townScroll) % (W + 20) + (W + 20)) % (W + 20) - 10;
        ctx.fillStyle = i % 3 === 0 ? '#8be9fd' : '#ffd97d';
        ctx.fillRect(Math.floor(lx), 74 + (i % 3) * 3, 2, 1);
      }

      // Fast-scrolling silhouette trackside utility poles!
      const poleScroll = Math.floor(this.time * 68) % 64;
      ctx.fillStyle = '#0c101f';
      for (let px = -poleScroll; px < W + 64; px += 64) {
        ctx.fillRect(px, 24, 3, 66);
        ctx.fillRect(px - 5, 30, 13, 2);
      }
      // Parallax power wire
      ctx.fillStyle = 'rgba(15, 20, 38, 0.7)';
      ctx.fillRect(0, 32, W, 1);

      // Retro wooden sleeper-train rounded corner window frame
      ctx.fillStyle = '#38251c';
      ctx.fillRect(0, 0, W, 5);
      ctx.fillRect(0, 0, 5, H);
      ctx.fillRect(W - 5, 0, 5, H);
      ctx.fillRect(5, 5, 4, 4);
      ctx.fillRect(W - 9, 5, 4, 4);
      ctx.fillStyle = '#5c3d2e';
      ctx.fillRect(0, 4, W, 1);
    }

    // --- SCENE 10: Golden Autumn Ginkgo Afternoon ---
    drawAutumnGinkgoScene(ctx, W, H, s) {
      const bands = ['#457ca8', '#6da1c7', '#a6cbe0', '#ebd9bd'];
      const bandH = Math.ceil((H - 22) / bands.length);
      bands.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(0, i * bandH, W, bandH);
      });

      this._drawClouds(ctx, W, 'rgba(255, 250, 240, 0.78)', s.wind || 0.2);

      // Autumn golden hillside
      ctx.fillStyle = '#b56e32';
      ctx.fillRect(0, 74, W, 18);
      ctx.fillStyle = '#d98f32';
      for (let x = 0; x < W; x += 20) {
        ctx.fillRect(x, 70, 16, 5);
      }

      // Rich golden ginkgo & crimson maple canopies framing top corners
      const drawCanopy = (cx, cy, cw, ch, c1, c2, c3) => {
        ctx.fillStyle = c1;
        ctx.fillRect(cx, cy, cw, ch);
        ctx.fillStyle = c2;
        ctx.fillRect(cx + 2, cy + 1, cw - 4, ch - 3);
        ctx.fillStyle = c3;
        ctx.fillRect(cx + 5, cy + 3, Math.max(4, cw - 12), Math.max(2, ch - 7));
      };
      drawCanopy(0, 0, 46, 20, '#c47b1d', '#f2b830', '#ffe37a');
      drawCanopy(0, 16, 24, 14, '#b8462c', '#e36f3b', '#ffab66');
      drawCanopy(114, 0, 46, 22, '#c47b1d', '#f2b830', '#ffe37a');
      drawCanopy(134, 18, 26, 14, '#b8462c', '#e36f3b', '#ffab66');

      // Warm oak window frame
      ctx.fillStyle = 'rgba(84, 52, 32, 0.45)';
      ctx.fillRect(0, 0, W, 3);
      ctx.fillRect(0, 0, 3, H);
      ctx.fillRect(W - 3, 0, 3, H);
    }

    // --- SCENE 11: Tranquil Deep-Sea Submarine Porthole ---
    drawDeepSeaScene(ctx, W, H, s) {
      const bands = ['#237a94', '#1a5e7d', '#124261', '#0b2a45', '#071b30'];
      const bandH = Math.ceil((H - 22) / bands.length);
      bands.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(0, i * bandH, W, bandH);
      });

      // Shimmering diagonal underwater sunbeams
      const beamAlpha = 0.08 + Math.sin(this.time * 1.5) * 0.03;
      ctx.fillStyle = `rgba(168, 242, 255, ${beamAlpha.toFixed(3)})`;
      for (let i = 0; i < 18; i++) {
        ctx.fillRect(28 + i * 2, i * 4, 16, 4);
        ctx.fillRect(92 + i * 2, i * 4, 12, 4);
      }

      // Gently swaying seafloor kelp silhouettes
      for (let kx of [16, 24, 134, 144]) {
        const kSway = Math.round(Math.sin(this.time * 2 + kx) * 1.5);
        ctx.fillStyle = '#0d4a4c';
        ctx.fillRect(kx, 76, 2, 14);
        ctx.fillRect(kx + kSway, 66, 2, 11);
        ctx.fillRect(kx + kSway * 2, 58, 2, 9);
      }

      // Tiny swimming school of golden/cyan pixel fish!
      const f1x = Math.floor(((this.time * 8 + 20) % (W + 24)) - 12);
      const f1y = 32 + Math.round(Math.sin(this.time * 2.5) * 3);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(f1x, f1y, 5, 3);
      ctx.fillRect(f1x - 2, f1y, 2, 1);
      ctx.fillRect(f1x - 2, f1y + 2, 2, 1);
      ctx.fillStyle = '#1b263b';
      ctx.fillRect(f1x + 3, f1y + 1, 1, 1);

      // Gentle glowing pink jellyfish drifting left
      const jx = Math.floor(W + 16 - ((this.time * 4.5 + 40) % (W + 32)));
      const jy = 22 + Math.round(Math.sin(this.time * 2.8) * 4);
      ctx.fillStyle = 'rgba(255, 166, 214, 0.78)';
      ctx.fillRect(jx, jy, 6, 3);
      ctx.fillRect(jx + 1, jy - 1, 4, 1);
      ctx.fillStyle = 'rgba(186, 232, 255, 0.6)';
      ctx.fillRect(jx + 1, jy + 3, 1, 4);
      ctx.fillRect(jx + 4, jy + 3, 1, 3);

      // Submarine bronze porthole frame with rivets
      ctx.fillStyle = '#2e3542';
      ctx.fillRect(0, 0, W, 5);
      ctx.fillRect(0, 0, 5, H);
      ctx.fillRect(W - 5, 0, 5, H);
      ctx.fillStyle = '#5c6678';
      for (let rx = 12; rx < W - 8; rx += 22) {
        ctx.fillRect(rx, 2, 2, 2);
      }
    }

    // --- SCENE 12: Sunlit Sky Castle Above a Sea of Clouds ---
    drawSkyCastleScene(ctx, W, H, s) {
      const bands = ['#2a6eb5', '#4b92d4', '#7ebce8', '#bce3f7', '#e6f5ff'];
      const bandH = Math.ceil((H - 22) / bands.length);
      bands.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(0, i * bandH, W, bandH);
      });

      // Tiny floating sky island in the distance!
      const islY = 34 + Math.round(Math.sin(this.time * 1.4) * 1.5);
      ctx.fillStyle = '#5fa866';
      ctx.fillRect(108, islY, 24, 3);
      ctx.fillStyle = '#7a6354';
      ctx.fillRect(111, islY + 3, 18, 4);
      ctx.fillRect(115, islY + 7, 10, 3);
      ctx.fillRect(118, islY + 10, 4, 2);
      // Tiny white castle spire on island
      ctx.fillStyle = '#fff9f0';
      ctx.fillRect(117, islY - 6, 6, 6);
      ctx.fillStyle = '#4b86b4';
      ctx.fillRect(118, islY - 9, 4, 3);
      // Shimmering waterfall off island edge
      ctx.fillStyle = 'rgba(220, 248, 255, 0.78)';
      ctx.fillRect(126, islY + 3, 2, 18);

      // Tiny drifting pixel airship
      const shipX = Math.floor(((this.time * 4 + 12) % (W + 36)) - 18);
      const shipY = 20 + Math.round(Math.sin(this.time * 2) * 1.2);
      ctx.fillStyle = '#f2e8d5';
      ctx.fillRect(shipX, shipY, 12, 5);
      ctx.fillRect(shipX + 2, shipY - 1, 8, 7);
      ctx.fillStyle = '#d96b4e';
      ctx.fillRect(shipX, shipY + 2, 12, 1);
      ctx.fillStyle = '#6e4735';
      ctx.fillRect(shipX + 4, shipY + 6, 4, 2);

      // Rolling sunlit sea of fluffy clouds at horizon (soft sky-tinted white so foreground sprites pop)
      const cScroll = Math.floor(this.time * 5) % 36;
      ctx.fillStyle = '#bdddf5';
      ctx.fillRect(0, 78, W, 14);
      ctx.fillStyle = '#d4ebfc';
      for (let cx = -36; cx < W + 36; cx += 36) {
        ctx.fillRect(cx + cScroll, 73, 28, 7);
      }
      ctx.fillStyle = '#ebf6ff';
      for (let cx = -36; cx < W + 36; cx += 36) {
        ctx.fillRect(cx + 1 + cScroll, 71, 25, 5);
        ctx.fillRect(cx + 6 + cScroll, 67, 13, 4);
      }

      // Cream & brass airship cabin window frame
      ctx.fillStyle = 'rgba(143, 107, 71, 0.48)';
      ctx.fillRect(0, 0, W, 3);
      ctx.fillRect(0, 0, 3, H);
      ctx.fillRect(W - 3, 0, 3, H);
    }

    // --- SCENE 1: Classic Greenhouse (auto real-time day/sunset/night + weather) ---
    drawGreenhouseScene(ctx, W, H, s) {
      const phase = this._getDayPhase();
      const isNight = s.crickets > 0.05 || (phase === 'night' && s.rain <= 0.05);
      const isRainy = s.rain > 0.05;
      const isSunset = !isNight && !isRainy && (phase === 'sunset' || s.fireplace > 0.15);

      let skyBands;
      if (isNight) {
        skyBands = ['#141b2d', '#1c2742', '#263557', '#324469'];
      } else if (isRainy) {
        skyBands = ['#2b3945', '#394b59', '#495f6e', '#5a7382'];
      } else if (isSunset) {
        skyBands = ['#362742', '#693d54', '#a85a58', '#e09567'];
      } else if (phase === 'morning') {
        skyBands = ['#437694', '#6ba0b8', '#9ec9cc', '#d4e8cf'];
      } else {
        skyBands = ['#34697d', '#4d8ca0', '#7bb5ba', '#b3d9c6'];
      }

      const bandH = Math.ceil((H - 22) / skyBands.length);
      skyBands.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(0, i * bandH, W, bandH);
      });

      if (isNight) {
        this._drawStarsAndMoon(ctx, skyBands[0]);
      } else {
        if (!isRainy) {
          ctx.fillStyle = isSunset ? 'rgba(255, 174, 102, 0.25)' : 'rgba(255, 245, 196, 0.22)';
          ctx.fillRect(118, 8, 22, 22);
          ctx.fillStyle = isSunset ? '#ffb266' : '#fff2a6';
          ctx.fillRect(123, 13, 12, 12);
          ctx.fillRect(125, 11, 8, 16);
          ctx.fillRect(121, 15, 16, 8);
        }
        this._drawClouds(ctx, W, isRainy ? '#6f8594' : 'rgba(255, 252, 240, 0.72)', s.wind || 0);
      }

      // Rolling greenhouse hills
      ctx.fillStyle = isNight ? '#19292b' : isRainy ? '#314746' : isSunset ? '#404547' : '#3d6e57';
      ctx.fillRect(0, 74, W, 18);
      for (let x = 0; x < W; x += 16) {
        const bump = x % 32 === 0 ? 5 : 3;
        ctx.fillRect(x, 74 - bump, 14, bump);
      }

      // Greenhouse glass window muntins
      ctx.fillStyle = 'rgba(24, 31, 27, 0.35)';
      ctx.fillRect(0, 0, W, 3);
      ctx.fillRect(0, 0, 3, H);
      ctx.fillRect(W - 3, 0, 3, H);
      ctx.fillRect(36, 0, 2, H - 22);
      ctx.fillRect(122, 0, 2, H - 22);
      ctx.fillRect(0, 44, W, 2);
    }

    // --- SCENE 2: Cozy Rainy City Night ---
    drawCityNightScene(ctx, W, H, s) {
      const bands = ['#0f1324', '#171d36', '#222747', '#313259'];
      const bandH = Math.ceil((H - 22) / bands.length);
      bands.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(0, i * bandH, W, bandH);
      });

      // Subtle pink-cyan city horizon glow
      ctx.fillStyle = 'rgba(130, 92, 168, 0.25)';
      ctx.fillRect(0, 56, W, 34);

      this._drawStarsAndMoon(ctx, bands[0], 20, 11);

      // Skyline buildings + twinkling lit pixel windows
      this.buildings.forEach((b, bi) => {
        const topY = H - 22 - b.h;
        ctx.fillStyle = b.col;
        ctx.fillRect(b.x, topY, b.w, b.h);
        // Rooftop antenna
        if (bi % 2 === 0) {
          ctx.fillRect(b.x + Math.floor(b.w / 2), topY - 6, 1, 6);
          const blink = Math.sin(this.time * 3 + bi) > 0.3;
          ctx.fillStyle = blink ? '#ff5964' : '#5e2329';
          ctx.fillRect(b.x + Math.floor(b.w / 2), topY - 7, 1, 1);
        }
        // Apartment windows
        for (let wy = topY + 4; wy < H - 26; wy += 6) {
          for (let wx = b.x + 3; wx < b.x + b.w - 3; wx += 5) {
            const hash = (wx * 13 + wy * 7 + bi * 19) % 11;
            if (hash < 4) continue;
            const flicker = Math.sin(this.time * 0.4 + hash) > -0.7;
            if (!flicker) continue;
            ctx.fillStyle = hash === 9 ? '#7ce8ff' : hash === 8 ? '#ffb3c6' : '#ffd97d';
            ctx.fillRect(wx, wy, 2, 3);
          }
        }
      });

      // Apartment dark metal window frame
      ctx.fillStyle = 'rgba(12, 14, 24, 0.55)';
      ctx.fillRect(0, 0, W, 3);
      ctx.fillRect(0, 0, 3, H);
      ctx.fillRect(W - 3, 0, 3, H);
      ctx.fillRect(79, 0, 2, H - 22);
    }

    // --- SCENE 3: Seaside Cottage ---
    drawSeasideScene(ctx, W, H, s) {
      const bands = ['#3b8ec2', '#5cb0d9', '#8ed4e8', '#c9edf2'];
      const bandH = Math.ceil(58 / bands.length);
      bands.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(0, i * bandH, W, bandH);
      });

      // Bright seaside sun
      ctx.fillStyle = 'rgba(255, 248, 200, 0.28)';
      ctx.fillRect(116, 7, 22, 22);
      ctx.fillStyle = '#fff5b8';
      ctx.fillRect(121, 12, 12, 12);

      this._drawClouds(ctx, W, 'rgba(255, 255, 255, 0.82)', s.wind || 0.2);

      // Animated pixel ocean
      ctx.fillStyle = '#246b9c';
      ctx.fillRect(0, 58, W, 34);
      ctx.fillStyle = '#2e82b8';
      ctx.fillRect(0, 68, W, 24);
      ctx.fillStyle = '#47a3cf';
      ctx.fillRect(0, 80, W, 12);

      // Shimmering moving wave crests
      for (let row = 0; row < 4; row++) {
        const wy = 62 + row * 7;
        const shift = Math.floor(this.time * (5 + row * 2)) % 24;
        ctx.fillStyle = row === 3 ? 'rgba(235, 252, 255, 0.7)' : 'rgba(186, 238, 255, 0.52)';
        for (let wx = -24; wx < W + 24; wx += 24) {
          ctx.fillRect(wx + shift, wy, 9, 1);
        }
      }

      // Tiny drifting pixel sailboat on horizon
      const boatX = Math.floor(((this.time * 2.4 + 28) % (W + 30)) - 15);
      const boatBob = Math.round(Math.sin(this.time * 3) * 0.7);
      ctx.fillStyle = '#8c4c32';
      ctx.fillRect(boatX, 58 + boatBob, 10, 2);
      ctx.fillStyle = '#fff9f0';
      ctx.fillRect(boatX + 4, 51 + boatBob, 1, 7);
      ctx.fillRect(boatX + 5, 52 + boatBob, 2, 5);
      ctx.fillRect(boatX + 7, 54 + boatBob, 1, 3);

      // Gliding pixel seagulls
      const gx = Math.floor(((this.time * 6 + 60) % (W + 30)) - 15);
      const wingUp = Math.floor(this.time * 4) % 2 === 0;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(gx, 24, 2, 1);
      ctx.fillRect(gx - 2, wingUp ? 23 : 25, 2, 1);
      ctx.fillRect(gx + 2, wingUp ? 23 : 25, 2, 1);

      // Light coastal cottage window frame
      ctx.fillStyle = 'rgba(232, 224, 208, 0.42)';
      ctx.fillRect(0, 0, W, 3);
      ctx.fillRect(0, 0, 3, H);
      ctx.fillRect(W - 3, 0, 3, H);
    }

    // --- SCENE 4: Snowy Cabin ---
    drawSnowyCabinScene(ctx, W, H, s) {
      const bands = ['#1b253b', '#273552', '#384a6b', '#4e6485'];
      const bandH = Math.ceil((H - 22) / bands.length);
      bands.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(0, i * bandH, W, bandH);
      });

      this._drawStarsAndMoon(ctx, bands[0], 124, 12);

      // Distant snow-capped mountain peaks
      ctx.fillStyle = '#314259';
      for (let i = 0; i < 18; i++) {
        ctx.fillRect(14 + i, 78 - i, 36 - i * 2, 1);
        ctx.fillRect(88 + i, 78 - i, 44 - i * 2, 1);
      }
      ctx.fillStyle = '#dce8f5';
      for (let i = 12; i < 18; i++) {
        ctx.fillRect(14 + i, 78 - i, 36 - i * 2, 1);
        ctx.fillRect(88 + i, 78 - i, 44 - i * 2, 1);
      }

      // Snowy ground & dark pine silhouettes
      ctx.fillStyle = '#c5d7e8';
      ctx.fillRect(0, 78, W, 14);
      const pines = [12, 30, 128, 144];
      pines.forEach((px) => {
        ctx.fillStyle = '#1d3330';
        ctx.fillRect(px + 3, 66, 2, 14);
        ctx.fillRect(px + 1, 70, 6, 4);
        ctx.fillRect(px, 74, 8, 4);
        ctx.fillStyle = '#e8f4ff';
        ctx.fillRect(px + 2, 69, 4, 1);
        ctx.fillRect(px + 1, 73, 6, 1);
      });

      // Warm cabin timber window frame
      ctx.fillStyle = 'rgba(74, 46, 28, 0.55)';
      ctx.fillRect(0, 0, W, 4);
      ctx.fillRect(0, 0, 4, H);
      ctx.fillRect(W - 4, 0, 4, H);
      ctx.fillRect(42, 0, 2, H - 22);
      ctx.fillRect(116, 0, 2, H - 22);
    }

    // --- SCENE 5: Starry Terrace with Aurora & Shooting Stars ---
    drawStarryTerraceScene(ctx, W, H, s) {
      const bands = ['#0c1026', '#14193b', '#1e2352', '#2c2b66'];
      const bandH = Math.ceil((H - 22) / bands.length);
      bands.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(0, i * bandH, W, bandH);
      });

      // Waving pixel aurora ribbon!
      for (let x = 0; x < W; x += 2) {
        const wave = Math.sin(x * 0.055 + this.time * 0.9) * 8 + Math.cos(x * 0.03 - this.time * 0.5) * 4;
        const ay = Math.floor(28 + wave);
        ctx.fillStyle = 'rgba(102, 237, 198, 0.18)';
        ctx.fillRect(x, ay, 2, 10);
        ctx.fillStyle = 'rgba(166, 128, 255, 0.14)';
        ctx.fillRect(x, ay - 5, 2, 7);
      }

      this._drawStarsAndMoon(ctx, bands[0], 128, 10);

      // Shooting stars
      for (const st of this.shootingStars) {
        ctx.fillStyle = `rgba(255, 252, 224, ${Math.max(0, st.life).toFixed(2)})`;
        ctx.fillRect(Math.floor(st.x), Math.floor(st.y), 2, 2);
        ctx.fillStyle = `rgba(180, 232, 255, ${(Math.max(0, st.life) * 0.6).toFixed(2)})`;
        ctx.fillRect(Math.floor(st.x - st.vx * 2), Math.floor(st.y - st.vy * 2), 2, 1);
        ctx.fillRect(Math.floor(st.x - st.vx * 4), Math.floor(st.y - st.vy * 4), 1, 1);
      }

      // Distant mountain ridge
      ctx.fillStyle = '#151833';
      ctx.fillRect(0, 76, W, 16);
      for (let x = 0; x < W; x += 20) {
        ctx.fillRect(x, 72, 14, 4);
      }
    }

    _drawStarsAndMoon(ctx, bgCol, mx = 126, my = 12) {
      this.stars.forEach((st) => {
        const twinkle = Math.sin(this.time * 2.5 + st.phase);
        if (twinkle > -0.25) {
          ctx.fillStyle =
            st.bright && twinkle > 0.4 ? '#fff8d6' : 'rgba(220, 234, 255, 0.62)';
          ctx.fillRect(st.x, st.y, 1, 1);
        }
      });
      ctx.fillStyle = '#fff3b0';
      ctx.fillRect(mx, my, 8, 8);
      ctx.fillRect(mx - 1, my + 1, 10, 6);
      ctx.fillStyle = bgCol;
      ctx.fillRect(mx + 3, my, 6, 6);
      ctx.fillRect(mx + 4, my - 1, 5, 6);
    }

    _drawClouds(ctx, W, color, wind) {
      const cloudSpeed = 2.5 + wind * 8;
      const c1x = Math.floor(((this.time * cloudSpeed) % (W + 40)) - 30);
      const c2x = Math.floor(((this.time * cloudSpeed * 0.7 + 90) % (W + 40)) - 30);
      ctx.fillStyle = color;
      ctx.fillRect(c1x, 18, 18, 4);
      ctx.fillRect(c1x + 4, 15, 10, 3);
      ctx.fillRect(c2x, 29, 14, 3);
      ctx.fillRect(c2x + 3, 27, 7, 2);
    }

    drawSillFloor(ctx, W, H, scene) {
      if (scene === 'deep_sea') {
        // Submarine metallic slate deck sill
        ctx.fillStyle = '#1e2430';
        ctx.fillRect(0, H - 24, W, 2);
        ctx.fillStyle = '#3d4759';
        ctx.fillRect(0, H - 22, W, 4);
        ctx.fillStyle = '#2d3545';
        ctx.fillRect(0, H - 18, W, 18);
        ctx.fillStyle = '#525e73';
        ctx.fillRect(16, H - 12, 20, 1);
        ctx.fillRect(112, H - 9, 24, 1);
      } else if (scene === 'starry_terrace') {
        // Cool stone terrace ledge
        ctx.fillStyle = '#2b2d42';
        ctx.fillRect(0, H - 24, W, 2);
        ctx.fillStyle = '#4a4e69';
        ctx.fillRect(0, H - 22, W, 4);
        ctx.fillStyle = '#383b54';
        ctx.fillRect(0, H - 18, W, 18);
        ctx.fillStyle = '#2d3047';
        ctx.fillRect(28, H - 13, 20, 1);
        ctx.fillRect(102, H - 9, 26, 1);
      } else if (scene === 'seaside') {
        // Warm sunlit driftwood sill
        ctx.fillStyle = '#6e5239';
        ctx.fillRect(0, H - 24, W, 2);
        ctx.fillStyle = '#b8946e';
        ctx.fillRect(0, H - 22, W, 4);
        ctx.fillStyle = '#997754';
        ctx.fillRect(0, H - 18, W, 18);
        ctx.fillStyle = '#826344';
        ctx.fillRect(20, H - 12, 24, 1);
        ctx.fillRect(98, H - 8, 26, 1);
      } else {
        // Classic cozy dark wood windowsill
        ctx.fillStyle = '#3d291f';
        ctx.fillRect(0, H - 24, W, 2);
        ctx.fillStyle = '#6b4735';
        ctx.fillRect(0, H - 22, W, 4);
        ctx.fillStyle = '#543627';
        ctx.fillRect(0, H - 18, W, 18);
        ctx.fillStyle = '#472d20';
        ctx.fillRect(22, H - 14, 18, 1);
        ctx.fillRect(108, H - 10, 24, 1);
        ctx.fillRect(60, H - 6, 30, 1);
      }
    }

    drawSillProps(ctx, sillY, scene, showSteam, hasCompanion) {
      if (scene === 'bamboo_tea') {
        // Warm clay teapot + matcha cup on left sill
        ctx.fillStyle = '#5c3b28';
        ctx.fillRect(16, sillY - 7, 10, 7);
        ctx.fillStyle = '#8c5a3c';
        ctx.fillRect(17, sillY - 6, 8, 5);
        ctx.fillStyle = '#5c3b28';
        ctx.fillRect(19, sillY - 9, 4, 2);
        ctx.fillRect(26, sillY - 5, 3, 2);
        ctx.fillStyle = '#7bb369';
        ctx.fillRect(32, sillY - 4, 5, 4);
        ctx.fillStyle = '#d9e8cf';
        ctx.fillRect(33, sillY - 3, 3, 2);
      } else if (scene === 'night_train') {
        // Vintage brass pocket watch & train ticket on left sill
        ctx.fillStyle = '#e8dfc5';
        ctx.fillRect(14, sillY - 3, 12, 3);
        ctx.fillStyle = '#c95f49';
        ctx.fillRect(16, sillY - 2, 4, 1);
        ctx.fillStyle = '#c7922e';
        ctx.fillRect(29, sillY - 7, 7, 7);
        ctx.fillStyle = '#fff8e3';
        ctx.fillRect(30, sillY - 6, 5, 5);
        ctx.fillStyle = '#3b2b20';
        ctx.fillRect(32, sillY - 5, 1, 2);
        ctx.fillRect(32, sillY - 4, 2, 1);
      } else if (scene === 'deep_sea') {
        // Glowing tiny coral & pearl shell on left submarine deck
        ctx.fillStyle = '#ff7b9c';
        ctx.fillRect(18, sillY - 8, 2, 8);
        ctx.fillRect(15, sillY - 6, 3, 2);
        ctx.fillRect(20, sillY - 7, 3, 2);
        ctx.fillStyle = '#ffe5d9';
        ctx.fillRect(26, sillY - 4, 6, 4);
        ctx.fillStyle = '#80edff';
        ctx.fillRect(28, sillY - 3, 2, 2);
      } else if (scene === 'sky_castle') {
        // Brass airship compass on left sill
        ctx.fillStyle = '#b5832a';
        ctx.fillRect(18, sillY - 7, 9, 7);
        ctx.fillStyle = '#f7f1de';
        ctx.fillRect(20, sillY - 5, 5, 3);
        ctx.fillStyle = '#d9483b';
        ctx.fillRect(22, sillY - 5, 2, 2);
      } else if (scene === 'sakura_shrine') {
        // Traditional pixel stone lantern (Toro) on left sill
        const lx = 16;
        const ly = sillY - 14;
        ctx.fillStyle = 'rgba(255, 218, 138, 0.22)';
        ctx.fillRect(lx - 2, ly + 2, 13, 10);
        ctx.fillStyle = '#7d7a85';
        ctx.fillRect(lx, ly + 2, 9, 2);
        ctx.fillRect(lx + 2, ly, 5, 2);
        ctx.fillRect(lx + 1, ly + 9, 7, 2);
        ctx.fillRect(lx + 2, ly + 11, 5, 3);
        ctx.fillStyle = '#ffe599';
        ctx.fillRect(lx + 2, ly + 4, 5, 5);
        ctx.fillStyle = '#5a5761';
        ctx.fillRect(lx + 4, ly + 4, 1, 5);
      } else if (scene === 'anime_classroom') {
        // Classic anime classroom notebooks & chalk eraser on left desk sill
        ctx.fillStyle = '#577399';
        ctx.fillRect(12, sillY - 4, 16, 4);
        ctx.fillStyle = '#f7f3e8';
        ctx.fillRect(13, sillY - 3, 14, 2);
        ctx.fillStyle = '#f28482';
        ctx.fillRect(14, sillY - 7, 13, 3);
        ctx.fillStyle = '#e0a96d';
        ctx.fillRect(30, sillY - 4, 7, 4);
        ctx.fillStyle = '#3d3430';
        ctx.fillRect(30, sillY - 2, 7, 2);
      } else if (scene === 'snowy_cabin') {
        // Flickering warm candle on left
        const cx = 22;
        const cy = sillY - 10;
        const flick = Math.sin(this.time * 14) > 0;
        ctx.fillStyle = 'rgba(255, 208, 102, 0.22)';
        ctx.fillRect(cx - 4, cy - 6, 13, 13);
        ctx.fillStyle = '#f5eedc';
        ctx.fillRect(cx, cy + 2, 5, 8);
        ctx.fillStyle = '#ff9f43';
        ctx.fillRect(cx + 1, cy - 2, 3, 4);
        ctx.fillStyle = flick ? '#fff9cc' : '#ffe066';
        ctx.fillRect(cx + 2, cy - 3, 1, 3);
      } else if (scene === 'city_night') {
        // Tiny stacked books + warm reading lamp on left
        ctx.fillStyle = '#8c3b4a';
        ctx.fillRect(14, sillY - 4, 14, 4);
        ctx.fillStyle = '#466c8a';
        ctx.fillRect(16, sillY - 7, 11, 3);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(19, sillY - 12, 5, 3);
        ctx.fillStyle = 'rgba(255, 214, 102, 0.2)';
        ctx.fillRect(15, sillY - 14, 13, 10);
      } else if (scene === 'starry_terrace') {
        // Glowing brass lantern on left
        const lx = 18;
        const ly = sillY - 12;
        ctx.fillStyle = 'rgba(130, 235, 255, 0.2)';
        ctx.fillRect(lx - 3, ly - 2, 13, 13);
        ctx.fillStyle = '#8c6d3b';
        ctx.fillRect(lx, ly, 7, 2);
        ctx.fillRect(lx, ly + 10, 7, 2);
        ctx.fillRect(lx, ly, 1, 11);
        ctx.fillRect(lx + 6, ly, 1, 11);
        ctx.fillStyle = '#a8f0ff';
        ctx.fillRect(lx + 1, ly + 2, 5, 8);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(lx + 3, ly + 4, 2, 4);
      } else {
        // Cute pixel watering can on left
        const wx = 18;
        const wy = sillY - 9;
        ctx.fillStyle = '#3b6a7a';
        ctx.fillRect(wx, wy + 2, 9, 7);
        ctx.fillStyle = '#64a6bd';
        ctx.fillRect(wx + 1, wy + 3, 7, 5);
        ctx.fillStyle = '#99d5e8';
        ctx.fillRect(wx + 2, wy + 4, 2, 3);
        ctx.fillStyle = '#3b6a7a';
        ctx.fillRect(wx - 2, wy + 3, 2, 4);
        ctx.fillRect(wx + 9, wy + 4, 3, 2);
        ctx.fillRect(wx + 11, wy + 2, 2, 2);
      }

      // Cozy ceramic mug (shown when companion is hidden)
      if (!hasCompanion) {
        const mx = 128;
        const my = sillY - 8;
        ctx.fillStyle = '#4a3028';
        ctx.fillRect(mx, my + 1, 8, 7);
        ctx.fillStyle = '#e8dfd1';
        ctx.fillRect(mx + 1, my + 2, 6, 5);
        ctx.fillStyle = '#c9bda9';
        ctx.fillRect(mx + 5, my + 2, 2, 5);
        ctx.fillStyle = '#e8dfd1';
        ctx.fillRect(mx + 8, my + 3, 2, 3);

        if (showSteam) {
          const offset = Math.floor(this.time * 3) % 4;
          ctx.fillStyle = 'rgba(255, 250, 240, 0.55)';
          ctx.fillRect(mx + 2, my - 2 - offset, 1, 2);
          ctx.fillRect(mx + 5, my - 4 - ((offset + 2) % 4), 1, 2);
        }
      }
    }

    // Compact deterministic pixel portrait for the ultra-mini Pill HUD (28x28 logical pixels)
    // pose: 'idle' | 'alt' | 'blink' | 'happy' (never freezes on random mid-blink frames!)
    drawPillAvatar(pose = 'idle') {
      const cv = this.pillCanvas;
      const ctx = this.pillCtx;
      if (!cv || !ctx) return;
      const W = 28;
      const H = 28;
      if (cv.width !== W || cv.height !== H) {
        cv.width = W;
        cv.height = H;
      }
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, W, H);

      const compId = this.state.companion || (this.state.showCat ? 'orange_cat' : 'none');
      if (compId !== 'none') {
        const yBase = compId === 'orange_cat' || compId === 'kitsune' ? 24 : 27;
        this.drawCompanion(ctx, compId, 3, yBase, pose || 'idle');
      } else {
        // When companion is hidden, show the live growing sprout/plant!
        let sprite = global.PixelPlants.GROWTH_STAGES[1];
        if (this.state.withered) sprite = global.PixelPlants.WITHERED_PLANT;
        else if (this.state.bloomedPlant) sprite = this.state.bloomedPlant;
        else if (this.state.progress >= 0.8) sprite = global.PixelPlants.GROWTH_STAGES[3];
        else if (this.state.progress >= 0.5) sprite = global.PixelPlants.GROWTH_STAGES[2];
        else if (this.state.progress >= 0.2) sprite = global.PixelPlants.GROWTH_STAGES[1];
        else sprite = global.PixelPlants.GROWTH_STAGES[0];
        const rarityInfo = global.PixelPlants.RARITIES[sprite.rarity];
        const potStyle =
          this.state.potStyle && this.state.potStyle !== 'auto'
            ? this.state.potStyle
            : (rarityInfo && rarityInfo.potStyle) || 'terracotta';
        drawPixelPot(ctx, 14, 17, 1, potStyle);
        drawPixelSprite(ctx, sprite, 6, 2, 1);
      }
    }

    drawCompanion(ctx, compId, x, sillY, poseOverride = null) {
      if (compId === 'witch_girl') {
        this.drawWitchGirl(ctx, x + 2, sillY, poseOverride);
      } else if (compId === 'neko_maid') {
        this.drawNekoMaid(ctx, x + 2, sillY, poseOverride);
      } else if (compId === 'kitsune') {
        this.drawKitsune(ctx, x, sillY, poseOverride);
      } else {
        this.drawPixelCat(ctx, x + 2, sillY, poseOverride);
      }
    }

    // Companion 2: Hand-crafted 20x24 Pixel Art Star Witch
    drawWitchGirl(ctx, x, sillY, poseOverride = null) {
      const happy = poseOverride ? poseOverride === 'happy' : this.time < this.catHappyUntil;
      const bounce = poseOverride ? 0 : this._getCompanionBounce();
      const hover = poseOverride
        ? poseOverride === 'alt'
          ? -1
          : 0
        : bounce !== 0
        ? bounce
        : Math.round(Math.sin(this.time * 2.6) * 1);
      const blink = poseOverride ? poseOverride === 'blink' : !happy && Math.sin(this.time * 0.85) > 0.96;
      const ox = x - 1;
      const oy = sillY - 24 + hover;

      // Ground shadow
      ctx.fillStyle = 'rgba(20, 14, 34, 0.34)';
      ctx.fillRect(ox + 3, sillY - 1, 14, 2);

      const palette = {
        o: '#1c1630', // deep indigo outline
        w: '#2e2559', // witch hat / cloak dark
        W: '#4b3d8a', // witch hat / cloak mid
        b: '#6e5ec4', // cloak highlight
        y: '#ffd166', // gold star / buckle
        Y: '#fff4b8', // bright gold gleam
        d: '#7650ad', // lavender hair shadow
        p: '#b18cf0', // lavender hair base
        h: '#dec7ff', // hair highlight
        s: '#ffe8dc', // skin
        S: '#f0c8b6', // skin shadow
        c: '#ff96b4', // cheek blush
        k: '#ffffff', // white collar
      };

      const rows = [
        '..........ooo.......',
        '........ooWWwo......',
        '.......oWWbWWwo.....',
        '......oWWbWWWwo.....',
        '.....oWWWWWwwwwo....',
        '....oWWyyyyyyWWwo...',
        '..ooWWwwyYYywwWWoo..',
        '.oWWWWwwwwwwwwWWWWo.',
        '..ooooodppppddoooo..',
        '..oodpphhppphppdoo..',
        '..odppdssssssdppdo..',
        '..odppdssssssdppdo..',
        '..odppdcsssscdppdo..',
        '...odppdSssSdppdo...',
        '...oodookyykooddo...',
        '....oowWbyybWwoo....',
        '...oowWWbbbbWWwoo...',
        '...ooWWbbbbbbWWoo...',
        '....oWWbWbbWbWWo....',
        '...oWWbbWWWWbbWWo...',
        '...oWbbWwwwwWbbWo...',
        '...ooWWwwwwwwWWoo...',
        '.....ooo....ooo.....',
        '....................',
      ];

      for (let ry = 0; ry < rows.length; ry++) {
        const row = rows[ry];
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx];
          if (ch === '.' || !palette[ch]) continue;
          ctx.fillStyle = palette[ch];
          ctx.fillRect(ox + rx, oy + ry, 1, 1);
        }
      }

      // Animated sparkling eyes (rows 10..11)
      if (happy) {
        ctx.fillStyle = '#2d1c4d';
        ctx.fillRect(ox + 7, oy + 11, 2, 1);
        ctx.fillRect(ox + 11, oy + 11, 2, 1);
        ctx.fillStyle = '#e07a9f';
        ctx.fillRect(ox + 9, oy + 12, 2, 1);
      } else if (blink) {
        ctx.fillStyle = '#2d1c4d';
        ctx.fillRect(ox + 7, oy + 11, 2, 1);
        ctx.fillRect(ox + 11, oy + 11, 2, 1);
      } else {
        ctx.fillStyle = '#2a1847';
        ctx.fillRect(ox + 7, oy + 10, 2, 2);
        ctx.fillRect(ox + 11, oy + 10, 2, 2);
        ctx.fillStyle = '#a882ff';
        ctx.fillRect(ox + 7, oy + 11, 2, 1);
        ctx.fillRect(ox + 11, oy + 11, 2, 1);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ox + 7, oy + 10, 1, 1);
        ctx.fillRect(ox + 11, oy + 10, 1, 1);
      }

      // Glowing golden star wand floating by left hand (with warm amber outline for crisp light-theme visibility!)
      ctx.fillStyle = '#3b2416';
      ctx.fillRect(ox + 1, oy + 12, 1, 8);
      ctx.fillStyle = '#6b442a';
      ctx.fillRect(ox + 1, oy + 13, 1, 6);

      const starGlow = poseOverride
        ? poseOverride === 'alt' || poseOverride === 'happy'
        : Math.sin(this.time * 7.5) > 0;
      ctx.fillStyle = starGlow ? 'rgba(245, 184, 46, 0.30)' : 'rgba(230, 160, 32, 0.20)';
      ctx.fillRect(ox - 1, oy + 7, 5, 5);
      // Warm bronze-amber outline keeps the star sharp on both white & dark themes
      ctx.fillStyle = '#a35d14';
      ctx.fillRect(ox, oy + 7, 3, 5);
      ctx.fillRect(ox - 1, oy + 8, 5, 3);
      // Rich saturated gold 4-point star
      ctx.fillStyle = starGlow ? '#ffcf40' : '#f0a81e';
      ctx.fillRect(ox, oy + 8, 3, 3);
      ctx.fillRect(ox + 1, oy + 7, 1, 5);
      ctx.fillRect(ox - 1, oy + 9, 5, 1);
      // Sparkling core highlight
      ctx.fillStyle = starGlow ? '#fff7c2' : '#ffe380';
      ctx.fillRect(ox + 1, oy + 9, 1, 1);
    }

    // Companion 3: Hand-crafted 20x24 Pixel Art Neko Maid (fluffy ears, ruffled lace headdress,
    // shaded pink twin-tails, sparkling eyes, puffed maid sleeves, flared skirt & swaying cat tail!)
    drawNekoMaid(ctx, x, sillY, poseOverride = null) {
      const happy = poseOverride ? poseOverride === 'happy' : this.time < this.catHappyUntil;
      const bounce = poseOverride ? 0 : this._getCompanionBounce();
      const blink = poseOverride ? poseOverride === 'blink' : !happy && Math.sin(this.time * 0.92) > 0.96;
      const ox = x - 1;
      const oy = sillY - 24 + bounce;

      // Ground shadow
      ctx.fillStyle = 'rgba(18, 12, 18, 0.36)';
      ctx.fillRect(ox + 3, sillY - 1, 14, 2);

      // Gently swaying pink cat tail tucked behind right side
      const wag = poseOverride
        ? poseOverride === 'alt'
          ? 1
          : poseOverride === 'happy'
          ? -1
          : 0
        : Math.round(Math.sin(this.time * (happy ? 10 : 2.8)) * 1.3);
      ctx.fillStyle = '#9e4766';
      ctx.fillRect(ox + 16, oy + 16, 3, 2);
      ctx.fillRect(ox + 18, oy + 12 + wag, 2, 5);
      ctx.fillStyle = '#ff9eb8';
      ctx.fillRect(ox + 17, oy + 16, 2, 1);
      ctx.fillRect(ox + 18, oy + 13 + wag, 1, 3);
      ctx.fillStyle = '#ffe3ec';
      ctx.fillRect(ox + 18, oy + 12 + wag, 1, 1);

      // 20x24 shaded pixel sprite matrix
      const palette = {
        o: '#36222c', // dark plum outline
        d: '#c45b7f', // deep pink hair shadow
        p: '#ff96b4', // pink hair base
        h: '#ffc7d9', // pink hair highlight
        i: '#ffe3ec', // inner ear soft pink
        w: '#ffffff', // crisp white lace / apron / collar
        L: '#dfe4ed', // soft lace shadow
        s: '#ffe8dc', // skin base
        S: '#f2c6b4', // skin shadow
        c: '#ff9eb8', // rosy blush cheek
        k: '#221d26', // maid dress black
        K: '#3a3242', // maid dress fold highlight
        r: '#e63956', // crimson bow
        R: '#ff758f', // bow highlight
      };

      const rows = [
        '....oo........oo....',
        '...oppi.oooo.ippo...',
        '...opioowLLwooipo...',
        '..oodpwLwwwwLwpdoo..',
        '..odppwwwwwwwwppdo..',
        '.oodpphhhphhhppddoo.',
        '.odppphhppppphppddo.',
        '.odppodpppppddppddo.',
        '.odpodpsssssspddpdo.',
        '.odpodpsssssspddpdo.',
        '.odppdpcssssscpdppo.',
        '..odpodSssssSddpdo..',
        '..oodookwwwwkooodo..',
        '...ooowwkrRkwwwoo...',
        '...oowwkwwwkwwoo....',
        '...oowkkwwwkkwoo....',
        '....o.okwwwko.o.....',
        '.....okwwwwwko......',
        '....okKwwwwwKko.....',
        '....okwwLwwLwko.....',
        '...okKwwwwwwwKko....',
        '...ooLwLwLwLwLoo....',
        '.....oww...wwo......',
        '.....ooo...ooo......',
      ];

      for (let ry = 0; ry < rows.length; ry++) {
        const row = rows[ry];
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx];
          if (ch === '.' || !palette[ch]) continue;
          ctx.fillStyle = palette[ch];
          ctx.fillRect(ox + rx, oy + ry, 1, 1);
        }
      }

      // Dynamic animated eyes (rows 8..10, cleanly separated from white collar at row 12 & red bow at row 13!)
      if (happy) {
        ctx.fillStyle = '#4d233a';
        ctx.fillRect(ox + 7, oy + 9, 2, 1);
        ctx.fillRect(ox + 11, oy + 9, 2, 1);
        ctx.fillStyle = '#ff8da8';
        ctx.fillRect(ox + 6, oy + 10, 1, 1);
        ctx.fillRect(ox + 13, oy + 10, 1, 1);
      } else if (blink) {
        ctx.fillStyle = '#4d233a';
        ctx.fillRect(ox + 7, oy + 10, 2, 1);
        ctx.fillRect(ox + 11, oy + 10, 2, 1);
      } else {
        ctx.fillStyle = '#3d1c2e';
        ctx.fillRect(ox + 7, oy + 8, 2, 2);
        ctx.fillRect(ox + 11, oy + 8, 2, 2);
        ctx.fillStyle = '#d95382';
        ctx.fillRect(ox + 7, oy + 9, 2, 1);
        ctx.fillRect(ox + 11, oy + 9, 2, 1);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ox + 7, oy + 8, 1, 1);
        ctx.fillRect(ox + 11, oy + 8, 1, 1);
      }
    }

    // Companion 4: Hand-crafted 20x18 Pixel Art Shrine White Fox (cute compact proportions matching cat!)
    drawKitsune(ctx, x, sillY, poseOverride = null) {
      const happy = poseOverride ? poseOverride === 'happy' : this.time < this.catHappyUntil;
      const bounce = poseOverride ? 0 : this._getCompanionBounce();
      const blink = poseOverride ? poseOverride === 'blink' : !happy && Math.sin(this.time * 0.88) > 0.96;
      const ox = x - 1;
      const oy = sillY - 18 + bounce;

      ctx.fillStyle = 'rgba(18, 18, 28, 0.35)';
      ctx.fillRect(ox + 1, sillY - 1, 17, 2);

      // Floating cyan fox-fire orbs (with vivid teal halo for light-theme readability)
      const fy1 = poseOverride ? (poseOverride === 'alt' ? -1 : 0) : Math.round(Math.sin(this.time * 3.4) * 1.5);
      const fy2 = poseOverride ? (poseOverride === 'alt' ? 1 : 0) : Math.round(Math.cos(this.time * 3.1) * 1.5);
      ctx.fillStyle = 'rgba(42, 168, 214, 0.42)';
      ctx.fillRect(ox - 2, oy + 1 + fy1, 4, 4);
      ctx.fillRect(ox + 17, oy + fy2, 4, 4);
      ctx.fillStyle = '#3ec5e8';
      ctx.fillRect(ox - 1, oy + 2 + fy1, 2, 2);
      ctx.fillRect(ox + 18, oy + 1 + fy2, 2, 2);
      ctx.fillStyle = '#e0fcff';
      ctx.fillRect(ox - 1, oy + 2 + fy1, 1, 1);
      ctx.fillRect(ox + 18, oy + 1 + fy2, 1, 1);

      // Fluffy wagging white fox tail with crimson tip
      const wag = poseOverride
        ? poseOverride === 'alt'
          ? 1
          : poseOverride === 'happy'
          ? -1
          : 0
        : Math.round(Math.sin(this.time * (happy ? 10 : 2.4)) * 1.3);
      ctx.fillStyle = '#47435c';
      ctx.fillRect(ox + 14, oy + 9 + wag, 5, 6);
      ctx.fillRect(ox + 15, oy + 7 + wag, 4, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ox + 14, oy + 10 + wag, 4, 4);
      ctx.fillRect(ox + 15, oy + 8 + wag, 3, 3);
      ctx.fillStyle = '#e63946';
      ctx.fillRect(ox + 16, oy + 7 + wag, 2, 2);

      const palette = {
        o: '#454059', // soft slate-plum outline
        w: '#ffffff', // snow white fur
        g: '#dbe0ee', // soft fur shadow
        r: '#e63946', // shrine vermilion
        R: '#ff758f', // vermilion highlight
        y: '#ffd166', // golden bell
        p: '#ffb3c6', // inner ear pink
      };

      const rows = [
        '..oo....oo..........',
        '.orro..orro.........',
        '.orpo..opro.........',
        '.owwooowwwo.........',
        'oowwwwwwwwoo........',
        'owwwwwwwwwwo........',
        'owwwwwwwwwwo........',
        '.owwwgwwwwooo.......',
        '..oorrRrrwwgwo......',
        '..oowryrwwwwgwo.....',
        '.owwwwwwgwwwwgwo....',
        '.owwwwwwwwwwwwwo....',
        '.owwwwwwwwwwwgwo....',
        '.owggwwwwwwwggwo....',
        '..owwoowwooggwo.....',
        '..oooo.oooooooo.....',
        '....................',
      ];

      for (let ry = 0; ry < rows.length; ry++) {
        const row = rows[ry];
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx];
          if (ch === '.' || !palette[ch]) continue;
          ctx.fillStyle = palette[ch];
          ctx.fillRect(ox + rx, oy + ry, 1, 1);
        }
      }

      // Clean, cute expressive fox eyes (rows 5..6)
      if (happy) {
        ctx.fillStyle = '#3b1f2b';
        ctx.fillRect(ox + 3, oy + 6, 2, 1);
        ctx.fillRect(ox + 7, oy + 6, 2, 1);
        ctx.fillStyle = '#ff9eb5';
        ctx.fillRect(ox + 2, oy + 7, 1, 1);
        ctx.fillRect(ox + 9, oy + 7, 1, 1);
      } else if (blink) {
        ctx.fillStyle = '#3b1f2b';
        ctx.fillRect(ox + 3, oy + 6, 2, 1);
        ctx.fillRect(ox + 7, oy + 6, 2, 1);
      } else {
        ctx.fillStyle = '#3b1f2b';
        ctx.fillRect(ox + 3, oy + 5, 2, 2);
        ctx.fillRect(ox + 7, oy + 5, 2, 2);
        ctx.fillStyle = '#e63946';
        ctx.fillRect(ox + 3, oy + 6, 2, 1);
        ctx.fillRect(ox + 7, oy + 6, 2, 1);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ox + 3, oy + 5, 1, 1);
        ctx.fillRect(ox + 7, oy + 5, 1, 1);
      }
      // Tiny pink fox nose
      ctx.fillStyle = '#ff8da8';
      ctx.fillRect(ox + 5, oy + 7, 2, 1);
    }

    // Companion 1: Hand-crafted 20x18 Pixel Art Orange Tabby Cat
    drawPixelCat(ctx, x, sillY, poseOverride = null) {
      const happy = poseOverride ? poseOverride === 'happy' : this.time < this.catHappyUntil;
      const bounce = poseOverride ? 0 : this._getCompanionBounce();
      const blink = poseOverride ? poseOverride === 'blink' : !happy && Math.sin(this.time * 0.9) > 0.96;
      const ox = x - 1;
      const oy = sillY - 17 + bounce;

      ctx.fillStyle = 'rgba(18, 12, 8, 0.36)';
      ctx.fillRect(ox + 1, sillY - 1, 18, 2);

      // Fluffy striped wagging cat tail
      const wag = poseOverride
        ? poseOverride === 'alt'
          ? 1
          : poseOverride === 'happy'
          ? -1
          : 0
        : Math.round(Math.sin(this.time * (happy ? 10 : 2.6)) * 1.4);
      ctx.fillStyle = '#572d14';
      ctx.fillRect(ox + 15, oy + 10, 4, 3);
      ctx.fillRect(ox + 17, oy + 6 + wag, 3, 6);
      ctx.fillStyle = '#f09c4d';
      ctx.fillRect(ox + 16, oy + 11, 2, 1);
      ctx.fillRect(ox + 18, oy + 7 + wag, 1, 4);
      ctx.fillStyle = '#c46828';
      ctx.fillRect(ox + 18, oy + 8 + wag, 1, 1);

      const palette = {
        o: '#4d2712', // dark warm brown outline
        d: '#c46828', // tabby stripe orange
        a: '#f09c4d', // warm orange coat
        h: '#ffc478', // coat highlight
        p: '#ffa3b5', // pink inner ear / nose
        w: '#fff5e6', // creamy muzzle & paws
        g: '#e6d3ba', // cream shadow
      };

      const rows = [
        '..oo....oo..........',
        '.oapo..opao.........',
        '.oaaaooaaao.........',
        '.oadadaaadao........',
        'oaaaahhaaaao........',
        'oaaaaaaaaaao........',
        'oaawwpwwaaaoo.......',
        '.oawwwwwaaadaoo.....',
        '..oowwwaaaahhaao....',
        '..oaawwaaadaahao....',
        '.oaawwaaaaaaaadao...',
        '.oaawwaaaaaaaaaao...',
        '.oaawwaaaaaaaaado...',
        '.oagwwggaaaaaaado...',
        '..owwoowwoooaaao....',
        '..oooo.oooooooo.....',
        '....................',
      ];

      for (let ry = 0; ry < rows.length; ry++) {
        const row = rows[ry];
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx];
          if (ch === '.' || !palette[ch]) continue;
          ctx.fillStyle = palette[ch];
          ctx.fillRect(ox + rx, oy + ry, 1, 1);
        }
      }

      // Expressive cat eyes
      ctx.fillStyle = '#29170d';
      if (happy) {
        ctx.fillRect(ox + 3, oy + 5, 2, 1);
        ctx.fillRect(ox + 7, oy + 5, 2, 1);
      } else if (blink) {
        ctx.fillRect(ox + 3, oy + 5, 2, 1);
        ctx.fillRect(ox + 7, oy + 5, 2, 1);
      } else {
        ctx.fillRect(ox + 3, oy + 4, 2, 2);
        ctx.fillRect(ox + 7, oy + 4, 2, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ox + 3, oy + 4, 1, 1);
        ctx.fillRect(ox + 7, oy + 4, 1, 1);
      }
    }
  }

  global.PixelCanvas = {
    SCENES,
    COMPANIONS,
    POT_STYLES,
    renderPlantIcon,
    GardenStageRenderer,
  };
})(window);
