// Main Application Controller for Timebloom (拾光花开)

(function () {
  const STORAGE_KEY = 'timebloom-v1';
  const MIN_FORMAL_FOCUS_SEC = 10 * 60; // 10 minutes required to unlock Almanac & formal harvest
  const I18n = window.I18n;
  const t = (key, vars) => I18n.t(key, vars);

  // --- Host Bridge Wrapper (PyQt5 QWebChannel with localStorage fallback) ---
  let qtBridge = null;
  const trayListeners = [];

  function initHostBridge() {
    return new Promise((resolve) => {
      if (typeof QWebChannel !== 'undefined' && window.qt && window.qt.webChannelTransport) {
        new QWebChannel(window.qt.webChannelTransport, (channel) => {
          qtBridge = channel.objects.qtBridge;
          if (qtBridge && qtBridge.trayAction) {
            qtBridge.trayAction.connect((raw) => {
              try {
                const action = JSON.parse(raw);
                trayListeners.forEach((fn) => fn(action));
              } catch (_) {}
            });
          }
          resolve(true);
        });
      } else {
        resolve(false);
      }
    });
  }

  const hostAPI = {
    loadData() {
      return new Promise((resolve) => {
        if (qtBridge) {
          qtBridge.loadData((raw) => {
            if (!raw) return resolve(null);
            try {
              resolve(JSON.parse(raw));
            } catch (_) {
              resolve(null);
            }
          });
        } else {
          try {
            const raw = localStorage.getItem(STORAGE_KEY);
            resolve(raw ? JSON.parse(raw) : null);
          } catch (_) {
            resolve(null);
          }
        }
      });
    },
    saveData(data) {
      const raw = JSON.stringify(data);
      if (qtBridge) {
        qtBridge.saveData(raw);
      } else {
        try {
          localStorage.setItem(STORAGE_KEY, raw);
        } catch (_) {}
      }
    },
    getWindowState() {
      return new Promise((resolve) => {
        if (qtBridge) {
          qtBridge.getWindowState((raw) => {
            try {
              resolve(JSON.parse(raw));
            } catch (_) {
              resolve({ alwaysOnTop: false, miniMode: false, windowMode: 'normal', maximized: false });
            }
          });
        } else {
          resolve({ alwaysOnTop: false, miniMode: false, windowMode: 'normal', maximized: false });
        }
      });
    },
    minimize() {
      if (qtBridge) qtBridge.minimize();
    },
    toggleMaximize() {
      if (qtBridge) qtBridge.toggleMaximize();
    },
    hideToTray() {
      if (qtBridge) qtBridge.hideToTray();
    },
    setPin(flag) {
      if (qtBridge) qtBridge.setPin(Boolean(flag));
    },
    setMiniMode(flag) {
      if (qtBridge) qtBridge.setMiniMode(Boolean(flag));
    },
    setWindowMode(mode) {
      if (qtBridge && qtBridge.setWindowMode) {
        qtBridge.setWindowMode(mode);
      } else if (qtBridge) {
        qtBridge.setMiniMode(mode === 'mini');
      }
    },
    startDrag() {
      if (qtBridge) qtBridge.startDrag();
    },
    startResize(edge) {
      if (qtBridge) qtBridge.startResize(edge || 'se');
    },
    updateTrayStatus(tooltip) {
      if (qtBridge) qtBridge.updateTrayStatus(tooltip);
    },
    notify(title, body) {
      if (qtBridge) qtBridge.notify(title, body);
    },
    setLanguage(lang) {
      if (qtBridge && qtBridge.setLanguage) qtBridge.setLanguage(lang);
    },
    setBgColor(hexColor) {
      if (qtBridge && qtBridge.setBgColor) qtBridge.setBgColor(hexColor);
    },
    updatePillState(payload) {
      if (qtBridge && qtBridge.updatePillState) {
        qtBridge.updatePillState(JSON.stringify(payload));
      }
    },
    getAutoStart() {
      return new Promise((resolve) => {
        if (qtBridge && qtBridge.getAutoStart) {
          qtBridge.getAutoStart((raw) => {
            try {
              resolve(JSON.parse(raw));
            } catch (_) {
              resolve({ enabled: false, minimized: false });
            }
          });
        } else {
          resolve({ enabled: false, minimized: false });
        }
      });
    },
    setAutoStart(enabled, minimized) {
      return new Promise((resolve) => {
        if (qtBridge && qtBridge.setAutoStart) {
          qtBridge.setAutoStart(Boolean(enabled), Boolean(minimized), (raw) => {
            try {
              resolve(JSON.parse(raw));
            } catch (_) {
              resolve({ ok: false });
            }
          });
        } else {
          resolve({ ok: false });
        }
      });
    },
    createDesktopShortcut() {
      return new Promise((resolve) => {
        if (qtBridge && qtBridge.createDesktopShortcut) {
          qtBridge.createDesktopShortcut((raw) => {
            try {
              resolve(JSON.parse(raw));
            } catch (_) {
              resolve({ ok: false });
            }
          });
        } else {
          resolve({ ok: false });
        }
      });
    },
    openPath(kind) {
      return new Promise((resolve) => {
        if (qtBridge && qtBridge.openPath) {
          qtBridge.openPath(String(kind || 'app'), (raw) => {
            try {
              resolve(JSON.parse(raw));
            } catch (_) {
              resolve({ ok: false });
            }
          });
        } else {
          resolve({ ok: false });
        }
      });
    },
    onTrayAction(fn) {
      trayListeners.push(fn);
    },
  };

  // --- Persistent Data Defaults ---
  function createDefaultData() {
    return {
      lang: 'zh',
      garden: [], // { uid, plantId, tag, durationSec, createdAt, waterCount }
      discovered: {}, // { [plantId]: count }
      dailyMinutes: {}, // { 'YYYY-MM-DD': minutes }
      dailyCount: {}, // { 'YYYY-MM-DD': count }
      totalFocusMinutes: 0,
      selectedTag: '编程',
      soundLevels: {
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
      masterVolume: 0.75,
      customSoundPresets: [],
      customTimerPresets: [],
      scene: 'greenhouse',
      theme: 'forest',
      potStyle: 'auto',
      companion: 'orange_cat',
      showCat: true,
      decorFold: {},
      dailyGoalMin: 60,
      autoBreak: false,
      showQuotes: true,
      pillScale: 1.0,
      exp: 0,
      cycleConfig: {
        focusMin: 25,
        breakMin: 5,
        rounds: 4,
        autoNext: true,
      },
    };
  }

  function todayKey(dateObj = new Date()) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function computeStreak(dailyCount) {
    let streak = 0;
    const now = new Date();
    const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (!(dailyCount[todayKey(cursor)] > 0)) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (dailyCount[todayKey(cursor)] > 0) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // --- App State ---
  let saveData = createDefaultData();
  const soundEngine = new window.PixelAudio.SoundscapeEngine();
  let stageRenderer = null;

  let windowState = {
    alwaysOnTop: false,
    miniMode: false,
    windowMode: 'normal', // 'normal' | 'mini' | 'pill'
    maximized: false,
  };

  // Timer State (wall-clock accurate!)
  const timer = {
    mode: 'focus', // 'focus' | 'break'
    totalSec: 1500,
    remainingSec: 1500,
    running: false,
    hasStarted: false,
    endTimestamp: null,
    targetPlant: window.PixelPlants.rollPlantSpecies(25),
    bloomedPlant: null,
    withered: false,
    waterBoostUsedSec: 0,
    tickHandle: null,
    autoBreakTimeout: null,
  };

  // Focus-Break Cycle Runner State
  const cycle = {
    active: false,
    focusSec: 1500,
    breakSec: 300,
    totalRounds: 4, // 0 = infinite
    currentRound: 1,
    autoNext: true,
    autoStartTimeout: null,
  };

  let activeModalPlantUid = null;
  let activeSoundPresetId = null;
  let selectedSoundPresetIcon = '🎧';
  let toastTimer = null;
  let bubbleTimer = null;

  const stageWaterState = {
    recentClicks: [],
    cooldownUntil: 0,
    cooldownTimer: null,
  };
  const modalWaterClicks = {};

  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function getActiveCompanion() {
    const cid = saveData.companion || (saveData.showCat === false ? 'none' : 'orange_cat');
    return (
      window.PixelCanvas.COMPANIONS.find((c) => c.id === cid) ||
      window.PixelCanvas.COMPANIONS[0]
    );
  }

  function showCompanionBubble(text, durationMs = 3200) {
    const el = $('companion-bubble');
    if (!el || !text) return;
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => el.classList.remove('show'), durationMs);
  }

  function speakCompanion(eventType) {
    const comp = getActiveCompanion();
    if (!comp || comp.id === 'none') return;
    const pool = I18n.companionLines(comp, eventType);
    if (!pool || pool.length === 0) return;
    const line = pool[Math.floor(Math.random() * pool.length)];
    showCompanionBubble(`${comp.icon} ${line}`);
  }

  function computeEffectiveExp() {
    if (typeof saveData.exp === 'number' && saveData.exp > 0) return saveData.exp;
    const alive = (saveData.garden || []).filter((g) => g.plantId !== 'withered').length;
    return (saveData.totalFocusMinutes || 0) * 10 + alive * 50;
  }

  function persist() {
    saveData.soundLevels = { ...soundEngine.levels };
    saveData.masterVolume = soundEngine.masterVolume;
    hostAPI.saveData(saveData);
  }

  // --- Bilingual Live Localization ---
  let currentQuoteIdx = Math.floor(Math.random() * 18);

  function renderFocusQuote(rotate = false) {
    const bar = $('focus-quote-bar');
    const txt = $('focus-quote-text');
    if (!bar || !txt) return;
    const enabled = saveData.showQuotes !== false;
    bar.classList.toggle('hidden', !enabled);
    if (!enabled) return;
    const list = I18n.getQuotes();
    if (!list || !list.length) return;
    if (rotate) {
      let next = Math.floor(Math.random() * list.length);
      if (list.length > 1 && next === currentQuoteIdx % list.length) {
        next = (next + 1) % list.length;
      }
      currentQuoteIdx = next;
    }
    txt.textContent = list[currentQuoteIdx % list.length];
  }

  function applyLanguage(lang, notifyHost = true) {
    const nextLang = lang === 'en' ? 'en' : 'zh';
    I18n.setLang(nextLang);
    saveData.lang = nextLang;

    document.documentElement.lang = nextLang === 'en' ? 'en' : 'zh-CN';
    document.title = t('appTitle');

    // Update static DOM attributes
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.title = t(el.dataset.i18nTitle);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    document.querySelectorAll('[data-i18n-tip]').forEach((el) => {
      el.dataset.tip = t(el.dataset.i18nTip);
    });

    // Cycle rounds select options
    const roundsSel = $('cycle-rounds-select');
    if (roundsSel) {
      Array.from(roundsSel.options).forEach((opt) => {
        const val = Number(opt.value);
        opt.textContent = val === 0 ? t('cycleInfinite') : t('cycleRoundOpt', { n: val });
      });
    }

    // Focus tag labels
    document.querySelectorAll('#tag-chips .chip').forEach((chip) => {
      const span = chip.querySelector('.tag-text');
      if (span) span.textContent = I18n.tagLabel(chip.dataset.tag);
    });

    // Settings language toggle active state
    document.querySelectorAll('#lang-toggle .lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === nextLang);
    });

    // Refresh all dynamic UI components
    renderFocusQuote(false);
    updateWaterButtonUI();
    applyWindowUIState();
    updateTimerUI();
    renderTimerPresets();
    buildSoundscapeUI();
    refreshSoundSliders();
    renderDecorUI();
    renderGarden();
    renderStatsAndAlmanac();
    updateHeaderPills();
    syncStage();

    if (notifyHost) {
      hostAPI.setLanguage(nextLang);
    }
  }

  // --- Cycle Runner ---
  function stopCycle(silent = false) {
    if (cycle.autoStartTimeout) {
      clearTimeout(cycle.autoStartTimeout);
      cycle.autoStartTimeout = null;
    }
    const wasActive = cycle.active;
    cycle.active = false;
    updateCycleUI();
    updateTimerUI();
    if (wasActive && !silent) {
      showToast(t('toastCycleStop'));
    }
  }

  function updateCycleUI() {
    const startBtn = $('btn-start-cycle');
    const stopBtn = $('btn-stop-cycle');
    const cycleChip = $('chip-cycle-mode');
    if (startBtn) startBtn.style.display = cycle.active ? 'none' : 'inline-flex';
    if (stopBtn) stopBtn.style.display = cycle.active ? 'inline-flex' : 'none';
    if (cycleChip) cycleChip.classList.toggle('active', cycle.active);
  }

  function launchCycleFromInputs() {
    if (timer.running) {
      showToast(t('toastPauseFirst'));
      return;
    }
    const focusMin = Math.max(1, Math.min(180, Number($('cycle-focus-min').value) || 25));
    const breakMin = Math.max(1, Math.min(60, Number($('cycle-break-min').value) || 5));
    const rounds = Number($('cycle-rounds-select').value);
    const autoNext = Boolean($('cycle-auto-next').checked);

    $('cycle-focus-min').value = String(focusMin);
    $('cycle-break-min').value = String(breakMin);

    saveData.cycleConfig = { focusMin, breakMin, rounds, autoNext };
    persist();

    if (cycle.autoStartTimeout) {
      clearTimeout(cycle.autoStartTimeout);
      cycle.autoStartTimeout = null;
    }

    cycle.active = true;
    cycle.focusSec = focusMin * 60;
    cycle.breakSec = breakMin * 60;
    cycle.totalRounds = rounds;
    cycle.currentRound = 1;
    cycle.autoNext = autoNext;

    $('cycle-config-row').classList.remove('show');
    $('custom-time-row').classList.remove('show');
    document.querySelectorAll('#preset-chips .chip').forEach((c) => c.classList.remove('active'));
    updateCycleUI();

    selectPreset('focus', cycle.focusSec, true);
    startOrPauseTimer();
    const rLabel = rounds === 0 ? t('toastCycleInf') : t('toastCycleRounds', { n: rounds });
    showToast(t('toastCycleStart', { f: focusMin, b: breakMin, r: rLabel }));
  }

  // --- Timer Logic ---
  function cancelAutoBreak() {
    if (timer.autoBreakTimeout) {
      clearTimeout(timer.autoBreakTimeout);
      timer.autoBreakTimeout = null;
    }
  }

  function enterAutoBreakNow(keepBanner = true) {
    cancelAutoBreak();
    document.querySelectorAll('#preset-chips .chip').forEach((c) => c.classList.remove('active'));
    const shortBreakChip = document.querySelector('#preset-chips [data-mode="break"][data-sec="300"]');
    if (shortBreakChip) shortBreakChip.classList.add('active');
    selectPreset('break', 300, false, keepBanner);
    startOrPauseTimer();
    showToast(t('toastAutoBreakStarted'));
  }

  function selectPreset(mode, seconds, keepCycle = false, keepBanner = false) {
    if (timer.running) {
      showToast(t('toastPauseFirst'));
      return;
    }
    cancelAutoBreak();
    if (!keepCycle && cycle.active) {
      stopCycle(true);
    }
    timer.mode = mode;
    timer.totalSec = seconds;
    timer.remainingSec = seconds;
    timer.hasStarted = false;
    timer.bloomedPlant = null;
    timer.withered = false;
    timer.waterBoostUsedSec = 0;
    timer.targetPlant =
      seconds < MIN_FORMAL_FOCUS_SEC
        ? window.PixelPlants.TRIAL_PLANT
        : window.PixelPlants.rollPlantSpecies(seconds / 60);
    if (!keepBanner) {
      $('harvest-banner').classList.remove('show');
    }
    updateTimerUI();
    syncStage();
  }

  function startOrPauseTimer() {
    cancelAutoBreak();
    if (timer.running) {
      timer.remainingSec = Math.max(0, (timer.endTimestamp - Date.now()) / 1000);
      timer.running = false;
      timer.endTimestamp = null;
      clearInterval(timer.tickHandle);
      timer.tickHandle = null;
      updateTimerUI();
      syncStage();
      return;
    }

    if (timer.remainingSec <= 0 || timer.bloomedPlant || timer.withered) {
      timer.remainingSec = timer.totalSec;
      timer.bloomedPlant = null;
      timer.withered = false;
      timer.waterBoostUsedSec = 0;
      timer.targetPlant =
        timer.totalSec < MIN_FORMAL_FOCUS_SEC
          ? window.PixelPlants.TRIAL_PLANT
          : window.PixelPlants.rollPlantSpecies(timer.totalSec / 60);
      $('harvest-banner').classList.remove('show');
    }

    if (!timer.hasStarted) {
      soundEngine.playSeed();
      if (timer.mode === 'focus') {
        speakCompanion('start');
        renderFocusQuote(true);
      }
    }

    timer.hasStarted = true;
    timer.running = true;
    timer.endTimestamp = Date.now() + timer.remainingSec * 1000;

    if (timer.tickHandle) clearInterval(timer.tickHandle);
    timer.tickHandle = setInterval(onTick, 200);

    updateTimerUI();
    syncStage();
  }

  function onTick() {
    if (!timer.running || !timer.endTimestamp) return;
    const left = (timer.endTimestamp - Date.now()) / 1000;
    if (left <= 0) {
      timer.remainingSec = 0;
      timer.running = false;
      timer.endTimestamp = null;
      clearInterval(timer.tickHandle);
      timer.tickHandle = null;
      onTimerComplete();
    } else {
      timer.remainingSec = left;
      updateTimerUI();
      syncStage();
    }
  }

  function onTimerComplete() {
    if (timer.mode === 'focus') {
      const isTrial = timer.totalSec < MIN_FORMAL_FOCUS_SEC;

      if (isTrial) {
        const trialPlant = window.PixelPlants.TRIAL_PLANT;
        timer.bloomedPlant = trialPlant;
        timer.hasStarted = false;

        soundEngine.playBloom();
        stageRenderer.spawnBurst('sparkle', 24);
        speakCompanion('bloom');

        $('harvest-text').innerHTML = t('harvestTrialHtml', {
          name: escapeHtml(I18n.plantName(trialPlant)),
          breakHint: saveData.autoBreak && !cycle.active ? t('harvestBreakHint') : '',
        });
        $('harvest-banner').classList.add('show');

        const nTrial = I18n.pickNotify('notifyTrialPool');
        hostAPI.notify(nTrial.title, nTrial.body);
      } else {
        const species = timer.targetPlant;
        timer.bloomedPlant = species;
        timer.hasStarted = false;

        const mins = Math.max(1, Math.round(timer.totalSec / 60));
        const key = todayKey();
        const prevTodayMin = saveData.dailyMinutes[key] || 0;
        const prevLvl = window.PixelPlants.getLevelInfo(computeEffectiveExp()).current.level;
        const rarityExpBonus = { common: 50, rare: 80, epic: 120, legendary: 200 };
        const gainedExp = mins * 10 + (rarityExpBonus[species.rarity] || 50);

        saveData.dailyMinutes[key] = prevTodayMin + mins;
        saveData.dailyCount[key] = (saveData.dailyCount[key] || 0) + 1;
        saveData.totalFocusMinutes = (saveData.totalFocusMinutes || 0) + mins;
        saveData.exp = computeEffectiveExp() + gainedExp;
        saveData.discovered[species.id] = (saveData.discovered[species.id] || 0) + 1;

        const nextLvlInfo = window.PixelPlants.getLevelInfo(saveData.exp);
        const leveledUp = nextLvlInfo.current.level > prevLvl;

        const isNewSpecies = saveData.discovered[species.id] === 1;
        const goalMin = Number(saveData.dailyGoalMin) || 60;
        const justHitGoal = prevTodayMin < goalMin && saveData.dailyMinutes[key] >= goalMin;

        saveData.garden.unshift({
          uid: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          plantId: species.id,
          tag: saveData.selectedTag || '编程',
          durationSec: timer.totalSec,
          createdAt: new Date().toISOString(),
          waterCount: 1,
        });

        persist();

        soundEngine.playBloom();
        stageRenderer.spawnBurst('sparkle', 26);
        speakCompanion('bloom');

        if (leveledUp) {
          showToast(
            t('toastLevelUp', {
              lv: nextLvlInfo.current.level,
              icon: nextLvlInfo.current.icon,
              title: I18n.levelTitle(nextLvlInfo.current.level, nextLvlInfo.current.title),
            })
          );
        }

        const rInfo = window.PixelPlants.RARITIES[species.rarity];
        const rName = I18n.rarityLabel(species.rarity, rInfo.label);
        const pName = I18n.plantName(species);
        const pQuote = I18n.plantQuote(species);

        $('harvest-text').innerHTML = t('harvestFormalHtml', {
          color: rInfo.color,
          rarity: escapeHtml(rName),
          name: escapeHtml(pName),
          newTag: isNewSpecies ? t('harvestNewTag') : '',
          goalTag: justHitGoal ? t('harvestGoalTag') : '',
          exp: gainedExp,
          breakHint: saveData.autoBreak && !cycle.active ? t('harvestBreakHint') : '',
        });
        $('harvest-banner').classList.add('show');

        const nHarvest = I18n.pickNotify('notifyHarvestPool', { rarity: rName, name: pName });
        const harvestBody = justHitGoal
          ? `${t('notifyGoalPrefix', { goal: goalMin })}${nHarvest.body}`
          : nHarvest.body;
        hostAPI.notify(nHarvest.title, harvestBody);

        renderGarden();
        renderStatsAndAlmanac();
        updateHeaderPills();
      }

      if (cycle.active) {
        if (cycle.autoStartTimeout) clearTimeout(cycle.autoStartTimeout);
        const transitionToBreak = () => {
          if (!cycle.active) return;
          selectPreset('break', cycle.breakSec, true);
          const breakMins = Math.round(cycle.breakSec / 60);
          if (cycle.autoNext) {
            startOrPauseTimer();
            const rStr =
              cycle.totalRounds === 0
                ? t('roundNth', { n: cycle.currentRound })
                : `${cycle.currentRound}/${cycle.totalRounds}`;
            showToast(t('toastCycleToBreakAuto', { r: rStr, m: breakMins }));
          } else {
            showToast(t('toastCycleToBreakWait', { m: breakMins }));
          }
        };
        if (cycle.autoNext) {
          cycle.autoStartTimeout = setTimeout(transitionToBreak, 2600);
        } else {
          transitionToBreak();
        }
      } else if (saveData.autoBreak) {
        cancelAutoBreak();
        timer.autoBreakTimeout = setTimeout(() => {
          timer.autoBreakTimeout = null;
          if (!timer.running && !cycle.active && saveData.autoBreak) {
            enterAutoBreakNow(true);
          }
        }, 2400);
      }
    } else {
      timer.hasStarted = false;
      soundEngine.playBreakDone();
      stageRenderer.spawnBurst('heart', 14);

      if (cycle.active) {
        const hasMoreRounds = cycle.totalRounds === 0 || cycle.currentRound < cycle.totalRounds;
        if (hasMoreRounds) {
          cycle.currentRound += 1;
          const rStr =
            cycle.totalRounds === 0
              ? t('roundNth', { n: cycle.currentRound })
              : `${cycle.currentRound}/${cycle.totalRounds}`;
          const nNext = I18n.pickNotify('notifyCycleNextPool', { r: rStr });
          hostAPI.notify(nNext.title, nNext.body);
          if (cycle.autoStartTimeout) clearTimeout(cycle.autoStartTimeout);
          const transitionToFocus = () => {
            if (!cycle.active) return;
            selectPreset('focus', cycle.focusSec, true);
            const focusMins = Math.round(cycle.focusSec / 60);
            if (cycle.autoNext) {
              startOrPauseTimer();
              showToast(t('toastCycleToFocusAuto', { r: rStr, m: focusMins }));
            } else {
              showToast(t('toastCycleToFocusWait', { r: rStr }));
            }
          };
          if (cycle.autoNext) {
            cycle.autoStartTimeout = setTimeout(transitionToFocus, 2200);
          } else {
            transitionToFocus();
          }
        } else {
          const doneRounds = cycle.totalRounds;
          stopCycle(true);
          stageRenderer.spawnBurst('sparkle', 28);
          const nDone = I18n.pickNotify('notifyCycleDonePool', { n: doneRounds });
          hostAPI.notify(nDone.title, nDone.body);
          showToast(t('toastCycleAllDone', { n: doneRounds }));
        }
      } else {
        const nBreak = I18n.pickNotify('notifyBreakPool');
        hostAPI.notify(nBreak.title, nBreak.body);
        showToast(t('toastBreakDone'));
      }
    }

    updateTimerUI();
    syncStage();
  }

  function resetTimer() {
    cancelAutoBreak();
    if (timer.running && timer.mode === 'focus' && timer.hasStarted) {
      $('confirm-modal').classList.add('open');
      return;
    }
    timer.running = false;
    timer.hasStarted = false;
    timer.endTimestamp = null;
    clearInterval(timer.tickHandle);
    timer.tickHandle = null;
    timer.remainingSec = timer.totalSec;
    timer.bloomedPlant = null;
    timer.withered = false;
    timer.waterBoostUsedSec = 0;
    timer.targetPlant =
      timer.totalSec < MIN_FORMAL_FOCUS_SEC
        ? window.PixelPlants.TRIAL_PLANT
        : window.PixelPlants.rollPlantSpecies(timer.totalSec / 60);
    $('harvest-banner').classList.remove('show');
    updateTimerUI();
    syncStage();
  }

  function confirmAbandonFocus() {
    $('confirm-modal').classList.remove('open');
    timer.running = false;
    timer.hasStarted = false;
    timer.endTimestamp = null;
    clearInterval(timer.tickHandle);
    timer.tickHandle = null;
    timer.remainingSec = timer.totalSec;
    timer.withered = true;
    timer.bloomedPlant = null;

    saveData.garden.unshift({
      uid: `${Date.now()}-w`,
      plantId: 'withered',
      tag: saveData.selectedTag || '编程',
      durationSec: timer.totalSec,
      createdAt: new Date().toISOString(),
      waterCount: 0,
    });
    persist();
    soundEngine.playWither();
    showToast(t('toastWithered'));

    renderGarden();
    updateHeaderPills();
    updateTimerUI();
    syncStage();
  }

  function updateTimerUI() {
    const formatted = formatTime(timer.remainingSec);
    $('timer-display').textContent = formatted;

    const progress =
      timer.totalSec > 0 ? Math.max(0, Math.min(1, 1 - timer.remainingSec / timer.totalSec)) : 0;
    const pct = Math.round(progress * 100);

    const fill = $('progress-fill');
    fill.style.width = `${timer.bloomedPlant ? 100 : pct}%`;
    fill.classList.toggle('break', timer.mode === 'break');

    const modeEl = $('timer-mode-label');
    if (cycle.active) {
      const roundTxt =
        cycle.totalRounds === 0
          ? t('roundNth', { n: cycle.currentRound })
          : `${cycle.currentRound}/${cycle.totalRounds}`;
      modeEl.textContent =
        timer.mode === 'break'
          ? t('cycleBadgeBreak', { round: roundTxt })
          : t('cycleBadgeFocus', { round: roundTxt });
    } else {
      modeEl.textContent = timer.mode === 'break' ? t('modeBreak') : t('modeFocus');
    }
    modeEl.classList.toggle('break', timer.mode === 'break');

    const badge = $('stage-badge');
    if (timer.withered) {
      badge.textContent = t('stageWithered');
    } else if (timer.bloomedPlant) {
      badge.textContent = t('stageBloomed', { name: I18n.plantName(timer.bloomedPlant) });
    } else if (timer.mode === 'break') {
      badge.textContent = timer.running ? t('stageBreakRun', { pct }) : t('stageBreakReady');
    } else if (!timer.hasStarted) {
      badge.textContent = t('stageReady');
    } else {
      let stageIdx = 0;
      if (progress >= 0.8) stageIdx = 3;
      else if (progress >= 0.5) stageIdx = 2;
      else if (progress >= 0.2) stageIdx = 1;
      const st = window.PixelPlants.GROWTH_STAGES[stageIdx];
      badge.textContent = t('stageGrowing', { stage: I18n.growthStageName(stageIdx, st.name), pct });
    }

    const startBtn = $('btn-start');
    if (timer.running) {
      startBtn.textContent = t('btnPause');
      startBtn.classList.add('amber');
    } else if (timer.hasStarted && timer.remainingSec > 0 && timer.remainingSec < timer.totalSec) {
      startBtn.textContent = t('btnResume');
      startBtn.classList.remove('amber');
    } else {
      startBtn.textContent = timer.mode === 'break' ? t('btnStartBreak') : t('btnStartFocus');
      startBtn.classList.remove('amber');
    }

    const showAbandon = timer.mode === 'focus' && timer.hasStarted && !timer.bloomedPlant;
    $('btn-abandon').style.display = showAbandon ? 'inline-flex' : 'none';
    $('btn-reset').style.display = showAbandon ? 'none' : 'inline-flex';

    // Sync ultra-compact Pill Widget readout & controls
    if ($('pill-timer-display')) {
      $('pill-timer-display').textContent = formatted;
    }
    if ($('pill-progress-fill')) {
      const pf = $('pill-progress-fill');
      pf.style.width = `${timer.bloomedPlant ? 100 : pct}%`;
      pf.classList.toggle('break', timer.mode === 'break');
    }
    if ($('pill-mode-tag')) {
      const pt = $('pill-mode-tag');
      if (cycle.active) {
        const r =
          cycle.totalRounds === 0
            ? t('roundNth', { n: cycle.currentRound })
            : `${cycle.currentRound}/${cycle.totalRounds}`;
        pt.textContent =
          timer.mode === 'break' ? t('pillRoundBreak', { r }) : t('pillRoundFocus', { r });
      } else {
        pt.textContent = timer.mode === 'break' ? t('pillBreak') : t('pillFocus');
      }
      pt.classList.toggle('break', timer.mode === 'break');
    }
    if ($('pill-btn-play')) {
      $('pill-btn-play').textContent = timer.running ? '⏸' : '▶';
    }

    const statusText = timer.running
      ? t('trayStatusRun', {
          mode: timer.mode === 'break' ? t('trayModeBreak') : t('trayModeFocus'),
          time: formatted,
        })
      : t('appTitle');
    hostAPI.updateTrayStatus(statusText);
    syncPillHUD();
  }

  let lastPillAvatarKey = '';
  let cachedPillAvatarFrames = null;

  function syncPillHUD(forceAvatar = false) {
    if (!qtBridge || !qtBridge.updatePillState) return;
    const cs = getComputedStyle(document.body);
    const formatted = formatTime(timer.remainingSec);
    const progress =
      timer.totalSec > 0 ? Math.max(0, Math.min(1, 1 - timer.remainingSec / timer.totalSec)) : 0;

    let tagTxt = '';
    if (cycle.active) {
      const r =
        cycle.totalRounds === 0
          ? t('roundNth', { n: cycle.currentRound })
          : `${cycle.currentRound}/${cycle.totalRounds}`;
      tagTxt = timer.mode === 'break' ? t('pillRoundBreak', { r }) : t('pillRoundFocus', { r });
    } else {
      tagTxt = timer.mode === 'break' ? t('pillBreak') : t('pillFocus');
    }

    const compId = saveData.companion || (saveData.showCat === false ? 'none' : 'orange_cat');
    const plantStageKey =
      compId !== 'none'
        ? ''
        : timer.withered
        ? 'withered'
        : timer.bloomedPlant
        ? `bloom:${timer.bloomedPlant.id}`
        : progress >= 0.8
        ? 's3'
        : progress >= 0.5
        ? 's2'
        : progress >= 0.2
        ? 's1'
        : 's0';
    const compKey = `${compId}|${saveData.potStyle || 'auto'}|${plantStageKey}`;

    let sendAvatarFrames = null;
    if ((forceAvatar || compKey !== lastPillAvatarKey) && stageRenderer && $('pill-avatar-canvas')) {
      try {
        const cv = $('pill-avatar-canvas');
        const poses = compId !== 'none' ? ['idle', 'alt', 'blink', 'happy'] : ['idle'];
        const frames = {};
        poses.forEach((pose) => {
          stageRenderer.drawPillAvatar(pose);
          frames[pose] = cv.toDataURL('image/png');
        });
        // Restore crisp open-eyed idle pose on fallback DOM canvas
        stageRenderer.drawPillAvatar('idle');
        cachedPillAvatarFrames = frames;
        lastPillAvatarKey = compKey;
        sendAvatarFrames = frames;
      } catch (_) {}
    }

    hostAPI.updatePillState({
      time: formatted,
      progress: timer.bloomedPlant ? 1 : progress,
      mode: timer.mode,
      tag: tagTxt,
      running: Boolean(timer.running),
      pinned: Boolean(windowState.alwaysOnTop),
      isLight: document.body.classList.contains('light-theme'),
      bgPanel: cs.getPropertyValue('--bg-panel').trim() || '#202924',
      bgCard: cs.getPropertyValue('--bg-card').trim() || '#28332d',
      bgDeep: cs.getPropertyValue('--bg-deep').trim() || '#171d1a',
      border: cs.getPropertyValue('--border-pixel').trim() || '#3b4c42',
      accent: cs.getPropertyValue('--green').trim() || '#79cf6b',
      accentBreak: cs.getPropertyValue('--sky').trim() || '#6ec4e8',
      textMain: cs.getPropertyValue('--text-main').trim() || '#f4efe2',
      textSub: cs.getPropertyValue('--text-sub').trim() || '#a9baa9',
      btnText: cs.getPropertyValue('--btn-text').trim() || '#132114',
      pillScale: Number(saveData.pillScale) || 1.0,
      ...(sendAvatarFrames
        ? { avatarFrames: sendAvatarFrames, avatarDataUrl: sendAvatarFrames.idle }
        : {}),
    });
  }

  function syncStage() {
    if (!stageRenderer) return;
    const progress =
      timer.totalSec > 0 ? Math.max(0, Math.min(1, 1 - timer.remainingSec / timer.totalSec)) : 0;
    stageRenderer.updateState({
      mode: timer.mode,
      running: timer.running,
      progress: timer.bloomedPlant ? 1 : progress,
      targetPlant: timer.targetPlant,
      bloomedPlant: timer.bloomedPlant,
      withered: timer.withered,
      overwatered: Date.now() < stageWaterState.cooldownUntil,
      overwaterUntil: stageWaterState.cooldownUntil || 0,
      scene: saveData.scene || 'greenhouse',
      potStyle: saveData.potStyle || 'auto',
      companion: saveData.companion || (saveData.showCat === false ? 'none' : 'orange_cat'),
      showCat: saveData.showCat !== false,
      sounds: { ...soundEngine.levels },
      miniMode: windowState.windowMode === 'mini',
      pillMode: windowState.windowMode === 'pill',
    });
    updateWeatherChips();
    updateSceneQuickButton();
    syncPillHUD(false);
  }

  function updateSceneQuickButton() {
    const btn = $('btn-cycle-scene');
    if (!btn) return;
    const sc =
      window.PixelCanvas.SCENES.find((x) => x.id === (saveData.scene || 'greenhouse')) ||
      window.PixelCanvas.SCENES[0];
    const sName = I18n.sceneName(sc);
    btn.innerHTML = `${sc.icon}<span class="s-text"> ${escapeHtml(sName)}</span>`;
    btn.title = t('pillSceneTip', { name: sName });
  }

  function updateWeatherChips() {
    const container = $('weather-chips');
    const active = window.PixelAudio.CHANNELS.filter((ch) => (soundEngine.levels[ch.id] || 0) > 0.04);
    container.innerHTML = active
      .slice(0, 3)
      .map((ch) => {
        const cName = I18n.soundChannelName(ch);
        const cTag = I18n.soundChannelTag(ch);
        return `<span class="weather-chip" title="${escapeHtml(cName)} · ${escapeHtml(cTag)}">${ch.icon}<span class="w-text"> ${escapeHtml(cTag)}</span></span>`;
      })
      .join('');
    $('tab-sound-count').textContent = String(active.length);
  }

  function updateWaterButtonUI() {
    const btn = $('btn-water-stage');
    if (!btn) return;
    const leftSec = Math.ceil((stageWaterState.cooldownUntil - Date.now()) / 1000);
    if (leftSec > 0) {
      btn.classList.add('soaked');
      btn.textContent = t('waterCooldown', { s: leftSec });
    } else {
      btn.classList.remove('soaked');
      btn.textContent = t('waterBtn');
      if (stageWaterState.cooldownTimer) {
        clearInterval(stageWaterState.cooldownTimer);
        stageWaterState.cooldownTimer = null;
      }
      syncStage();
    }
  }

  // --- Timer Presets (Built-in + User Custom) ---
  function renderTimerPresets() {
    const container = $('preset-chips');
    container.querySelectorAll('.chip.custom-saved').forEach((el) => el.remove());

    const customAnchor = container.querySelector('[data-mode="custom"]');
    const list = Array.isArray(saveData.customTimerPresets) ? saveData.customTimerPresets : [];

    list.forEach((p) => {
      const btn = document.createElement('button');
      btn.className = 'chip custom-saved';
      btn.dataset.mode = p.mode;
      btn.dataset.sec = String(p.sec);
      btn.dataset.customTimerId = p.id;
      btn.innerHTML = `<span>${escapeHtml(p.name)}</span><span class="chip-del" data-del-timer="${escapeHtml(p.id)}" title="${escapeHtml(t('delPresetTip'))}">×</span>`;
      container.insertBefore(btn, customAnchor);
    });
  }

  // --- Soundscape UI ---
  function summarizeMix(levels) {
    return window.PixelAudio.CHANNELS.filter((ch) => levels && levels[ch.id] > 0.02)
      .map((ch) => `${ch.icon}${Math.round(levels[ch.id] * 100)}%`)
      .join(' ');
  }

  function renderSoundPresets(justSavedId = null) {
    const presetContainer = $('sound-presets');
    presetContainer.innerHTML = '';

    window.PixelAudio.PRESETS.forEach((p) => {
      const pLabel = I18n.soundPresetName(p);
      const btn = document.createElement('button');
      btn.className = 'preset-btn';
      if (activeSoundPresetId === p.id) btn.classList.add('active');
      btn.dataset.preset = p.id;
      btn.innerHTML = `
        <span class="p-icon">${escapeHtml(p.icon || '🎧')}</span>
        <span>${escapeHtml(pLabel)}</span>
      `;
      btn.addEventListener('click', () => {
        soundEngine.setAllLevels(p.levels);
        if (p.id !== 'silent' && soundEngine.muted) {
          soundEngine.setMuted(false);
        }
        activeSoundPresetId = p.id === 'silent' ? null : p.id;
        refreshSoundSliders();
        syncStage();
        persist();
        renderSoundPresets();
        showToast(
          p.id === 'silent'
            ? t('toastSoundSilent')
            : t('toastSoundPreset', { icon: p.icon || '🎧', name: pLabel })
        );
      });
      presetContainer.appendChild(btn);
    });

    const customSection = $('custom-sound-presets-section');
    const customContainer = $('custom-sound-presets');
    customContainer.innerHTML = '';
    const customList = Array.isArray(saveData.customSoundPresets) ? saveData.customSoundPresets : [];
    $('custom-sound-count').textContent = t('countItems', { n: customList.length });

    if (customList.length === 0) {
      customSection.style.display = 'none';
      return;
    }
    customSection.style.display = 'block';

    customList.forEach((p) => {
      const btn = document.createElement('button');
      btn.className = 'preset-btn custom-preset-card';
      if (activeSoundPresetId === p.id) btn.classList.add('active');
      if (justSavedId && p.id === justSavedId) btn.classList.add('preset-just-saved');
      btn.dataset.preset = p.id;
      const mixText = summarizeMix(p.levels);
      btn.title = `${p.name} (${mixText})`;
      btn.innerHTML = `
        <span class="p-icon">${escapeHtml(p.icon || '🎧')}</span>
        <span>${escapeHtml(p.name)}</span>
        <span class="preset-sub">${escapeHtml(mixText)}</span>
        <span class="preset-del" data-del-sound="${escapeHtml(p.id)}" title="${escapeHtml(t('delPresetTip'))}">×</span>
      `;
      btn.addEventListener('click', (e) => {
        const delBtn = e.target.closest('[data-del-sound]');
        if (delBtn) {
          e.stopPropagation();
          const delId = delBtn.dataset.delSound;
          saveData.customSoundPresets = (saveData.customSoundPresets || []).filter((x) => x.id !== delId);
          if (activeSoundPresetId === delId) activeSoundPresetId = null;
          persist();
          renderSoundPresets();
          showToast(t('toastSoundDeleted', { name: p.name }));
          return;
        }

        soundEngine.setAllLevels(p.levels);
        if (soundEngine.muted) soundEngine.setMuted(false);
        activeSoundPresetId = p.id;
        refreshSoundSliders();
        syncStage();
        persist();
        renderSoundPresets();
        showToast(t('toastSoundPreset', { icon: p.icon || '🎧', name: p.name }));
      });
      customContainer.appendChild(btn);
    });
  }

  function openSaveSoundPresetModal() {
    const active = window.PixelAudio.CHANNELS.filter((ch) => (soundEngine.levels[ch.id] || 0) > 0.02);
    if (active.length === 0) {
      showToast(t('toastSoundNeedActive'));
      return;
    }

    const summary = active
      .map(
        (ch) =>
          `${ch.icon} ${escapeHtml(I18n.soundChannelName(ch))} <strong>${Math.round(
            soundEngine.levels[ch.id] * 100
          )}%</strong>`
      )
      .join('　');
    $('sound-preset-preview').innerHTML = `<div style="margin-bottom:3px; color:var(--text-muted); font-size:10.5px;">${escapeHtml(
      t('saveMixPreviewHdr')
    )}</div>${summary}`;

    const nextIdx = (saveData.customSoundPresets ? saveData.customSoundPresets.length : 0) + 1;
    const defaultName =
      I18n.getLang() === 'en'
        ? active
            .slice(0, 2)
            .map((c) => I18n.soundChannelName(c).split(' ').pop())
            .join(' & ') || `My Mix ${nextIdx}`
        : active
            .slice(0, 2)
            .map((c) => c.name.slice(0, 2))
            .join('·') || `我的氛围${nextIdx}`;
    $('sound-preset-name').value = defaultName;
    $('sound-preset-modal').classList.add('open');
    setTimeout(() => {
      const inp = $('sound-preset-name');
      inp.focus();
      inp.select();
    }, 40);
  }

  let masterBound = false;
  function buildSoundscapeUI() {
    renderSoundPresets();

    const grid = $('sound-grid');
    grid.innerHTML = '';
    window.PixelAudio.CHANNELS.forEach((ch) => {
      const card = document.createElement('div');
      card.className = 'sound-card';
      card.id = `sound-card-${ch.id}`;
      card.innerHTML = `
        <div class="sound-top">
          <div class="sound-info" data-toggle="${ch.id}" title="${escapeHtml(t('quickToggleTip'))}">
            <div class="sound-icon">${ch.icon}</div>
            <div class="sound-name">${escapeHtml(I18n.soundChannelName(ch))}</div>
          </div>
          <span class="weather-tag">${escapeHtml(I18n.soundChannelTag(ch))}</span>
        </div>
        <div class="slider-wrap">
          <input type="range" min="0" max="100" value="0" id="slider-${ch.id}" />
          <span class="vol-pct" id="pct-${ch.id}">0%</span>
        </div>
      `;

      const slider = card.querySelector(`#slider-${ch.id}`);
      slider.addEventListener('input', () => {
        const val = Number(slider.value) / 100;
        soundEngine.setChannelLevel(ch.id, val);
        if (val > 0 && soundEngine.muted) {
          soundEngine.setMuted(false);
          updateMuteButtons();
        }
        activeSoundPresetId = null;
        refreshSoundCardState(ch.id);
        syncStage();
        document.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('active'));
      });
      slider.addEventListener('change', () => persist());

      card.querySelector(`[data-toggle="${ch.id}"]`).addEventListener('click', () => {
        const cur = soundEngine.levels[ch.id] || 0;
        const next = cur > 0.04 ? 0 : 0.6;
        soundEngine.setChannelLevel(ch.id, next);
        if (next > 0 && soundEngine.muted) {
          soundEngine.setMuted(false);
          updateMuteButtons();
        }
        activeSoundPresetId = null;
        refreshSoundCardState(ch.id);
        syncStage();
        persist();
        document.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('active'));
      });

      grid.appendChild(card);
    });

    if (!masterBound) {
      masterBound = true;
      const syncMasterVolumeUI = (pct) => {
        $('master-volume').value = String(pct);
        $('master-vol-pct').textContent = `${pct}%`;
        if ($('mini-master-volume')) $('mini-master-volume').value = String(pct);
        if ($('mini-vol-pct')) $('mini-vol-pct').textContent = `${pct}%`;
      };

      const onMasterInput = (sliderEl) => {
        const pct = Number(sliderEl.value);
        const v = pct / 100;
        soundEngine.setMasterVolume(v);
        if (v > 0 && soundEngine.muted) {
          soundEngine.setMuted(false);
          updateMuteButtons();
        }
        syncMasterVolumeUI(pct);
      };

      $('master-volume').addEventListener('input', () => onMasterInput($('master-volume')));
      $('master-volume').addEventListener('change', () => persist());
      $('mini-master-volume').addEventListener('input', () => onMasterInput($('mini-master-volume')));
      $('mini-master-volume').addEventListener('change', () => persist());

      const toggleMute = () => {
        soundEngine.setMuted(!soundEngine.muted);
        updateMuteButtons();
        showToast(soundEngine.muted ? t('toastMuted') : t('toastUnmuted'));
      };
      $('btn-mute').addEventListener('click', toggleMute);
      $('btn-mini-mute').addEventListener('click', toggleMute);
    }
  }

  function updateMuteButtons() {
    const m = soundEngine.muted;
    const btn = $('btn-mute');
    btn.textContent = m ? t('soundMuted') : t('soundOn');
    btn.classList.toggle('muted', m);
    const miniBtn = $('btn-mini-mute');
    if (miniBtn) {
      miniBtn.textContent = m ? '🔇' : '🔊';
      miniBtn.classList.toggle('muted', m);
    }
  }

  function refreshSoundCardState(id) {
    const v = soundEngine.levels[id] || 0;
    const pct = Math.round(v * 100);
    const slider = $(`slider-${id}`);
    const pctEl = $(`pct-${id}`);
    const card = $(`sound-card-${id}`);
    if (slider) slider.value = String(pct);
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (card) card.classList.toggle('active', v > 0.02);
  }

  function refreshSoundSliders() {
    window.PixelAudio.CHANNELS.forEach((ch) => refreshSoundCardState(ch.id));
    const mv = Math.round(soundEngine.masterVolume * 100);
    $('master-volume').value = String(mv);
    $('master-vol-pct').textContent = `${mv}%`;
    if ($('mini-master-volume')) $('mini-master-volume').value = String(mv);
    if ($('mini-vol-pct')) $('mini-vol-pct').textContent = `${mv}%`;
    updateMuteButtons();
  }

  // --- My Garden Grid ---
  function renderGarden() {
    const grid = $('garden-grid');
    grid.innerHTML = '';

    const items = saveData.garden || [];
    const aliveCount = items.filter((it) => it.plantId !== 'withered').length;
    const witheredCount = items.length - aliveCount;

    $('tab-garden-count').textContent = String(aliveCount);
    $('garden-summary').innerHTML = t('gardenSummary', { n: aliveCount });
    $('btn-clear-withered').style.display = witheredCount > 0 ? 'inline-flex' : 'none';

    const minSlots = Math.max(12, Math.ceil(items.length / 4) * 4);

    for (let i = 0; i < minSlots; i++) {
      const entry = items[i];
      if (!entry) {
        const emptySlot = document.createElement('div');
        emptySlot.className = 'garden-slot empty';
        emptySlot.innerHTML = `<span style="font-size:18px; opacity:0.35;">🪴</span><span>${escapeHtml(
          t('emptySlot')
        )}</span>`;
        grid.appendChild(emptySlot);
        continue;
      }

      const plant = window.PixelPlants.getPlantById(entry.plantId);
      const rInfo = window.PixelPlants.RARITIES[plant.rarity] || window.PixelPlants.RARITIES.common;
      const pName = I18n.plantName(plant);
      const tagText = I18n.tagLabel(entry.tag);

      const slot = document.createElement('div');
      slot.className = 'garden-slot';
      slot.title = `${pName} (${tagText})`;

      const dot = document.createElement('span');
      dot.className = 'rarity-dot';
      dot.style.background = rInfo.color;
      slot.appendChild(dot);

      const cv = document.createElement('canvas');
      slot.appendChild(cv);
      window.PixelCanvas.renderPlantIcon(cv, plant, {
        size: 68,
        potStyle: saveData.potStyle || 'auto',
      });

      const nameEl = document.createElement('div');
      nameEl.className = 'slot-name';
      nameEl.textContent = pName;
      slot.appendChild(nameEl);

      const metaEl = document.createElement('div');
      metaEl.className = 'slot-meta';
      const mins = Math.max(1, Math.round((entry.durationSec || 60) / 60));
      metaEl.textContent = `${tagText} · ${entry.durationSec < 60 ? `${entry.durationSec}s` : `${mins}m`}`;
      slot.appendChild(metaEl);

      slot.addEventListener('click', () => openPlantModal(entry));
      grid.appendChild(slot);
    }
  }

  function openPlantModal(entry) {
    activeModalPlantUid = entry.uid;
    const plant = window.PixelPlants.getPlantById(entry.plantId);
    const rInfo = window.PixelPlants.RARITIES[plant.rarity] || window.PixelPlants.RARITIES.common;

    window.PixelCanvas.renderPlantIcon($('modal-plant-canvas'), plant, {
      size: 76,
      potStyle: saveData.potStyle || 'auto',
    });
    $('modal-plant-name').textContent = I18n.plantName(plant);
    $('modal-plant-en').textContent = I18n.plantSubName(plant);

    const rBadge = $('modal-plant-rarity');
    rBadge.textContent = I18n.rarityLabel(plant.rarity, rInfo.label);
    rBadge.style.color = rInfo.color;
    rBadge.style.background = rInfo.badgeBg;
    rBadge.style.border = `1px solid ${rInfo.color}`;

    $('modal-plant-quote').textContent =
      I18n.getLang() === 'en' ? `"${I18n.plantQuote(plant)}"` : `“${I18n.plantQuote(plant)}”`;

    const dt = new Date(entry.createdAt);
    const dateStr = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
      dt.getDate()
    ).padStart(2, '0')} ${String(dt.getHours()).padStart(2, '0')}:${String(
      dt.getMinutes()
    ).padStart(2, '0')}`;
    const durStr =
      entry.durationSec < 60
        ? t('durTrial', { s: entry.durationSec })
        : t('durMin', { m: Math.round(entry.durationSec / 60) });

    $('modal-plant-meta').innerHTML = `
      <div>${t('metaTag', { v: escapeHtml(I18n.tagLabel(entry.tag)) })}</div>
      <div>${t('metaDur', { v: escapeHtml(durStr) })}</div>
      <div>${t('metaWater', { n: entry.waterCount || 0 })}</div>
      <div>${t('metaDate', { v: dateStr })}</div>
    `;

    $('plant-modal').classList.add('open');
  }

  // --- Almanac & Stats ---
  function renderStatsAndAlmanac() {
    const key = todayKey();
    const todayMin = saveData.dailyMinutes[key] || 0;
    const todayCount = saveData.dailyCount[key] || 0;
    const streak = computeStreak(saveData.dailyCount || {});
    const totalMin = saveData.totalFocusMinutes || 0;

    $('stat-today-min').textContent = `${todayMin}m`;
    $('stat-today-count').textContent = t('unitPlants', { n: todayCount });
    $('stat-streak').textContent = t('unitDays', { n: streak });
    $('stat-total-min').textContent = totalMin >= 60 ? `${(totalMin / 60).toFixed(1)}h` : `${totalMin}m`;

    const lvlInfo = window.PixelPlants.getLevelInfo(computeEffectiveExp());
    if ($('rpg-level-title')) {
      $('rpg-level-title').textContent = `${lvlInfo.current.icon} Lv.${lvlInfo.current.level} ${I18n.levelTitle(
        lvlInfo.current.level,
        lvlInfo.current.title
      )}`;
    }
    if ($('rpg-exp-text')) {
      $('rpg-exp-text').textContent = lvlInfo.next
        ? `EXP ${lvlInfo.exp} / ${lvlInfo.next.minExp}`
        : `EXP ${lvlInfo.exp} (MAX)`;
    }
    if ($('rpg-exp-fill')) {
      $('rpg-exp-fill').style.width = `${lvlInfo.pct}%`;
    }

    const goalMin = Math.max(10, Number(saveData.dailyGoalMin) || 60);
    const goalPct = Math.min(100, Math.round((todayMin / goalMin) * 100));
    if ($('goal-progress-text')) {
      $('goal-progress-text').textContent = `${t('goalText', {
        cur: todayMin,
        goal: goalMin,
        pct: goalPct,
      })}${goalPct >= 100 ? ' 🏆' : ''}`;
    }
    if ($('goal-progress-fill')) {
      $('goal-progress-fill').style.width = `${goalPct}%`;
    }

    // 7-day bar chart
    const barsEl = $('chart-bars');
    barsEl.innerHTML = '';
    const days = [];
    const weekdayNames = t('weekdays');
    let weekSum = 0;
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date();
      d.setDate(d.getDate() - offset);
      const k = todayKey(d);
      const val = saveData.dailyMinutes[k] || 0;
      weekSum += val;
      days.push({
        label: offset === 0 ? t('todayLabel') : weekdayNames[d.getDay()],
        val,
      });
    }
    $('stat-week-total').textContent = t('weekTotal', { n: weekSum });
    const maxVal = Math.max(25, ...days.map((d) => d.val));

    days.forEach((d) => {
      const col = document.createElement('div');
      col.className = 'bar-col';
      const hPct = d.val > 0 ? Math.max(12, Math.round((d.val / maxVal) * 100)) : 6;
      col.innerHTML = `
        <span class="bar-val">${d.val > 0 ? d.val : ''}</span>
        <div class="bar-fill ${d.val === 0 ? 'zero' : ''}" style="height:${Math.round((hPct / 100) * 52)}px"></div>
        <span class="bar-day">${escapeHtml(d.label)}</span>
      `;
      barsEl.appendChild(col);
    });

    // 16-week GitHub-style Pixel Garden Focus Heatmap (112 days ending at today's week)
    const hmEl = $('heatmap-grid');
    if (hmEl) {
      hmEl.innerHTML = '';
      const today = new Date();
      const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const todayStr = todayKey(todayMidnight);
      // Align start to Sunday 15 weeks prior so last column ends on today's week
      const startDate = new Date(todayMidnight);
      startDate.setDate(startDate.getDate() - todayMidnight.getDay() - 15 * 7);

      let activeDays = 0;
      const tipEl = $('floating-tip');
      for (let i = 0; i < 16 * 7; i++) {
        const cur = new Date(startDate);
        cur.setDate(startDate.getDate() + i);
        const k = todayKey(cur);
        const mins = (saveData.dailyMinutes && saveData.dailyMinutes[k]) || 0;
        const isFuture = cur.getTime() > todayMidnight.getTime();
        if (!isFuture && mins > 0) activeDays++;

        let lv = 0;
        if (mins >= 120) lv = 4;
        else if (mins >= 60) lv = 3;
        else if (mins >= 25) lv = 2;
        else if (mins > 0) lv = 1;

        const cell = document.createElement('div');
        cell.className = `hm-cell lv-${isFuture ? 0 : lv}${k === todayStr ? ' is-today' : ''}`;
        if (isFuture) {
          cell.style.opacity = '0.28';
        } else {
          const tipText =
            mins > 0 ? t('heatmapCellTip', { date: k, m: mins }) : t('heatmapCellEmpty', { date: k });
          cell.addEventListener('mouseenter', () => {
            if (!tipEl) return;
            tipEl.textContent = tipText;
            tipEl.classList.add('show');
            const rect = cell.getBoundingClientRect();
            const tipRect = tipEl.getBoundingClientRect();
            let top = rect.top - tipRect.height - 6;
            if (top < 46) top = rect.bottom + 6;
            let left = rect.left + rect.width / 2 - tipRect.width / 2;
            if (left + tipRect.width > window.innerWidth - 10) {
              left = window.innerWidth - tipRect.width - 10;
            }
            if (left < 10) left = 10;
            tipEl.style.left = `${Math.round(left)}px`;
            tipEl.style.top = `${Math.round(top)}px`;
          });
          cell.addEventListener('mouseleave', () => {
            if (tipEl) tipEl.classList.remove('show');
          });
        }
        hmEl.appendChild(cell);
      }
      if ($('heatmap-active-days')) {
        $('heatmap-active-days').textContent = t('heatmapActiveDays', { n: activeDays });
      }
    }

    // Almanac 20 species
    const almanacEl = $('almanac-grid');
    almanacEl.innerHTML = '';
    let unlockedCount = 0;

    window.PixelPlants.PLANTS.forEach((plant) => {
      const count = (saveData.discovered && saveData.discovered[plant.id]) || 0;
      const unlocked = count > 0;
      if (unlocked) unlockedCount++;

      const rInfo = window.PixelPlants.RARITIES[plant.rarity];
      const rName = I18n.rarityLabel(plant.rarity, rInfo.label);
      const card = document.createElement('div');
      card.className = `almanac-card ${unlocked ? '' : 'locked'}`;
      card.title = unlocked ? I18n.plantQuote(plant) : t('almanacHint');

      const cv = document.createElement('canvas');
      card.appendChild(cv);
      window.PixelCanvas.renderPlantIcon(cv, plant, { size: 52, locked: !unlocked });

      const info = document.createElement('div');
      info.className = 'almanac-info';
      info.innerHTML = `
        <div class="almanac-name">${escapeHtml(unlocked ? I18n.plantName(plant) : t('almanacLocked'))}</div>
        <span class="rarity-badge" style="color:${rInfo.color}; background:${rInfo.badgeBg};">${escapeHtml(rName)}</span>
        <div class="almanac-count">${escapeHtml(unlocked ? t('almanacCount', { n: count }) : t('almanacHint'))}</div>
      `;
      card.appendChild(info);
      almanacEl.appendChild(card);
    });

    $('tab-almanac-count').textContent = `${unlockedCount}/${window.PixelPlants.PLANTS.length}`;
  }

  function updateHeaderPills() {
    const key = todayKey();
    const alive = (saveData.garden || []).filter((g) => g.plantId !== 'withered').length;
    $('hdr-streak').textContent = String(computeStreak(saveData.dailyCount || {}));
    $('hdr-today-min').textContent = String(saveData.dailyMinutes[key] || 0);
    $('hdr-plants').textContent = String(alive);
  }

  // --- Decor Studio (12 Scenes, 12 Dark/Light Themes, 7 Pots, 5 Companions) ---
  const UI_THEMES = [
    { id: 'mint-breeze', name: '薄荷晴空', light: true, preview: 'linear-gradient(90deg, #f1f8f4, #6bd99c 55%, #2d9e68)' },
    { id: 'sky-cloud', name: '晴海云白', light: true, preview: 'linear-gradient(90deg, #f2f7fd, #56ccf2 52%, #2f80ed)' },
    { id: 'sakura-milk', name: '初樱奶白', light: true, preview: 'linear-gradient(90deg, #fcf4f7, #ff9ebb 55%, #df648d)' },
    { id: 'lavender-mist', name: '薰衣草雾', light: true, preview: 'linear-gradient(90deg, #f6f4fc, #86b9f7 50%, #7c5ce0)' },
    { id: 'ivory-paper', name: '象牙暖纸', light: true, preview: 'linear-gradient(90deg, #f5f1e8, #e3825f 58%, #cc623d)' },
    { id: 'prism-night', name: '极光棱镜', light: false, preview: 'linear-gradient(90deg, #4ea8de, #a374f7 45%, #f27a92 76%, #f5c35b)' },
    { id: 'amber-ember', name: '琥珀余温', light: false, preview: 'linear-gradient(90deg, #f4c26b, #e68c6e 50%, #cf6a4c)' },
    { id: 'violet-mist', name: '紫雾星辰', light: false, preview: 'linear-gradient(90deg, #62d0f5, #9478f0 52%, #d18cf7)' },
    { id: 'glacier-slate', name: '冰川幽蓝', light: false, preview: 'linear-gradient(90deg, #7ee3fa, #4ab8f0 48%, #2f7ae5)' },
    { id: 'forest', name: '森林苔藓', light: false, preview: 'linear-gradient(90deg, #28332d, #5eb85d 55%, #86db76)' },
    { id: 'sakura', name: '樱花微光', light: false, preview: 'linear-gradient(90deg, #ffd1dc, #f29bb8 55%, #df7a9e)' },
    { id: 'latte', name: '焦糖拿铁', light: false, preview: 'linear-gradient(90deg, #f6cb75, #e0a96d 55%, #b57740)' },
  ];

  function normalizeThemeId(themeId) {
    return UI_THEMES.some((tObj) => tObj.id === themeId) ? themeId : 'forest';
  }

  function applyTheme(themeId) {
    const valid = normalizeThemeId(themeId);
    const themeObj = UI_THEMES.find((tObj) => tObj.id === valid);
    if (valid === 'forest') {
      document.body.removeAttribute('data-theme');
    } else {
      document.body.setAttribute('data-theme', valid);
    }
    document.body.classList.toggle('light-theme', Boolean(themeObj && themeObj.light));
    const bgDeep = getComputedStyle(document.body).getPropertyValue('--bg-deep').trim();
    if (bgDeep) hostAPI.setBgColor(bgDeep);
    syncPillHUD(false);
  }

  function applyDecorFoldState() {
    const foldMap = (saveData && saveData.decorFold) || {};
    document.querySelectorAll('.decor-section[data-decor-sec]').forEach((secEl) => {
      const key = secEl.dataset.decorSec;
      secEl.classList.toggle('collapsed', Boolean(foldMap[key]));
    });
  }

  function renderDecorUI() {
    applyDecorFoldState();
    const curSceneId = saveData.scene || 'greenhouse';
    const curScene = window.PixelCanvas.SCENES.find((s) => s.id === curSceneId) || window.PixelCanvas.SCENES[0];
    if ($('badge-decor-scenes') && curScene) {
      $('badge-decor-scenes').textContent = `${curScene.icon} ${I18n.sceneName(curScene)}`;
    }

    const sceneGrid = $('decor-scene-grid');
    if (sceneGrid) {
      sceneGrid.innerHTML = '';
      window.PixelCanvas.SCENES.forEach((sc) => {
        const sName = I18n.sceneName(sc);
        const card = document.createElement('button');
        card.className = `decor-card ${(saveData.scene || 'greenhouse') === sc.id ? 'active' : ''}`;
        card.innerHTML = `
          <div class="scene-preview-bar" style="background:${sc.preview}"></div>
          <div class="decor-card-top"><span>${sc.icon}</span><span>${escapeHtml(sName)}</span></div>
        `;
        card.addEventListener('click', () => {
          saveData.scene = sc.id;
          persist();
          renderDecorUI();
          syncStage();
          showToast(t('toastSceneSwitched', { icon: sc.icon, name: sName }));
        });
        sceneGrid.appendChild(card);
      });
    }

    const themeGrid = $('decor-theme-grid');
    const activeTheme = normalizeThemeId(saveData.theme);
    const curThemeObj = UI_THEMES.find((th) => th.id === activeTheme) || UI_THEMES[0];
    if ($('badge-decor-themes') && curThemeObj) {
      $('badge-decor-themes').textContent = I18n.themeName(curThemeObj);
    }
    if (themeGrid) {
      themeGrid.innerHTML = '';
      UI_THEMES.forEach((th) => {
        const thName = I18n.themeName(th);
        const btn = document.createElement('button');
        btn.className = `theme-swatch-card ${activeTheme === th.id ? 'active' : ''}`;
        btn.innerHTML = `<div class="theme-dots" style="background:${th.preview}"></div><span>${escapeHtml(thName)}</span>`;
        btn.addEventListener('click', () => {
          saveData.theme = th.id;
          applyTheme(th.id);
          persist();
          renderDecorUI();
          showToast(t('toastThemeSwitched', { name: thName }));
        });
        themeGrid.appendChild(btn);
      });
    }

    const potGrid = $('decor-pot-grid');
    const curPotId = saveData.potStyle || 'auto';
    const curPotObj = window.PixelPlants.POT_OPTIONS.find((p) => p.id === curPotId) || window.PixelPlants.POT_OPTIONS[0];
    if ($('badge-decor-pots') && curPotObj) {
      $('badge-decor-pots').textContent = `${curPotObj.icon} ${I18n.potName(curPotObj)}`;
    }
    if (potGrid) {
      potGrid.innerHTML = '';
      window.PixelPlants.POT_OPTIONS.forEach((po) => {
        const pName = I18n.potName(po);
        const btn = document.createElement('button');
        btn.className = `pot-opt-btn ${(saveData.potStyle || 'auto') === po.id ? 'active' : ''}`;
        btn.textContent = `${po.icon} ${pName}`;
        btn.addEventListener('click', () => {
          saveData.potStyle = po.id;
          persist();
          renderDecorUI();
          syncStage();
          renderGarden();
          showToast(t('toastPotSwitched', { icon: po.icon, name: pName }));
        });
        potGrid.appendChild(btn);
      });
    }

    const compGrid = $('decor-companion-grid');
    const activeCompId = saveData.companion || (saveData.showCat === false ? 'none' : 'orange_cat');
    const curCompObj =
      window.PixelCanvas.COMPANIONS.find((c) => c.id === activeCompId) || window.PixelCanvas.COMPANIONS[0];
    if ($('badge-decor-companions') && curCompObj) {
      $('badge-decor-companions').textContent = `${curCompObj.icon} ${I18n.companionName(curCompObj)}`;
    }
    if (compGrid) {
      compGrid.innerHTML = '';
      window.PixelCanvas.COMPANIONS.forEach((comp) => {
        const cName = I18n.companionName(comp);
        const btn = document.createElement('button');
        btn.className = `comp-card ${activeCompId === comp.id ? 'active' : ''}`;
        btn.innerHTML = `
          <span class="c-icon">${comp.icon}</span>
          <span class="c-name">${escapeHtml(cName)}</span>
        `;
        btn.addEventListener('click', () => {
          saveData.companion = comp.id;
          saveData.showCat = comp.id !== 'none';
          persist();
          renderDecorUI();
          syncStage();
          if (comp.id !== 'none') {
            stageRenderer.petCat();
            if (comp.sfx === 'magic') soundEngine.playMagic();
            else if (comp.sfx === 'bell') soundEngine.playShrineBell();
            else soundEngine.playMeow();
            speakCompanion('pet');
            showToast(t('toastCompActive', { icon: comp.icon, name: cName }));
          } else {
            showToast(t('toastCompRest'));
          }
        });
        compGrid.appendChild(btn);
      });
    }
  }

  // --- Window & UI Wiring ---
  function applyWindowUIState() {
    const mode = windowState.windowMode || (windowState.miniMode ? 'mini' : 'normal');
    windowState.windowMode = mode;
    windowState.miniMode = mode === 'mini';

    document.body.classList.toggle('mini-mode', mode === 'mini');
    document.body.classList.toggle('pill-mode', mode === 'pill');
    document.body.classList.toggle('maximized', Boolean(windowState.maximized && mode === 'normal'));

    $('btn-mini').classList.toggle('active', mode === 'mini');
    $('btn-mini').innerHTML =
      mode === 'mini'
        ? `🪟<span class="btn-label"> ${escapeHtml(t('btnExpand'))}</span>`
        : `🪴<span class="btn-label"> ${escapeHtml(t('btnMini'))}</span>`;
    if ($('btn-pill')) {
      $('btn-pill').classList.toggle('active', mode === 'pill');
    }
    $('btn-pin').classList.toggle('active', windowState.alwaysOnTop);
    if ($('pill-btn-pin')) {
      $('pill-btn-pin').classList.toggle('active', windowState.alwaysOnTop);
    }

    const maxBtn = $('btn-max');
    if (maxBtn) {
      const isMax = Boolean(windowState.maximized);
      maxBtn.title = isMax ? t('tipRestore') : t('tipMax');
      maxBtn.setAttribute('aria-label', maxBtn.title);
      const iconMax = maxBtn.querySelector('.icon-max');
      const iconRestore = maxBtn.querySelector('.icon-restore');
      if (iconMax) iconMax.style.display = isMax ? 'none' : 'block';
      if (iconRestore) iconRestore.style.display = isMax ? 'block' : 'none';
    }
    syncStage();
  }

  function wireEvents() {
    let titlePress = null;
    let lastTitleClick = { time: 0, x: 0, y: 0 };

    $('titlebar').addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      if (e.target.closest('button')) return;

      const now = Date.now();
      const dx = Math.abs(e.screenX - lastTitleClick.x);
      const dy = Math.abs(e.screenY - lastTitleClick.y);

      if (now - lastTitleClick.time < 340 && dx <= 6 && dy <= 6) {
        lastTitleClick = { time: 0, x: 0, y: 0 };
        titlePress = null;
        if (windowState.windowMode !== 'normal') {
          setAppWindowMode('normal');
        } else {
          hostAPI.toggleMaximize();
        }
        return;
      }

      lastTitleClick = { time: now, x: e.screenX, y: e.screenY };
      titlePress = { x: e.screenX, y: e.screenY, started: false };
    });

    window.addEventListener('mousemove', (e) => {
      if (!titlePress || titlePress.started) return;
      if ((e.buttons & 1) === 0) {
        titlePress = null;
        return;
      }
      if (Math.abs(e.screenX - titlePress.x) > 4 || Math.abs(e.screenY - titlePress.y) > 4) {
        titlePress.started = true;
        lastTitleClick = { time: 0, x: 0, y: 0 };
        hostAPI.startDrag();
      }
    });

    window.addEventListener('mouseup', () => {
      titlePress = null;
    });

    document.querySelectorAll('.resize-edge').forEach((edgeEl) => {
      edgeEl.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        hostAPI.startResize(edgeEl.dataset.edge);
      });
    });

    const setAppWindowMode = (mode) => {
      windowState.windowMode = mode;
      windowState.miniMode = mode === 'mini';
      hostAPI.setWindowMode(mode);
      applyWindowUIState();
    };

    $('btn-mini').addEventListener('click', () => {
      setAppWindowMode(windowState.windowMode === 'mini' ? 'normal' : 'mini');
    });

    $('btn-pill').addEventListener('click', () => {
      setAppWindowMode(windowState.windowMode === 'pill' ? 'normal' : 'pill');
    });

    // Pill Widget drag & controls (fallback DOM pill)
    const pillWidgetEl = $('pill-widget');
    let pillPress = null;
    let lastPillClick = { time: 0, x: 0, y: 0 };
    pillWidgetEl.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      if (e.target.closest('button')) return;
      const now = Date.now();
      const dx = Math.abs(e.screenX - lastPillClick.x);
      const dy = Math.abs(e.screenY - lastPillClick.y);
      if (now - lastPillClick.time < 340 && dx <= 6 && dy <= 6) {
        lastPillClick = { time: 0, x: 0, y: 0 };
        pillPress = null;
        setAppWindowMode('normal');
        return;
      }
      lastPillClick = { time: now, x: e.screenX, y: e.screenY };
      pillPress = { x: e.screenX, y: e.screenY, started: false };
    });

    window.addEventListener('mousemove', (e) => {
      if (!pillPress || pillPress.started) return;
      if ((e.buttons & 1) === 0) {
        pillPress = null;
        return;
      }
      if (Math.abs(e.screenX - pillPress.x) > 4 || Math.abs(e.screenY - pillPress.y) > 4) {
        pillPress.started = true;
        lastPillClick = { time: 0, x: 0, y: 0 };
        hostAPI.startDrag();
      }
    });

    window.addEventListener('mouseup', () => {
      pillPress = null;
    });

    $('pill-avatar-btn').addEventListener('click', () => {
      const comp = getActiveCompanion();
      if (comp.id !== 'none') {
        stageRenderer.petCat();
        if (comp.sfx === 'magic') soundEngine.playMagic();
        else if (comp.sfx === 'bell') soundEngine.playShrineBell();
        else soundEngine.playMeow();
      } else {
        soundEngine.playWater();
      }
    });

    $('pill-btn-play').addEventListener('click', startOrPauseTimer);
    $('pill-btn-pin').addEventListener('click', () => {
      windowState.alwaysOnTop = !windowState.alwaysOnTop;
      hostAPI.setPin(windowState.alwaysOnTop);
      applyWindowUIState();
    });
    $('pill-btn-mini').addEventListener('click', () => setAppWindowMode('mini'));
    $('pill-btn-expand').addEventListener('click', () => setAppWindowMode('normal'));

    $('btn-pin').addEventListener('click', () => {
      windowState.alwaysOnTop = !windowState.alwaysOnTop;
      hostAPI.setPin(windowState.alwaysOnTop);
      applyWindowUIState();
      showToast(windowState.alwaysOnTop ? t('toastPinned') : t('toastUnpinned'));
    });

    $('btn-min').addEventListener('click', () => hostAPI.minimize());
    $('btn-max').addEventListener('click', () => hostAPI.toggleMaximize());
    $('btn-close').addEventListener('click', () => hostAPI.hideToTray());

    hostAPI.onTrayAction((action) => {
      if (action.type === 'window-mode-changed') {
        windowState.windowMode = action.value || 'normal';
        windowState.miniMode = windowState.windowMode === 'mini';
        applyWindowUIState();
      } else if (action.type === 'mini-mode-changed') {
        windowState.windowMode = action.value ? 'mini' : 'normal';
        windowState.miniMode = Boolean(action.value);
        applyWindowUIState();
      } else if (action.type === 'pin-changed') {
        windowState.alwaysOnTop = Boolean(action.value);
        applyWindowUIState();
      } else if (action.type === 'maximized-changed') {
        windowState.maximized = Boolean(action.value);
        applyWindowUIState();
      } else if (action.type === 'resizing') {
        const isResizing = Boolean(action.value);
        document.body.classList.toggle('resizing', isResizing);
        if (stageRenderer && stageRenderer.setResizing) {
          stageRenderer.setResizing(isResizing);
        }
      } else if (action.type === 'visibility-changed') {
        if (stageRenderer && stageRenderer.setVisible) {
          stageRenderer.setVisible(Boolean(action.value));
        }
      } else if (action.type === 'toggle-timer') {
        startOrPauseTimer();
      } else if (action.type === 'pill-scale-changed') {
        const sc = Math.max(0.75, Math.min(1.5, Number(action.value) || 1.0));
        saveData.pillScale = Math.round(sc * 100) / 100;
        persist();
      } else if (action.type === 'pet-companion') {
        const comp = getActiveCompanion();
        if (comp.id !== 'none') {
          if (comp.sfx === 'magic') soundEngine.playMagic();
          else if (comp.sfx === 'bell') soundEngine.playShrineBell();
          else soundEngine.playMeow();
        } else {
          soundEngine.playWater();
        }
      }
    });

    // Quick cycle scene button
    $('btn-cycle-scene').addEventListener('click', () => {
      const list = window.PixelCanvas.SCENES;
      const curIdx = list.findIndex((s) => s.id === (saveData.scene || 'greenhouse'));
      const next = list[(curIdx + 1) % list.length];
      saveData.scene = next.id;
      persist();
      renderDecorUI();
      syncStage();
      showToast(t('toastSceneSwitched', { icon: next.icon, name: I18n.sceneName(next) }));
    });

    // Collapsible sections inside Decor Studio
    document.querySelectorAll('.decor-section[data-decor-sec]').forEach((secEl) => {
      const bar = secEl.querySelector('.decor-fold-bar');
      if (!bar) return;
      const toggleSection = () => {
        const key = secEl.dataset.decorSec;
        if (!saveData.decorFold || typeof saveData.decorFold !== 'object') {
          saveData.decorFold = {};
        }
        saveData.decorFold[key] = !saveData.decorFold[key];
        secEl.classList.toggle('collapsed', Boolean(saveData.decorFold[key]));
        persist();
      };
      bar.addEventListener('click', (e) => {
        if (e.target.closest('.help-dot')) return;
        toggleSection();
      });
      bar.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleSection();
        }
      });
    });

    // Click Focus Quote bar to rotate to another uplifting quote
    if ($('focus-quote-bar')) {
      $('focus-quote-bar').addEventListener('click', () => renderFocusQuote(true));
    }

    // Interact with Easter-egg cameos & companion on canvas
    const stageCanvasEl = $('stage-canvas');
    stageCanvasEl.addEventListener('mousemove', (e) => {
      if (!stageRenderer) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      const interactive = stageRenderer.hitTestCameo(nx, ny) || stageRenderer.hitTestCat(nx, ny);
      stageCanvasEl.style.cursor = interactive ? 'pointer' : 'default';
    });

    stageCanvasEl.addEventListener('click', (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      if (stageRenderer && stageRenderer.hitTestCameo(nx, ny)) {
        const cameoType = stageRenderer.catchCameo();
        if (cameoType) {
          const prevLvl = window.PixelPlants.getLevelInfo(computeEffectiveExp()).current.level;
          saveData.exp = computeEffectiveExp() + 15;
          const nextLvlInfo = window.PixelPlants.getLevelInfo(saveData.exp);
          persist();
          renderStatsAndAlmanac();
          if (cameoType === 'lantern') soundEngine.playShrineBell();
          else soundEngine.playMagic();
          const wishes = t('cameoWishes');
          const wish = Array.isArray(wishes) ? wishes[Math.floor(Math.random() * wishes.length)] : '';
          const msgKey =
            cameoType === 'lantern'
              ? 'cameoLantern'
              : cameoType === 'butterfly'
              ? 'cameoButterfly'
              : 'cameoMeteor';
          if (nextLvlInfo.current.level > prevLvl) {
            showToast(
              t('toastLevelUp', {
                lv: nextLvlInfo.current.level,
                icon: nextLvlInfo.current.icon,
                title: I18n.levelTitle(nextLvlInfo.current.level, nextLvlInfo.current.title),
              })
            );
          } else {
            showToast(t(msgKey, { wish }));
          }
          return;
        }
      }
      if (stageRenderer && stageRenderer.hitTestCat(nx, ny)) {
        const comp = getActiveCompanion();
        stageRenderer.petCat();
        if (comp.sfx === 'magic') soundEngine.playMagic();
        else if (comp.sfx === 'bell') soundEngine.playShrineBell();
        else soundEngine.playMeow();
        speakCompanion('pet');
      }
    });

    // Water button with random 3~5s growth boost & playful overwatering cooldown
    $('btn-water-stage').addEventListener('click', () => {
      const now = Date.now();
      if (now < stageWaterState.cooldownUntil) {
        const left = Math.ceil((stageWaterState.cooldownUntil - now) / 1000);
        showToast(t('toastWaterWait', { s: left }));
        return;
      }

      stageWaterState.recentClicks = stageWaterState.recentClicks.filter((ts) => now - ts < 20000);
      stageWaterState.recentClicks.push(now);
      const count = stageWaterState.recentClicks.length;

      if (count <= 2) {
        soundEngine.playWater();
        stageRenderer.spawnBurst('heart', 10);

        if (timer.mode === 'focus' && timer.running && timer.endTimestamp && !timer.bloomedPlant) {
          const maxBoostSec = Math.max(2, Math.floor(timer.totalSec * 0.1));
          const remainingBudget = maxBoostSec - (timer.waterBoostUsedSec || 0);
          const stepSec = timer.totalSec < 60 ? 1 : 3 + Math.floor(Math.random() * 3);
          const actualBoost = Math.min(stepSec, remainingBudget);

          if (actualBoost > 0) {
            timer.waterBoostUsedSec = (timer.waterBoostUsedSec || 0) + actualBoost;
            timer.endTimestamp -= actualBoost * 1000;
            stageRenderer.spawnFloatText(`-${actualBoost}s`, '#9ef59b');
            onTick();
            showToast(
              t('toastWaterBoost', {
                s: actualBoost,
                used: timer.waterBoostUsedSec,
                max: maxBoostSec,
              })
            );
          } else {
            showToast(t('toastWaterMax', { max: maxBoostSec }));
          }
        } else if (timer.mode === 'focus' && !timer.running) {
          showToast(t('toastWaterIdle'));
        } else {
          showToast(t('toastWaterBreak'));
        }
      } else if (count <= 4) {
        soundEngine.playWater();
        stageRenderer.spawnBurst('drop', 10);
        showToast(t('toastWaterFull'));
      } else {
        stageWaterState.recentClicks = [];
        stageWaterState.cooldownUntil = now + 12000;
        soundEngine.playWither();
        stageRenderer.spawnBurst('drop', 18);
        syncStage();
        updateWaterButtonUI();
        if (stageWaterState.cooldownTimer) clearInterval(stageWaterState.cooldownTimer);
        stageWaterState.cooldownTimer = setInterval(updateWaterButtonUI, 500);
        showToast(t('toastWaterSoaked'));
      }
    });

    // Presets
    $('preset-chips').addEventListener('click', (e) => {
      const delTimer = e.target.closest('[data-del-timer]');
      if (delTimer) {
        e.stopPropagation();
        const delId = delTimer.dataset.delTimer;
        saveData.customTimerPresets = (saveData.customTimerPresets || []).filter((x) => x.id !== delId);
        persist();
        renderTimerPresets();
        showToast(t('toastTimerDeleted'));
        return;
      }

      const btn = e.target.closest('.chip');
      if (!btn) return;
      const mode = btn.dataset.mode;
      const sec = Number(btn.dataset.sec);

      if (mode === 'custom') {
        $('cycle-config-row').classList.remove('show');
        $('custom-time-row').classList.toggle('show');
        return;
      }

      if (mode === 'cycle') {
        $('custom-time-row').classList.remove('show');
        $('cycle-config-row').classList.toggle('show');
        return;
      }

      if (timer.running) {
        showToast(t('toastPauseFirst'));
        return;
      }

      $('custom-time-row').classList.remove('show');
      $('cycle-config-row').classList.remove('show');
      document.querySelectorAll('#preset-chips .chip').forEach((c) => c.classList.remove('active'));
      btn.classList.add('active');
      selectPreset(mode, sec);
    });

    $('btn-start-cycle').addEventListener('click', launchCycleFromInputs);
    $('btn-stop-cycle').addEventListener('click', () => stopCycle(false));

    $('btn-apply-custom').addEventListener('click', () => {
      const mode = $('custom-mode-select').value === 'break' ? 'break' : 'focus';
      const mins = Math.max(1, Math.min(180, Number($('custom-min-input').value) || 25));
      $('custom-min-input').value = String(mins);
      document.querySelectorAll('#preset-chips .chip').forEach((c) => c.classList.remove('active'));
      document.querySelector('#preset-chips [data-mode="custom"]').classList.add('active');
      selectPreset(mode, mins * 60);
      showToast(t('toastTimerApplied', { mode: mode === 'break' ? t('optBreak') : t('optFocus'), m: mins }));
    });

    $('btn-save-timer-preset').addEventListener('click', () => {
      const mode = $('custom-mode-select').value === 'break' ? 'break' : 'focus';
      const mins = Math.max(1, Math.min(180, Number($('custom-min-input').value) || 25));
      const sec = mins * 60;
      const rawName = ($('custom-name-input').value || '').trim();
      const name = rawName || `${mode === 'break' ? t('optBreak') : t('optFocus')} ${mins}m`;

      const builtInTimers = [
        { name: '专注 25m', mode: 'focus', sec: 1500 },
        { name: '深度 50m', mode: 'focus', sec: 3000 },
        { name: '短休 5m', mode: 'break', sec: 300 },
        { name: '长休 15m', mode: 'break', sec: 900 },
        { name: '10s试种', mode: 'focus', sec: 10 },
      ];
      const existingTimers = [...builtInTimers, ...(saveData.customTimerPresets || [])];
      const normName = name.toLowerCase();
      const isDuplicate = existingTimers.some(
        (item) =>
          (item.name || '').trim().toLowerCase() === normName ||
          (item.mode === mode && Number(item.sec) === sec)
      );
      if (isDuplicate) return;

      const entry = { id: `tp-${Date.now()}`, name, mode, sec };
      saveData.customTimerPresets = [...(saveData.customTimerPresets || []), entry];
      persist();
      renderTimerPresets();

      $('custom-name-input').value = '';
      $('custom-time-row').classList.remove('show');
      if (!timer.running) {
        document.querySelectorAll('#preset-chips .chip').forEach((c) => c.classList.remove('active'));
        const chip = document.querySelector(`[data-custom-timer-id="${entry.id}"]`);
        if (chip) chip.classList.add('active');
        selectPreset(entry.mode, entry.sec);
      }
      showToast(t('toastTimerSaved', { name: entry.name }));
    });

    // Backdrop-safe modal close helper
    const bindBackdropClose = (modalEl) => {
      let downOnBackdrop = false;
      modalEl.addEventListener('mousedown', (e) => {
        downOnBackdrop = e.target === modalEl;
      });
      modalEl.addEventListener('click', (e) => {
        if (downOnBackdrop && e.target === modalEl) {
          modalEl.classList.remove('open');
        }
        downOnBackdrop = false;
      });
    };

    // Save custom soundscape preset modal
    $('btn-open-save-sound-preset').addEventListener('click', openSaveSoundPresetModal);
    $('sound-preset-cancel').addEventListener('click', () => $('sound-preset-modal').classList.remove('open'));
    bindBackdropClose($('sound-preset-modal'));

    $('sound-icon-picker').addEventListener('click', (e) => {
      const opt = e.target.closest('.icon-opt');
      if (!opt) return;
      selectedSoundPresetIcon = opt.dataset.icon;
      document.querySelectorAll('#sound-icon-picker .icon-opt').forEach((b) => b.classList.remove('active'));
      opt.classList.add('active');
    });

    const isSameSoundMix = (a, b) =>
      window.PixelAudio.CHANNELS.every(
        (ch) => Math.round(((a && a[ch.id]) || 0) * 100) === Math.round(((b && b[ch.id]) || 0) * 100)
      );

    const saveCustomSoundPreset = () => {
      const nextIdx = (saveData.customSoundPresets ? saveData.customSoundPresets.length : 0) + 1;
      const fallbackName = I18n.getLang() === 'en' ? `My Mix ${nextIdx}` : `我的氛围 ${nextIdx}`;
      const name = ($('sound-preset-name').value || '').trim() || fallbackName;
      const currentLevels = { ...soundEngine.levels };

      const existingSounds = [...window.PixelAudio.PRESETS, ...(saveData.customSoundPresets || [])];
      const normName = name.toLowerCase();
      const isDuplicate = existingSounds.some(
        (p) =>
          (p.name || '').trim().toLowerCase() === normName ||
          I18n.soundPresetName(p).trim().toLowerCase() === normName ||
          isSameSoundMix(p.levels, currentLevels)
      );
      if (isDuplicate) {
        $('sound-preset-modal').classList.remove('open');
        return;
      }

      const entry = {
        id: `sp-${Date.now()}`,
        name,
        icon: selectedSoundPresetIcon || '🎧',
        levels: currentLevels,
      };
      saveData.customSoundPresets = [...(saveData.customSoundPresets || []), entry];
      activeSoundPresetId = entry.id;
      persist();
      renderSoundPresets(entry.id);
      $('sound-preset-modal').classList.remove('open');
      $('custom-sound-presets-section').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      showToast(t('toastSoundSaved', { icon: entry.icon, name: entry.name }));
    };

    $('sound-preset-save').addEventListener('click', saveCustomSoundPreset);
    $('sound-preset-name').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') saveCustomSoundPreset();
    });

    // Focus Tags
    $('tag-chips').addEventListener('click', (e) => {
      const btn = e.target.closest('.chip');
      if (!btn) return;
      document.querySelectorAll('#tag-chips .chip').forEach((c) => c.classList.remove('active'));
      btn.classList.add('active');
      saveData.selectedTag = btn.dataset.tag;
      persist();
    });

    // Action buttons
    $('btn-start').addEventListener('click', startOrPauseTimer);
    $('btn-reset').addEventListener('click', resetTimer);
    $('btn-abandon').addEventListener('click', () => $('confirm-modal').classList.add('open'));

    $('btn-harvest-next').addEventListener('click', () => {
      $('harvest-banner').classList.remove('show');
      if (timer.autoBreakTimeout) {
        enterAutoBreakNow(false);
        return;
      }
      if (timer.mode === 'break' && timer.running) {
        return;
      }
      const shouldAutoBreak = saveData.autoBreak && timer.mode === 'focus' && !cycle.active;
      timer.bloomedPlant = null;
      if (shouldAutoBreak) {
        enterAutoBreakNow(false);
      } else {
        timer.remainingSec = timer.totalSec;
        timer.waterBoostUsedSec = 0;
        timer.targetPlant =
          timer.totalSec < MIN_FORMAL_FOCUS_SEC
            ? window.PixelPlants.TRIAL_PLANT
            : window.PixelPlants.rollPlantSpecies(timer.totalSec / 60);
        updateTimerUI();
        syncStage();
      }
    });

    // Tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        $(`pane-${target}`).classList.add('active');
      });
    });

    // Clear withered
    $('btn-clear-withered').addEventListener('click', () => {
      saveData.garden = (saveData.garden || []).filter((g) => g.plantId !== 'withered');
      persist();
      renderGarden();
      showToast(t('toastClearedWithered'));
    });

    // Plant detail modal actions
    $('modal-btn-close').addEventListener('click', () => $('plant-modal').classList.remove('open'));
    bindBackdropClose($('plant-modal'));

    $('modal-btn-water').addEventListener('click', () => {
      const entry = (saveData.garden || []).find((g) => g.uid === activeModalPlantUid);
      if (!entry) return;
      const now = Date.now();
      const recent = (modalWaterClicks[entry.uid] || []).filter((ts) => now - ts < 15000);
      if (recent.length >= 3) {
        showToast(t('toastModalWaterLimit'));
        return;
      }
      recent.push(now);
      modalWaterClicks[entry.uid] = recent;
      entry.waterCount = (entry.waterCount || 0) + 1;
      persist();
      soundEngine.playWater();
      openPlantModal(entry);
      showToast(recent.length === 3 ? t('toastModalWaterFull') : t('toastModalWatered'));
    });

    $('modal-btn-delete').addEventListener('click', () => {
      saveData.garden = (saveData.garden || []).filter((g) => g.uid !== activeModalPlantUid);
      persist();
      $('plant-modal').classList.remove('open');
      renderGarden();
      updateHeaderPills();
      showToast(t('toastRemoved'));
    });

    // Confirm abandon modal
    $('confirm-cancel').addEventListener('click', () => $('confirm-modal').classList.remove('open'));
    $('confirm-ok').addEventListener('click', confirmAbandonFocus);
    bindBackdropClose($('confirm-modal'));

    // Settings modal
    let resetConfirmArmed = false;
    let resetArmTimer = null;

    const syncAutoStartUI = (state) => {
      const enabled = Boolean(state && state.enabled);
      const minimized = Boolean(state && state.minimized);
      $('toggle-autostart').checked = enabled;
      $('toggle-autostart-min').checked = minimized;
      $('row-autostart-min').classList.toggle('disabled', !enabled);
    };

    $('btn-settings').addEventListener('click', async () => {
      resetConfirmArmed = false;
      $('btn-reset-garden').textContent = t('btnReset');
      $('setting-daily-goal').value = String(saveData.dailyGoalMin || 60);
      $('toggle-auto-break').checked = Boolean(saveData.autoBreak);
      $('toggle-show-quotes').checked = saveData.showQuotes !== false;
      const st = await hostAPI.getAutoStart();
      syncAutoStartUI(st);
      $('settings-modal').classList.add('open');
    });

    // Live language switch buttons
    $('lang-toggle').addEventListener('click', (e) => {
      const btn = e.target.closest('.lang-btn');
      if (!btn) return;
      const nextLang = btn.dataset.lang;
      if (nextLang === I18n.getLang()) return;
      applyLanguage(nextLang, true);
      persist();
      showToast(nextLang === 'en' ? '🌐 Switched to English' : '🌐 已切换为简体中文');
    });

    $('setting-daily-goal').addEventListener('change', () => {
      const v = Math.max(10, Math.min(600, Number($('setting-daily-goal').value) || 60));
      $('setting-daily-goal').value = String(v);
      saveData.dailyGoalMin = v;
      persist();
      renderStatsAndAlmanac();
      showToast(t('toastGoalUpdated', { m: v }));
    });

    $('toggle-auto-break').addEventListener('change', () => {
      saveData.autoBreak = Boolean($('toggle-auto-break').checked);
      persist();
      showToast(saveData.autoBreak ? t('toastAutoBreakOn') : t('toastAutoBreakOff'));
    });

    $('toggle-show-quotes').addEventListener('change', () => {
      saveData.showQuotes = Boolean($('toggle-show-quotes').checked);
      renderFocusQuote(false);
      persist();
      showToast(saveData.showQuotes ? t('toastQuotesOn') : t('toastQuotesOff'));
    });

    $('settings-btn-close').addEventListener('click', () => $('settings-modal').classList.remove('open'));
    bindBackdropClose($('settings-modal'));

    const applyAutoStart = async () => {
      const enabled = $('toggle-autostart').checked;
      const minimized = $('toggle-autostart-min').checked;
      const res = await hostAPI.setAutoStart(enabled, minimized);
      if (res && res.ok) {
        syncAutoStartUI(res);
        showToast(
          enabled ? (minimized ? t('toastAutoStartMinOn') : t('toastAutoStartOn')) : t('toastAutoStartOff')
        );
      } else {
        const st = await hostAPI.getAutoStart();
        syncAutoStartUI(st);
        showToast(t('toastFail', { err: (res && res.error) || '' }));
      }
    };

    $('toggle-autostart').addEventListener('change', applyAutoStart);
    $('toggle-autostart-min').addEventListener('change', applyAutoStart);

    $('btn-create-shortcut').addEventListener('click', async () => {
      const btn = $('btn-create-shortcut');
      btn.disabled = true;
      btn.textContent = t('btnCreating');
      const res = await hostAPI.createDesktopShortcut();
      btn.disabled = false;
      btn.textContent = t('btnCreateShortcut');
      if (res && res.ok) {
        showToast(t('toastShortcutOk'));
      } else {
        showToast(t('toastFail', { err: (res && res.error) || '' }));
      }
    });

    $('btn-open-app-dir').addEventListener('click', async () => {
      const res = await hostAPI.openPath('app');
      if (res && res.ok) showToast(t('toastOpenAppDir'));
      else showToast(t('toastFail', { err: (res && res.error) || '' }));
    });

    $('btn-open-data-dir').addEventListener('click', async () => {
      const res = await hostAPI.openPath('data');
      if (res && res.ok) showToast(t('toastOpenDataDir'));
      else showToast(t('toastFail', { err: (res && res.error) || '' }));
    });

    $('btn-reset-garden').addEventListener('click', () => {
      const btn = $('btn-reset-garden');
      if (!resetConfirmArmed) {
        resetConfirmArmed = true;
        btn.textContent = t('btnResetConfirm');
        clearTimeout(resetArmTimer);
        resetArmTimer = setTimeout(() => {
          resetConfirmArmed = false;
          btn.textContent = t('btnReset');
        }, 4000);
        return;
      }
      resetConfirmArmed = false;
      clearTimeout(resetArmTimer);
      btn.textContent = t('btnReset');
      saveData.garden = [];
      saveData.discovered = {};
      saveData.dailyMinutes = {};
      saveData.dailyCount = {};
      saveData.totalFocusMinutes = 0;
      saveData.exp = 0;
      persist();
      renderGarden();
      renderStatsAndAlmanac();
      updateHeaderPills();
      showToast(t('toastResetOk'));
    });

    // Viewport-clamped floating tooltip for all "?" help dots
    const tipEl = $('floating-tip');
    document.querySelectorAll('.help-dot').forEach((dot) => {
      dot.addEventListener('mouseenter', () => {
        const text = dot.dataset.tip;
        if (!text) return;
        tipEl.textContent = text;
        tipEl.classList.add('show');
        const rect = dot.getBoundingClientRect();
        const tipRect = tipEl.getBoundingClientRect();
        let top = rect.top - tipRect.height - 6;
        if (top < 46) top = rect.bottom + 6;
        let left = rect.left;
        if (left + tipRect.width > window.innerWidth - 10) {
          left = window.innerWidth - tipRect.width - 10;
        }
        if (left < 10) left = 10;
        tipEl.style.left = `${Math.round(left)}px`;
        tipEl.style.top = `${Math.round(top)}px`;
      });
      dot.addEventListener('mouseleave', () => {
        tipEl.classList.remove('show');
      });
    });

    document.addEventListener('visibilitychange', () => {
      if (stageRenderer && stageRenderer.setVisible) {
        stageRenderer.setVisible(!document.hidden);
      }
    });

    // Keyboard shortcuts (Esc: close modal, Space: start/pause, M: mute, W: water, S: scene, P: pin)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const openModals = document.querySelectorAll('.modal-backdrop.open');
        if (openModals.length > 0) {
          e.preventDefault();
          openModals.forEach((m) => m.classList.remove('open'));
          return;
        }
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) {
        return;
      }
      // Don't fire global shortcuts while any modal dialog is open
      if (document.querySelector('.modal-backdrop.open')) return;

      const key = (e.key || '').toLowerCase();
      if (e.code === 'Space') {
        // Avoid double-triggering if user focused a button or fold bar with Space
        if (tag === 'BUTTON' || (e.target && e.target.getAttribute && e.target.getAttribute('role') === 'button')) {
          return;
        }
        e.preventDefault();
        startOrPauseTimer();
      } else if (key === 'm') {
        e.preventDefault();
        soundEngine.setMuted(!soundEngine.muted);
        updateMuteButtons();
        showToast(soundEngine.muted ? t('toastMuted') : t('toastUnmuted'));
      } else if (key === 'w') {
        e.preventDefault();
        if ($('btn-water-stage')) $('btn-water-stage').click();
      } else if (key === 's') {
        e.preventDefault();
        if ($('btn-cycle-scene')) $('btn-cycle-scene').click();
      } else if (key === 'p') {
        e.preventDefault();
        if ($('btn-pin')) $('btn-pin').click();
      }
    });
  }

  // --- Bootstrap ---
  async function boot() {
    await initHostBridge();

    const loaded = await hostAPI.loadData();
    if (loaded && typeof loaded === 'object') {
      saveData = Object.assign(createDefaultData(), loaded);
    }

    windowState = await hostAPI.getWindowState();

    if (saveData.selectedTag) {
      document.querySelectorAll('#tag-chips .chip').forEach((c) => {
        c.classList.toggle('active', c.dataset.tag === saveData.selectedTag);
      });
    }

    if (saveData.cycleConfig) {
      $('cycle-focus-min').value = String(saveData.cycleConfig.focusMin || 25);
      $('cycle-break-min').value = String(saveData.cycleConfig.breakMin || 5);
      $('cycle-rounds-select').value = String(
        saveData.cycleConfig.rounds !== undefined ? saveData.cycleConfig.rounds : 4
      );
      $('cycle-auto-next').checked = saveData.cycleConfig.autoNext !== false;
    }

    applyTheme(saveData.theme || 'forest');
    stageRenderer = new window.PixelCanvas.GardenStageRenderer($('stage-canvas'));
    stageRenderer.attachPillCanvas($('pill-avatar-canvas'));
    stageRenderer.start();

    if (typeof saveData.masterVolume === 'number') {
      soundEngine.setMasterVolume(saveData.masterVolume);
    }
    if (saveData.soundLevels) {
      Object.keys(saveData.soundLevels).forEach((k) => {
        if (k in soundEngine.levels) {
          soundEngine.setChannelLevel(k, saveData.soundLevels[k]);
        }
      });
    }

    wireEvents();
    applyLanguage(saveData.lang || 'zh', true);
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
