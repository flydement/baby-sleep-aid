(function () {
  'use strict';

  /* ======================== Monoline Icons ======================== */
  const PLAY_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8.5 5.8v12.4l10.4-6.2-10.4-6.2z"/></svg>';
  const PAUSE_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="7" y="5.5" width="3.4" height="13" rx="1"/><rect x="13.6" y="5.5" width="3.4" height="13" rx="1"/></svg>';
  const SUN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.2M12 19.8V22M4.93 4.93l1.55 1.55M17.52 17.52l1.55 1.55M2 12h2.2M19.8 12H22M4.93 19.07l1.55-1.55M17.52 6.48l1.55-1.55"/></svg>';
  const DUSK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v2M5.6 5.6l1.4 1.4M18.4 5.6 17 7M3 14h18M7 14a5 5 0 0 1 10 0"/><path d="M5 18h14"/></svg>';

  const TRACK_ICONS = {
    womb: '<svg class="pad-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h4l2-5 4 10 2.5-5H21"/></svg>',
    brown: '<svg class="pad-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><path d="M3 14c2.5-4 5.5-4 8 0s5.5 4 8 0 2-2 2-2"/><path d="M3 9c2.5-3 5.5-3 8 0s5.5 3 8 0" opacity="0.5"/></svg>',
    pink: '<svg class="pad-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><path d="M4 12h16"/><path d="M7 8h10"/><path d="M6 16h12"/></svg>',
    shush: '<svg class="pad-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><path d="M3 12h3"/><path d="M9 12c1.5-3.5 3.5-3.5 5 0s3.5 3.5 5 0"/><path d="M18 12h3" opacity="0.45"/></svg>',
    rain: '<svg class="pad-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><path d="M8 6l-1 4"/><path d="M14 5l-1 4"/><path d="M19 8l-1 4"/><path d="M6 15l-1 4"/><path d="M12 13l-1 4"/><path d="M17 16l-1 3"/></svg>',
    ocean: '<svg class="pad-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><path d="M2 10c2.2 0 2.8-2 5-2s2.8 2 5 2 2.8-2 5-2 2.8 2 5 2"/><path d="M2 16c2.2 0 2.8-2 5-2s2.8 2 5 2 2.8-2 5-2 2.8 2 5 2"/></svg>',
    musicbox: '<svg class="pad-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l10-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>',
    lullaby: '<svg class="pad-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 6v7"/><path d="M12 6v7"/><path d="M16 6v7"/></svg>'
  };

  /* ======================== Content Module Resolution ======================== */
  const contentModule = window.XiaomianContent || {};
  const AGE_PRESETS = Array.isArray(contentModule.AGE_PRESETS) ? contentModule.AGE_PRESETS : [];
  const TRACKS = Array.isArray(contentModule.TRACKS) ? contentModule.TRACKS : [];
  const SCENE_RECIPES = Array.isArray(contentModule.SCENE_RECIPES) ? contentModule.SCENE_RECIPES : [];
  const SLEEP_FAQ = Array.isArray(contentModule.SLEEP_FAQ) ? contentModule.SLEEP_FAQ : [];
  const TAPER_STEPS = Array.isArray(contentModule.TAPER_STEPS) && contentModule.TAPER_STEPS.length
    ? contentModule.TAPER_STEPS
    : [{ days: 0, volumeFactor: 1, minutes: 45, label: '第 1 步 · 原音量 · 45 分钟' }];

  /* ======================== Audio Engine Resolution ======================== */
  const AudioEngineClass = window.XiaomianAudio && window.XiaomianAudio.BabyAudioEngine;
  const audio = AudioEngineClass ? new AudioEngineClass() : {
    unlock: () => Promise.resolve(),
    ensureContext: () => Promise.resolve(),
    setMasterVolume: () => {},
    setFadeMultiplier: () => {},
    setToneWarmth: () => {},
    setCalmBoost: () => {},
    startAllEnabled: () => Promise.resolve(),
    stopAllGentle: () => {},
    startTrack: () => {},
    stopTrack: () => {},
    updateTrackVolume: () => {},
    getEnergyLevel: () => 0,
    getFrequencyBars: (count = 16) => new Array(count).fill(0)
  };

  /* ======================== App State & Persistence ======================== */
  const STORAGE_KEY = 'baby_sleep_aid_saved_presets_v1';
  const SESSION_KEY = 'baby_sleep_aid_session_v2';
  const LOG_KEY = 'baby_sleep_aid_sleep_log_v1';
  const TAPER_KEY = 'baby_sleep_aid_taper_v1';
  const ONBOARD_KEY = 'baby_sleep_aid_onboard_v1';
  const CALM_BOOST_TOTAL_SEC = 180;
  const MAX_PRESETS = 20;
  const MAX_LOG_ENTRIES = 60;
  const PREVIEW_SEC = 8;

  const state = {
    theme: 'mist', // 'mist' | 'dusk'
    toneWarmth: 'standard', // 'standard' | 'deep'
    isPlaying: false,
    currentAgeId: AGE_PRESETS[0] ? AGE_PRESETS[0].id : '0-3m',
    guideAgeId: AGE_PRESETS[0] ? AGE_PRESETS[0].id : '0-3m',
    activeSceneId: null,
    masterVolume: 0.55,
    timerTotalSec: 45 * 60,
    timerRemainSec: 45 * 60,
    fadeDurationSec: 60,
    tracks: {},
    savedPresets: [],
    guideOpen: false,
    nightLightOpen: false,
    nlBrightness: 45,
    nlBreathing: true,
    nlTone: 'amber',
    calmBoostActive: false,
    calmBoostRemainSec: 0,
    calmBoostLevel: 0,
    keepAwake: false,
    endChime: false,
    previewMode: false,
    sleepLog: [],
    sessionStartedAt: 0,
    taper: { active: false, startedAt: 0, baseVolume: 0.55, appliedStep: -1 }
  };

  TRACKS.forEach(t => {
    state.tracks[t.id] = { enabled: false, volume: typeof t.defaultVol === 'number' ? t.defaultVol : 0.5 };
  });

  /* ======================== DOM References ======================== */
  const appRoot = document.getElementById('appRoot');
  const stageCard = document.getElementById('stageCard');
  const metaThemeColor = document.getElementById('metaThemeColor');
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const themeIconWrap = document.getElementById('themeIconWrap');
  const themeLabel = document.getElementById('themeLabel');
  const playToggleBtn = document.getElementById('playToggleBtn');
  const playIcon = document.getElementById('playIcon');
  const countdownDisplay = document.getElementById('countdownDisplay');
  const nowPlayingMix = document.getElementById('nowPlayingMix');
  const countdownSub = document.getElementById('countdownSub');
  const timerProgressBar = document.getElementById('timerProgressBar');
  const calmBoostBtn = document.getElementById('calmBoostBtn');
  const calmBoostLabel = document.getElementById('calmBoostLabel');
  const toneWarmthBtn = document.getElementById('toneWarmthBtn');
  const toneWarmthLabel = document.getElementById('toneWarmthLabel');
  const masterVolSlider = document.getElementById('masterVolSlider');
  const masterVolText = document.getElementById('masterVolText');
  const volumeSafetyNote = document.getElementById('volumeSafetyNote');
  const timerChipGrid = document.getElementById('timerChipGrid');
  const customMinInput = document.getElementById('customMinInput');
  const applyCustomTimerBtn = document.getElementById('applyCustomTimerBtn');
  const extendTimerBtn = document.getElementById('extendTimerBtn');
  const fadeSelect = document.getElementById('fadeSelect');
  const ageGrid = document.getElementById('ageGrid');
  const ageTipBanner = document.getElementById('ageTipBanner');
  const tracksGrid = document.getElementById('tracksGrid');
  const activeTrackCount = document.getElementById('activeTrackCount');
  const sceneStrip = document.getElementById('sceneStrip');
  const sceneStatusMeta = document.getElementById('sceneStatusMeta');
  const presetNameInput = document.getElementById('presetNameInput');
  const savePresetBtn = document.getElementById('savePresetBtn');
  const savedPresetsRow = document.getElementById('savedPresetsRow');
  const resetDefaultBtn = document.getElementById('resetDefaultBtn');
  const openGuideBtn = document.getElementById('openGuideBtn');
  const sleepGuideOverlay = document.getElementById('sleepGuideOverlay');
  const closeGuideBtn = document.getElementById('closeGuideBtn');
  const applyGuideAgeBtn = document.getElementById('applyGuideAgeBtn');
  const guideAgeGrid = document.getElementById('guideAgeGrid');
  const guideBody = document.getElementById('guideBody');
  const openNightLightBtn = document.getElementById('openNightLightBtn');
  const nightLightOverlay = document.getElementById('nightLightOverlay');
  const nightLightGlow = document.getElementById('nightLightGlow');
  const nlWallClock = document.getElementById('nlWallClock');
  const nlTimeDisplay = document.getElementById('nlTimeDisplay');
  const nlAgeLabel = document.getElementById('nlAgeLabel');
  const nlMixLabel = document.getElementById('nlMixLabel');
  const nlStatusLabel = document.getElementById('nlStatusLabel');
  const nlBrightnessSlider = document.getElementById('nlBrightnessSlider');
  const nlPlayToggleBtn = document.getElementById('nlPlayToggleBtn');
  const nlToneToggleBtn = document.getElementById('nlToneToggleBtn');
  const nlBreatheToggleBtn = document.getElementById('nlBreatheToggleBtn');
  const nlExtendTimerBtn = document.getElementById('nlExtendTimerBtn');
  const unlockHoldBtn = document.getElementById('unlockHoldBtn');
  const unlockFill = document.getElementById('unlockFill');
  const waveCanvas = document.getElementById('waveCanvas');
  const toastEl = document.getElementById('toast');
  const keepAwakeToggle = document.getElementById('keepAwakeToggle');
  const endChimeToggle = document.getElementById('endChimeToggle');
  const previewModeBtn = document.getElementById('previewModeBtn');
  const sleepLogList = document.getElementById('sleepLogList');
  const logSummaryMeta = document.getElementById('logSummaryMeta');
  const taperToggleBtn = document.getElementById('taperToggleBtn');
  const taperStatus = document.getElementById('taperStatus');
  const taperCard = document.getElementById('taperCard');
  const clearLogBtn = document.getElementById('clearLogBtn');
  const exportPresetsBtn = document.getElementById('exportPresetsBtn');
  const importPresetsBtn = document.getElementById('importPresetsBtn');
  const importPresetsInput = document.getElementById('importPresetsInput');
  const miniPlayer = document.getElementById('miniPlayer');
  const miniTime = document.getElementById('miniTime');
  const miniMix = document.getElementById('miniMix');
  const miniPlayBtn = document.getElementById('miniPlayBtn');
  const miniPlayIcon = document.getElementById('miniPlayIcon');
  const countdownHint = document.getElementById('countdownHint');
  const resetDefaultLabel = document.getElementById('resetDefaultLabel');
  const onboardOverlay = document.getElementById('onboardOverlay');
  const onboardStepEl = document.getElementById('onboardStep');
  const onboardTitle = document.getElementById('onboardTitle');
  const onboardDesc = document.getElementById('onboardDesc');
  const onboardChoices = document.getElementById('onboardChoices');
  const onboardNextBtn = document.getElementById('onboardNextBtn');
  const onboardSkipBtn = document.getElementById('onboardSkipBtn');

  /* ======================== Helpers & Storage ======================== */
  let toastTimer = null;
  function hideToast() {
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    toastEl.classList.remove('show');
  }

  function showToast(msg) {
    if (state.nightLightOpen) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  function formatTime(sec) {
    if (state.timerTotalSec === 0) return '持续播放';
    const s = Math.max(0, Math.ceil(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    const pad = n => String(n).padStart(2, '0');
    return h > 0 ? `${h}:${pad(m)}:${pad(rem)}` : `${pad(m)}:${pad(rem)}`;
  }

  function formatTimeHtml(sec) {
    if (state.timerTotalSec === 0) return '持续播放';
    return formatTime(sec).replace(/:/g, '<span class="time-colon">:</span>');
  }

  function formatShortDuration(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const rem = String(s % 60).padStart(2, '0');
    return `${m}:${rem}`;
  }

  function formatPctHtml(pct) {
    return `${pct}<span class="pct-unit">%</span>`;
  }

  function getEnabledTracks() {
    return TRACKS.filter(t => state.tracks[t.id] && state.tracks[t.id].enabled);
  }

  function getEnabledCount() {
    return getEnabledTracks().length;
  }

  function syncSliderFill(slider) {
    const min = Number(slider.min) || 0;
    const max = Number(slider.max) || 100;
    const val = Number(slider.value);
    const pct = ((val - min) / (max - min)) * 100;
    slider.style.setProperty('--fill', `${pct}%`);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function loadSavedPresets() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) state.savedPresets = parsed;
      }
    } catch (e) {}
  }

  function persistSavedPresets() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.savedPresets));
    } catch (e) {}
  }

  function persistSession() {
    try {
      const payload = {
        theme: state.theme,
        toneWarmth: state.toneWarmth,
        currentAgeId: state.currentAgeId,
        activeSceneId: state.activeSceneId,
        masterVolume: Number(state.masterVolume.toFixed(2)),
        timerMinutes: state.timerTotalSec === 0 ? 0 : Math.round(state.timerTotalSec / 60),
        fadeDurationSec: state.fadeDurationSec,
        tracks: state.tracks,
        nlBrightness: state.nlBrightness,
        nlBreathing: state.nlBreathing,
        nlTone: state.nlTone,
        keepAwake: state.keepAwake,
        endChime: state.endChime
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
    } catch (e) {}
  }

  function restoreSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return false;
      const s = JSON.parse(raw);
      if (!s || typeof s !== 'object') return false;
      if (s.theme === 'dusk' || s.theme === 'mist') state.theme = s.theme;
      if (s.toneWarmth === 'deep' || s.toneWarmth === 'standard') state.toneWarmth = s.toneWarmth;
      if (AGE_PRESETS.some(p => p.id === s.currentAgeId)) {
        state.currentAgeId = s.currentAgeId;
        state.guideAgeId = s.currentAgeId;
      }
      if (s.activeSceneId && SCENE_RECIPES.some(r => r.id === s.activeSceneId)) {
        state.activeSceneId = s.activeSceneId;
      }
      if (typeof s.masterVolume === 'number') state.masterVolume = Math.max(0, Math.min(1, s.masterVolume));
      if (typeof s.timerMinutes === 'number') {
        const m = Math.max(0, Math.min(240, s.timerMinutes));
        state.timerTotalSec = m * 60;
        state.timerRemainSec = m * 60;
      }
      if ([15, 30, 60, 120].includes(Number(s.fadeDurationSec))) {
        state.fadeDurationSec = Number(s.fadeDurationSec);
        fadeSelect.value = String(state.fadeDurationSec);
      }
      if (typeof s.nlBrightness === 'number') {
        state.nlBrightness = Math.max(15, Math.min(100, s.nlBrightness));
        nlBrightnessSlider.value = String(state.nlBrightness);
      }
      if (typeof s.nlBreathing === 'boolean') state.nlBreathing = s.nlBreathing;
      if (s.nlTone === 'red' || s.nlTone === 'amber') state.nlTone = s.nlTone;
      if (typeof s.keepAwake === 'boolean') state.keepAwake = s.keepAwake;
      if (typeof s.endChime === 'boolean') state.endChime = s.endChime;
      if (s.tracks && typeof s.tracks === 'object') {
        TRACKS.forEach(t => {
          const saved = s.tracks[t.id];
          if (saved && typeof saved === 'object') {
            state.tracks[t.id].enabled = Boolean(saved.enabled);
            if (typeof saved.volume === 'number') {
              state.tracks[t.id].volume = Math.max(0.05, Math.min(1, saved.volume));
            }
          }
        });
        return true;
      }
    } catch (e) {}
    return false;
  }

  /* ======================== System MediaSession & WakeLock ======================== */
  let wakeLockSentinel = null;
  async function syncWakeLock() {
    if (!('wakeLock' in navigator)) return;
    // 播放时默认允许手机自动熄屏：定时结束与淡出已由音频时钟接管，
    // 熄屏后声音依旧准时停止。只有进入夜灯、或手动开启「保持常亮」才锁屏。
    const shouldHold = state.nightLightOpen || (state.isPlaying && state.keepAwake);
    try {
      if (shouldHold && !wakeLockSentinel && document.visibilityState === 'visible') {
        wakeLockSentinel = await navigator.wakeLock.request('screen');
        wakeLockSentinel.addEventListener('release', () => {
          wakeLockSentinel = null;
        });
      } else if (!shouldHold && wakeLockSentinel) {
        await wakeLockSentinel.release();
        wakeLockSentinel = null;
      }
    } catch (e) {}
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      syncWakeLock();
      if (state.nightLightOpen) updateWallClock();
      syncTaperPlan();
      if (state.isPlaying) {
        if (typeof audio.unlock === 'function') {
          audio.unlock().catch(() => {});
        } else if (typeof audio.ensureContext === 'function') {
          audio.ensureContext().catch(() => {});
        }
        // 页面被系统挂起期间音频时钟仍在推进，回到前台后按音频时钟校准
        const remain = typeof audio.getSessionRemaining === 'function' ? audio.getSessionRemaining() : null;
        if (remain !== null && remain !== undefined) {
          state.timerRemainSec = Math.max(0, remain);
          renderTimerUI();
          if (state.timerRemainSec <= 0) {
            pausePlayback(true);
          }
        }
      }
    }
    syncMistHorizonLoop();
  });

  // Handle iOS Safari bfcache restoration (back/forward navigation)
  window.addEventListener('pageshow', (e) => {
    if (e.persisted && state.isPlaying && typeof audio.unlock === 'function') {
      audio.unlock().catch(() => {});
    }
  });

  // One-time passive unlock on first touch/click so iOS Safari/WeChat activates playback audio session early
  const iosGestureUnlock = () => {
    if (typeof audio.unlock === 'function') {
      audio.unlock().catch(() => {});
    }
    window.removeEventListener('touchstart', iosGestureUnlock);
    window.removeEventListener('touchend', iosGestureUnlock);
  };
  window.addEventListener('touchstart', iosGestureUnlock, { passive: true, once: true });
  window.addEventListener('touchend', iosGestureUnlock, { passive: true, once: true });

  function syncMediaSession() {
    if (!('mediaSession' in navigator)) return;
    try {
      const list = getEnabledTracks();
      const mixText = list.length ? list.map(t => t.name).join(' · ') : '婴儿助眠声景';
      const cur = AGE_PRESETS.find(p => p.id === state.currentAgeId);
      if (typeof MediaMetadata !== 'undefined') {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: mixText,
          artist: '小眠',
          album: cur ? `${cur.range} · ${cur.tag}` : '白噪音与摇篮曲'
        });
      }
      navigator.mediaSession.playbackState = state.isPlaying ? 'playing' : 'paused';
    } catch (e) {}
  }

  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.setActionHandler('play', () => { if (!state.isPlaying) togglePlay(); });
      navigator.mediaSession.setActionHandler('pause', () => { if (state.isPlaying) togglePlay(); });
      navigator.mediaSession.setActionHandler('stop', () => { if (state.isPlaying) pausePlayback(false); });
    } catch (e) {}
  }

  /* ======================== Theme & Tone Warmth ======================== */
  function syncThemeUI() {
    document.documentElement.setAttribute('data-theme', state.theme);
    const isDusk = state.theme === 'dusk';
    themeIconWrap.innerHTML = isDusk ? SUN_SVG : DUSK_SVG;
    themeLabel.textContent = isDusk ? '晨雾' : '暮色';
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', state.nightLightOpen ? '#070504' : (isDusk ? '#111917' : '#f2f4f0'));
    }
    if (prefersReduced) drawMistHorizonFrame();
  }

  function setToneWarmth(mode, silent) {
    const next = mode === 'deep' ? 'deep' : 'standard';
    state.toneWarmth = next;
    if (typeof audio.setToneWarmth === 'function') {
      audio.setToneWarmth(next);
    }
    renderToneWarmthUI();
    persistSession();
    if (!silent) {
      showToast(next === 'deep' ? '夜深柔音已开启，高频更温润' : '已恢复标准清透音色');
    }
    if (prefersReduced) drawMistHorizonFrame();
  }

  function renderToneWarmthUI() {
    const isDeep = state.toneWarmth === 'deep';
    toneWarmthBtn.setAttribute('aria-pressed', String(isDeep));
    toneWarmthLabel.textContent = '夜深柔音';
    stageCard.classList.toggle('is-warm-tone', isDeep);
  }

  themeToggleBtn.addEventListener('click', () => {
    state.theme = state.theme === 'mist' ? 'dusk' : 'mist';
    syncThemeUI();
    persistSession();
  });

  toneWarmthBtn.addEventListener('click', () => {
    setToneWarmth(state.toneWarmth === 'deep' ? 'standard' : 'deep', false);
  });

  /* ======================== 3-Minute Soothing Boost (安抚加强) ======================== */
  let calmBoostTimer = null;
  let calmBoostStartMs = 0;

  function computeCalmBoostCurve(elapsedSec, remainSec) {
    if (elapsedSec < 4) {
      return 0.5 * (1 - Math.cos(Math.PI * (elapsedSec / 4)));
    }
    if (remainSec <= 45) {
      return 0.5 * (1 - Math.cos(Math.PI * (Math.max(0, remainSec) / 45)));
    }
    return 1.0;
  }

  function renderCalmBoostUI() {
    calmBoostBtn.setAttribute('aria-pressed', String(state.calmBoostActive));
    if (state.calmBoostActive) {
      calmBoostLabel.textContent = `安抚中 ${formatShortDuration(state.calmBoostRemainSec)}`;
    } else {
      calmBoostLabel.textContent = '安抚加强 · 3 分';
    }
  }

  function stopCalmBoost(silent) {
    if (calmBoostTimer) {
      clearInterval(calmBoostTimer);
      calmBoostTimer = null;
    }
    const wasActive = state.calmBoostActive;
    state.calmBoostActive = false;
    state.calmBoostRemainSec = 0;
    state.calmBoostLevel = 0;
    if (typeof audio.setCalmBoost === 'function') {
      audio.setCalmBoost(0);
    }
    renderCalmBoostUI();
    if (wasActive && !silent) {
      showToast('已结束安抚加强');
    }
  }

  async function toggleCalmBoost() {
    if (state.calmBoostActive) {
      stopCalmBoost(false);
      return;
    }

    // Ensure shush or womb is audible when boost starts
    const hasShush = state.tracks.shush && state.tracks.shush.enabled;
    const hasWomb = state.tracks.womb && state.tracks.womb.enabled;
    if (!hasShush && !hasWomb) {
      const targetId = state.tracks.shush ? 'shush' : (state.tracks.womb ? 'womb' : null);
      if (targetId) {
        state.tracks[targetId].enabled = true;
        state.tracks[targetId].volume = Math.max(state.tracks[targetId].volume || 0.38, 0.38);
        renderTracks();
        persistSession();
        if (state.isPlaying) {
          audio.startTrack(targetId, state.tracks[targetId].volume);
        }
      }
    }

    state.calmBoostActive = true;
    state.calmBoostRemainSec = CALM_BOOST_TOTAL_SEC;
    calmBoostStartMs = performance.now();
    renderCalmBoostUI();

    if (!state.isPlaying) {
      await startPlayback();
    }

    if (calmBoostTimer) clearInterval(calmBoostTimer);
    const tickBoost = () => {
      if (!state.calmBoostActive) return;
      const elapsed = (performance.now() - calmBoostStartMs) / 1000;
      const remain = Math.max(0, CALM_BOOST_TOTAL_SEC - elapsed);
      state.calmBoostRemainSec = remain;

      if (remain <= 0) {
        stopCalmBoost(true);
        showToast('3 分钟安抚加强已柔和回落');
        return;
      }

      const curve = computeCalmBoostCurve(elapsed, remain);
      state.calmBoostLevel = curve;
      if (typeof audio.setCalmBoost === 'function') {
        audio.setCalmBoost(curve);
      }
      renderCalmBoostUI();
    };

    tickBoost();
    calmBoostTimer = setInterval(tickBoost, 200);
    showToast('已开启 3 分钟轻拍安抚加强');
  }

  calmBoostBtn.addEventListener('click', toggleCalmBoost);

  /* ======================== Rendering ======================== */
  function renderNowPlayingSummary() {
    const list = getEnabledTracks();
    const summary = list.length ? list.map(t => t.name).join(' · ') : '';
    if (!list.length) {
      nowPlayingMix.textContent = '尚未开启声景，点按下方声景块即可开启';
      nlMixLabel.textContent = '未开启声景';
    } else {
      nowPlayingMix.textContent = summary;
      nlMixLabel.textContent = summary;
    }
    activeTrackCount.textContent = `点按开关 · 滑动调音（${list.length} / ${TRACKS.length}）`;
    if (miniMix) {
      miniMix.textContent = list.length ? summary : '尚未开启声景';
    }
    syncMediaSession();
  }

  function renderAgePresets() {
    ageGrid.innerHTML = AGE_PRESETS.map(p => {
      const active = state.currentAgeId === p.id;
      return `
        <button
          type="button"
          role="tab"
          class="age-tab"
          aria-selected="${active}"
          aria-controls="mixerSection"
          tabindex="${active ? '0' : '-1'}"
          data-age="${escapeHtml(p.id)}"
        >
          <span class="age-range">${escapeHtml(p.range)}</span>
          <span class="age-stage-name">${escapeHtml(p.tag)}</span>
        </button>
      `;
    }).join('');

    const cur = AGE_PRESETS.find(p => p.id === state.currentAgeId) || AGE_PRESETS[0];
    if (cur) {
      ageTipBanner.textContent = cur.tip;
      nlAgeLabel.textContent = `${cur.range} · ${cur.tag}`;
    }
  }

  function renderScenarioRecipes() {
    if (!sceneStrip) return;
    sceneStrip.innerHTML = SCENE_RECIPES.map(r => {
      const active = state.activeSceneId === r.id;
      const sub = r.subtitle || r.desc || '';
      return `
        <button
          type="button"
          class="scene-tab"
          data-scene="${escapeHtml(r.id)}"
          aria-pressed="${active}"
        >
          <span class="scene-name">${escapeHtml(r.name)}</span>
          <span class="scene-sub">${escapeHtml(sub)}</span>
        </button>
      `;
    }).join('');

    const activeRecipe = SCENE_RECIPES.find(r => r.id === state.activeSceneId);
    if (activeRecipe) {
      const mins = typeof activeRecipe.minutes === 'number' ? activeRecipe.minutes : 45;
      const durText = mins === 0 ? '持续' : `${mins} 分钟`;
      const warmText = activeRecipe.toneWarmth === 'deep' ? ' · 夜深柔音' : '';
      sceneStatusMeta.textContent = `${activeRecipe.name} · ${durText}${warmText}`;
    } else {
      sceneStatusMeta.textContent = '一键匹配声景与柔音';
    }
  }

  function clearActiveScene() {
    if (state.activeSceneId !== null) {
      state.activeSceneId = null;
      renderScenarioRecipes();
    }
  }

  function renderTracks() {
    tracksGrid.innerHTML = TRACKS.map(t => {
      const st = state.tracks[t.id];
      const pct = Math.round(st.volume * 100);
      const iconSvg = TRACK_ICONS[t.id] || TRACK_ICONS.pink;
      const ariaText = t.name + '，' + (st.enabled ? '已开启' : '已关闭') + '，音量 ' + pct + '%';
      return `
        <div class="sound-pad ${st.enabled ? 'enabled' : ''}" data-track-card="${escapeHtml(t.id)}">
          <div class="pad-fill" data-pad-fill="${escapeHtml(t.id)}" style="width:${pct}%"></div>
          <button
            type="button"
            class="pad-toggle"
            data-toggle-track="${escapeHtml(t.id)}"
            aria-pressed="${st.enabled}"
            aria-label="${escapeHtml(ariaText)}"
          >
            <span class="pad-title-wrap">
              ${iconSvg}
              <span class="pad-name">${escapeHtml(t.name)}</span>
            </span>
            <span class="pad-state" data-state-label="${escapeHtml(t.id)}">${st.enabled ? '开' : '关'}</span>
          </button>
          <div class="pad-bottom">
            <span class="pad-cue">${escapeHtml(t.meta)}</span>
            <div class="pad-volume">
              <span class="pad-vol-value" data-vol-label="${escapeHtml(t.id)}">${formatPctHtml(pct)}</span>
              <input
                type="range"
                class="pad-slider ${st.enabled ? '' : 'is-off'}"
                min="5"
                max="100"
                value="${pct}"
                style="--fill: ${((pct - 5) / 95) * 100}%"
                data-vol-track="${escapeHtml(t.id)}"
                aria-label="${escapeHtml(t.name)}音量"
              />
            </div>
          </div>
        </div>
      `;
    }).join('');

    renderNowPlayingSummary();
  }

  function renderTimerUI() {
    const isContinuous = state.timerTotalSec === 0;
    countdownDisplay.classList.toggle('is-text-mode', isContinuous);
    countdownDisplay.innerHTML = formatTimeHtml(state.timerRemainSec);

    // 夜里不用读秒表：一行粗颗粒的「剩余约 X 分钟」更好认
    if (countdownHint) {
      if (isContinuous) {
        countdownHint.textContent = '持续播放 · 手动停止';
      } else {
        const mins = Math.max(1, Math.ceil(state.timerRemainSec / 60));
        countdownHint.textContent = '剩余约 ' + mins + ' 分钟';
      }
    }
    if (miniTime) {
      miniTime.textContent = isContinuous ? '持续播放' : formatTime(state.timerRemainSec);
    }

    nlTimeDisplay.classList.toggle('is-text-mode', isContinuous);
    nlTimeDisplay.innerHTML = isContinuous ? '持续播放' : formatTimeHtml(state.timerRemainSec);

    if (state.isPlaying) {
      document.title = isContinuous ? '播放中 · 小眠' : `${formatTime(state.timerRemainSec)} · 小眠`;
    } else {
      document.title = '小眠';
    }

    if (isContinuous) {
      timerProgressBar.style.transform = 'scaleX(1)';
      countdownSub.textContent = state.isPlaying ? '正在持续安抚，需手动暂停' : '已设为持续播放';
    } else {
      const ratio = Math.max(0, Math.min(1, state.timerRemainSec / state.timerTotalSec));
      timerProgressBar.style.transform = `scaleX(${ratio})`;
      if (state.isPlaying && state.timerRemainSec <= state.fadeDurationSec) {
        countdownSub.textContent = `正在柔和渐弱静音（剩 ${Math.max(1, Math.ceil(state.timerRemainSec))} 秒）`;
      } else {
        countdownSub.textContent = `停止前 ${state.fadeDurationSec} 秒柔和渐弱`;
      }
    }

    const chips = timerChipGrid.querySelectorAll('.t-seg');
    const totalMin = isContinuous ? 0 : Math.round(state.timerTotalSec / 60);
    chips.forEach(c => {
      const m = Number(c.dataset.min);
      const isActive = m === totalMin && state.timerTotalSec % 60 === 0;
      c.setAttribute('aria-pressed', String(isActive));
    });
  }

  function renderPlayState() {
    appRoot.classList.toggle('is-playing', state.isPlaying);
    playIcon.innerHTML = state.isPlaying ? PAUSE_SVG : PLAY_SVG;
    playToggleBtn.setAttribute('aria-label', state.isPlaying ? '暂停播放' : '开始播放');
    if (miniPlayIcon) miniPlayIcon.innerHTML = state.isPlaying ? PAUSE_SVG : PLAY_SVG;
    if (miniPlayBtn) miniPlayBtn.setAttribute('aria-label', state.isPlaying ? '暂停播放' : '开始播放');
    nlStatusLabel.textContent = state.isPlaying ? '播放中 · 夜灯防误触' : '已暂停 · 夜灯防误触';
    resetNlPlayArm();
    syncMediaSession();
    syncWakeLock();
  }

  function renderVolumeSafety() {
    const pct = Math.round(state.masterVolume * 100);
    masterVolSlider.value = String(pct);
    syncSliderFill(masterVolSlider);
    if (pct > 65) {
      masterVolText.classList.add('warn');
      masterVolText.innerHTML = `${formatPctHtml(pct)} · 音量偏高`;
      volumeSafetyNote.classList.add('warn');
      volumeSafetyNote.textContent = '当前音量偏高，为保护婴幼儿听力建议调至 60% 以下，并距小床 1-2 米。';
    } else {
      masterVolText.classList.remove('warn');
      masterVolText.innerHTML = `${formatPctHtml(pct)} · 护耳安全区`;
      volumeSafetyNote.classList.remove('warn');
      volumeSafetyNote.textContent = '建议将手机或音箱放在距婴儿床 1 到 2 米处，音量如轻声细语（<50 分贝）。';
    }
  }

  function renderSavedPresets() {
    if (!state.savedPresets.length) {
      savedPresetsRow.classList.add('empty');
      savedPresetsRow.innerHTML = '<p class="saved-empty">暂无收藏，输入名称后点收藏即可随时调用。</p>';
      return;
    }
    savedPresetsRow.classList.remove('empty');
    savedPresetsRow.innerHTML = state.savedPresets.map(p => {
      const trackCount = Object.keys(p.mix || {}).length;
      const timeText = p.minutes === 0 ? '持续' : `${p.minutes} 分钟`;
      return `
        <div class="saved-row">
          <button type="button" class="saved-apply" data-load-preset="${escapeHtml(p.id)}">
            <span>${escapeHtml(p.name)}</span>
            <span class="saved-info">${trackCount} 轨 · ${timeText}</span>
          </button>
          <button type="button" class="saved-remove" data-del-preset="${escapeHtml(p.id)}" aria-label="删除 ${escapeHtml(p.name)}">移除</button>
        </div>
      `;
    }).join('');
  }

  /* ======================== Pediatric Sleep Guide Drawer ======================== */
  function renderSleepGuide() {
    guideAgeGrid.innerHTML = AGE_PRESETS.map(p => {
      const active = state.guideAgeId === p.id;
      return `
        <button
          type="button"
          role="tab"
          class="age-tab"
          aria-selected="${active}"
          aria-controls="guideBody"
          tabindex="${active ? '0' : '-1'}"
          data-guide-age="${escapeHtml(p.id)}"
        >
          <span class="age-range">${escapeHtml(p.range)}</span>
          <span class="age-stage-name">${escapeHtml(p.tag)}</span>
        </button>
      `;
    }).join('');

    const cur = AGE_PRESETS.find(p => p.id === state.guideAgeId) || AGE_PRESETS[0];
    applyGuideAgeBtn.hidden = !cur || cur.id === state.currentAgeId;

    const g = (cur && cur.guide) || {};
    const wakeWindow = g.wakeWindow || '按月龄观察精神状态，避免过度疲劳';
    const sleepCues = g.sleepCues || '眼神放空、揉眼睛、打哈欠、动作变缓';
    const steps = Array.isArray(g.soothingSteps) ? g.soothingSteps : [];
    const safetyTip = g.safetyTip || '仰卧平躺于坚实床垫，婴儿床内不放置枕头、厚被与毛绒玩具。';

    const stepsHtml = steps.map(step => `<li>${escapeHtml(step)}</li>`).join('');
    const faqHtml = SLEEP_FAQ.map((item, idx) => {
      const q = item.q || item.question || '';
      const a = item.a || item.answer || '';
      return `
        <details class="faq-item" ${idx === 0 ? 'open' : ''}>
          <summary class="faq-q">
            <span>${escapeHtml(q)}</span>
            <span class="faq-marker" aria-hidden="true">+</span>
          </summary>
          <p class="faq-a">${escapeHtml(a)}</p>
        </details>
      `;
    }).join('');

    const mixNames = cur && cur.mix
      ? TRACKS.filter(t => cur.mix[t.id] !== undefined).map(t => t.name).join(' · ')
      : '';
    const mixDur = cur && typeof cur.defaultMinutes === 'number'
      ? (cur.defaultMinutes === 0 ? '持续播放' : `默认定时 ${cur.defaultMinutes} 分钟`)
      : '';

    guideBody.innerHTML = `
      ${mixNames ? `
        <div class="guide-mix-preview">
          <span class="guide-mix-tracks">推荐声景：${escapeHtml(mixNames)}</span>
          <span class="guide-mix-dur">${escapeHtml(mixDur)}</span>
        </div>
      ` : ''}
      <div class="guide-metrics">
        <div class="guide-metric-item">
          <span class="guide-label">推荐清醒间隔</span>
          <p class="guide-value">${escapeHtml(wakeWindow)}</p>
        </div>
        <div class="guide-metric-item">
          <span class="guide-label">入睡犯困信号</span>
          <p class="guide-value">${escapeHtml(sleepCues)}</p>
        </div>
      </div>
      <div class="guide-block">
        <span class="guide-label">哄睡三步建议</span>
        <ol class="guide-steps">${stepsHtml}</ol>
      </div>
      <div class="guide-block">
        <span class="guide-label">安全睡眠环境</span>
        <p class="guide-safety-text">${escapeHtml(safetyTip)}</p>
      </div>
      <div class="guide-faq-section">
        <h3 class="guide-faq-title">常见疑问</h3>
        <div class="faq-list">${faqHtml}</div>
      </div>
    `;
  }

  function openSleepGuide() {
    state.guideOpen = true;
    state.guideAgeId = state.currentAgeId;
    renderSleepGuide();
    sleepGuideOverlay.classList.add('open');
    sleepGuideOverlay.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    closeGuideBtn.focus();
  }

  function closeSleepGuide() {
    if (!state.guideOpen) return;
    state.guideOpen = false;
    sleepGuideOverlay.classList.remove('open');
    sleepGuideOverlay.setAttribute('aria-hidden', 'true');
    if (!state.nightLightOpen) {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
    openGuideBtn.focus();
  }

  openGuideBtn.addEventListener('click', openSleepGuide);
  closeGuideBtn.addEventListener('click', closeSleepGuide);

  sleepGuideOverlay.addEventListener('click', e => {
    if (e.target === sleepGuideOverlay) {
      closeSleepGuide();
    }
  });

  guideAgeGrid.addEventListener('click', e => {
    const tab = e.target.closest('[data-guide-age]');
    if (!tab) return;
    state.guideAgeId = tab.dataset.guideAge;
    renderSleepGuide();
  });

  guideAgeGrid.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const curIdx = AGE_PRESETS.findIndex(p => p.id === state.guideAgeId);
    let nextIdx = curIdx;
    if (e.key === 'ArrowRight') nextIdx = (curIdx + 1) % AGE_PRESETS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (curIdx - 1 + AGE_PRESETS.length) % AGE_PRESETS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = AGE_PRESETS.length - 1;
    state.guideAgeId = AGE_PRESETS[nextIdx].id;
    renderSleepGuide();
    const targetTab = guideAgeGrid.querySelector(`[data-guide-age="${state.guideAgeId}"]`);
    if (targetTab) targetTab.focus();
  });

  applyGuideAgeBtn.addEventListener('click', () => {
    applyAgePreset(state.guideAgeId, false);
    renderSleepGuide();
  });

  /* ======================== Core Audio & Preset Logic ======================== */
  function syncRunningAudioTracks() {
    if (!state.isPlaying) return;
    TRACKS.forEach(t => {
      if (state.tracks[t.id].enabled) {
        audio.startTrack(t.id, state.tracks[t.id].volume);
      } else {
        audio.stopTrack(t.id);
      }
    });
  }

  function applyAgePreset(ageId, silentToast) {
    const preset = AGE_PRESETS.find(p => p.id === ageId);
    if (!preset) return;
    state.currentAgeId = preset.id;
    state.activeSceneId = null;

    TRACKS.forEach(t => {
      if (preset.mix && preset.mix[t.id] !== undefined) {
        state.tracks[t.id].enabled = true;
        state.tracks[t.id].volume = preset.mix[t.id];
      } else {
        state.tracks[t.id].enabled = false;
      }
    });

    setTimerMinutes(preset.defaultMinutes, true);
    renderAgePresets();
    renderScenarioRecipes();
    renderTracks();
    persistSession();
    syncRunningAudioTracks();
    renderPlayState();
    if (!silentToast) showToast(`已切换至 ${preset.range}（${preset.tag}）`);
  }

  function applyScenarioRecipe(sceneId) {
    const recipe = SCENE_RECIPES.find(r => r.id === sceneId);
    if (!recipe) return;
    state.activeSceneId = recipe.id;

    TRACKS.forEach(t => {
      if (recipe.mix && recipe.mix[t.id] !== undefined) {
        state.tracks[t.id].enabled = true;
        state.tracks[t.id].volume = recipe.mix[t.id];
      } else {
        state.tracks[t.id].enabled = false;
      }
    });

    const mins = typeof recipe.minutes === 'number' ? recipe.minutes : 45;
    setTimerMinutes(mins, true);
    setToneWarmth(recipe.toneWarmth === 'deep' ? 'deep' : 'standard', true);
    renderScenarioRecipes();
    renderTracks();
    persistSession();
    syncRunningAudioTracks();
    renderPlayState();
    showToast(`已切换场景「${recipe.name}」`);
  }

  /**
   * 把当前剩余时间同步给音频时钟。
   * 结束时间写在采样时钟上，因此页面被挂起（息屏 / 切后台）也必定准时淡出静音。
   */
  function syncAudioSession() {
    if (!state.isPlaying) return;
    if (typeof audio.updateSession !== 'function') return;
    // 以状态里的剩余时间为准（用户刚改过时它才是新的），再写回音频时钟
    const remain = Math.max(0, state.timerRemainSec);
    audio.updateSession(state.timerTotalSec > 0 ? remain : 0, state.fadeDurationSec);
  }

  function setTimerMinutes(minutes, silent) {
    const m = Math.max(0, Math.min(240, Number(minutes) || 0));
    // 改动时长时保留已经播出的部分：点「45 分」不应该让正在进行的计时归零重来
    const elapsed = state.timerTotalSec > 0
      ? Math.max(0, state.timerTotalSec - state.timerRemainSec)
      : 0;
    state.timerTotalSec = m * 60;
    if (m === 0) {
      state.timerRemainSec = 0;
    } else {
      state.timerRemainSec = Math.max(0, state.timerTotalSec - elapsed);
      // 新时长比已播时间还短时，直接从头开始新一轮
      if (state.timerRemainSec <= 0) state.timerRemainSec = state.timerTotalSec;
    }
    if (state.isPlaying) {
      syncAudioSession();
    }
    renderTimerUI();
    persistSession();
    if (!silent) {
      showToast(m === 0 ? '已设为持续播放' : `已定时 ${m} 分钟`);
    }
  }

  function extendTimerByTenMinutes() {
    if (state.timerTotalSec === 0) {
      showToast('当前为持续播放，无需延长');
      return;
    }
    const maxSec = 240 * 60;
    const elapsed = Math.max(0, state.timerTotalSec - state.timerRemainSec);
    state.timerTotalSec = Math.min(maxSec, state.timerTotalSec + 600);
    state.timerRemainSec = Math.max(0, state.timerTotalSec - elapsed);
    if (state.isPlaying) {
      syncAudioSession();
    }
    renderTimerUI();
    persistSession();
    showToast('已延长 10 分钟');
  }

  let playSessionToken = 0;
  async function startPlayback() {
    if (state.isPlaying) return;
    if (getEnabledCount() === 0 && state.tracks.brown) {
      state.tracks.brown.enabled = true;
      renderTracks();
      persistSession();
    }
    if (state.timerTotalSec > 0 && state.timerRemainSec <= 0) {
      state.timerRemainSec = state.timerTotalSec;
    }
    state.isPlaying = true;
    state.sessionStartedAt = Date.now();
    const myToken = ++playSessionToken;
    renderPlayState();
    renderTimerUI();

    if (typeof audio.setToneWarmth === 'function') {
      audio.setToneWarmth(state.toneWarmth);
    }
    // 结束淡出改由音频时钟排程，启动时的增益保持满值即可
    const initialFade = 1.0;
    try {
      await audio.startAllEnabled(state.tracks, state.masterVolume, () => state.isPlaying && playSessionToken === myToken, initialFade);
    } catch (err) {
      if (playSessionToken === myToken) {
        state.isPlaying = false;
        renderPlayState();
        renderTimerUI();
        showToast('当前浏览器暂不支持实时音频播放');
      }
      return;
    }
    if (state.isPlaying && playSessionToken === myToken) {
      if (state.calmBoostActive && typeof audio.setCalmBoost === 'function') {
        audio.setCalmBoost(state.calmBoostLevel);
      }
      // 把结束时间交给音频时钟：页面被系统挂起时，到点依旧准时柔和静音
      if (state.timerTotalSec > 0 && typeof audio.startSession === 'function') {
        audio.startSession(state.timerRemainSec, state.fadeDurationSec);
        // 结束提示音同样写在音频时钟上，页面挂起也准时响起
        if (state.endChime && typeof audio.scheduleEndChime === 'function') {
          audio.scheduleEndChime(state.timerRemainSec);
        }
      }
      startCountdownLoop();
    }
  }

  async function togglePlay() {
    if (!state.isPlaying) {
      await startPlayback();
    } else {
      pausePlayback(false);
    }
  }

  function pausePlayback(completed) {
    playSessionToken++;
    state.isPlaying = false;
    stopCountdownLoop();
    if (state.calmBoostActive) {
      stopCalmBoost(true);
    }
    audio.stopAllGentle();
    recordSleepSession(completed);
    renderPlayState();
    renderTimerUI();
    if (completed) {
      nlStatusLabel.textContent = '定时结束 · 已柔和静音';
      showToast('定时结束，已柔和静音');
    }
  }

  let countdownInterval = null;
  function startCountdownLoop() {
    stopCountdownLoop();
    let lastTs = Date.now();
    let lastClockRemain = null;
    countdownInterval = setInterval(() => {
      if (!state.isPlaying) return;
      const now = Date.now();
      const dt = (now - lastTs) / 1000;
      lastTs = now;

      if (state.timerTotalSec > 0) {
        // 剩余时间以音频时钟为准（页面被挂起时它照常推进）；
        // 若音频时钟没有推进（音频被系统中断 / 无输出设备），退回 JS 计时兜底。
        const clockRemain = typeof audio.getSessionRemaining === 'function' ? audio.getSessionRemaining() : null;
        const clockAlive = clockRemain !== null && clockRemain !== undefined &&
          (lastClockRemain === null || clockRemain < lastClockRemain - 0.01);
        if (clockAlive) {
          state.timerRemainSec = Math.max(0, clockRemain);
        } else {
          state.timerRemainSec = Math.max(0, state.timerRemainSec - dt);
        }
        lastClockRemain = clockRemain;
        renderTimerUI();
        if (state.timerRemainSec <= 0) {
          pausePlayback(true);
        }
      }
    }, 250);
  }

  function stopCountdownLoop() {
    if (countdownInterval) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }
  }

  /* ======================== Spectrum Mist-Tide Horizon Canvas ======================== */
  const wCtx = waveCanvas.getContext('2d');
  const prefersReduced = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const smoothedBars = new Float32Array(16);
  let wavePhase = 0;
  let mistRafId = null;
  let lastMistFrameMs = 0;

  function resizeMistCanvas() {
    if (!waveCanvas) return;
    const rect = waveCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const nextW = Math.round(rect.width * dpr);
    const nextH = Math.round(rect.height * dpr);
    if (waveCanvas.width !== nextW || waveCanvas.height !== nextH) {
      waveCanvas.width = nextW;
      waveCanvas.height = nextH;
    }
    if (prefersReduced || document.hidden || state.nightLightOpen) {
      drawMistHorizonFrame();
    }
  }

  window.addEventListener('resize', resizeMistCanvas);

  function drawMistHorizonFrame() {
    const w = waveCanvas.width;
    const h = waveCanvas.height;
    wCtx.clearRect(0, 0, w, h);

    const energy = typeof audio.getEnergyLevel === 'function' ? audio.getEnergyLevel() : 0;
    const rawBars = (state.isPlaying && typeof audio.getFrequencyBars === 'function')
      ? audio.getFrequencyBars(16)
      : null;

    for (let i = 0; i < 16; i++) {
      const target = (rawBars && typeof rawBars[i] === 'number') ? rawBars[i] : 0;
      smoothedBars[i] += (target - smoothedBars[i]) * 0.18;
    }

    let lowBand = 0;
    let midBand = 0;
    let highBand = 0;
    for (let i = 0; i < 5; i++) lowBand += smoothedBars[i];
    for (let i = 5; i < 10; i++) midBand += smoothedBars[i];
    for (let i = 10; i < 16; i++) highBand += smoothedBars[i];
    lowBand /= 5;
    midBand /= 5;
    highBand /= 6;

    if (!prefersReduced) {
      wavePhase += state.isPlaying ? (0.02 + energy * 0.012) : 0.0045;
    }

    const isDusk = state.theme === 'dusk';
    const isWarm = state.toneWarmth === 'deep';

    let colA;
    let colB;
    if (isDusk) {
      colA = isWarm ? 'rgba(230, 186, 116, 0.13)' : 'rgba(196, 224, 214, 0.09)';
      colB = isWarm ? 'rgba(230, 186, 116, 0.20)' : 'rgba(230, 186, 116, 0.14)';
    } else {
      colA = isWarm ? 'rgba(238, 198, 132, 0.15)' : 'rgba(248, 245, 239, 0.10)';
      colB = isWarm ? 'rgba(238, 198, 132, 0.22)' : 'rgba(230, 186, 116, 0.16)';
    }

    const calmLift = state.calmBoostActive ? state.calmBoostLevel * 4.5 : 0;
    const baseAmp = state.isPlaying ? (1 + energy * 1.65) : 0.44;

    const drawSpectrumRibbon = (baseY, ampScale, freq, speed, isForeground, fillStyle) => {
      wCtx.beginPath();
      wCtx.moveTo(0, h);
      for (let x = 0; x <= w; x += 6) {
        const norm = x / w;
        const leftWeight = Math.pow(1 - norm, 1.35);
        const rightWeight = Math.pow(norm, 1.35);
        const centerWeight = 1 - Math.abs(norm - 0.5) * 1.5;

        // Low heartbeat & brown swell lift left tide; high rain & musicbox notes ripple right tide
        const lowPulseLift = lowBand * leftWeight * (isForeground ? 22 : 28);
        const midSwell = midBand * Math.max(0, centerWeight) * 12;
        const highRipple = highBand * rightWeight * Math.sin(norm * Math.PI * 8.5 - wavePhase * 2.1) * (isForeground ? 13 : 9);

        const primaryWave = Math.sin(norm * Math.PI * freq + wavePhase * speed) * (ampScale * baseAmp);
        const secondaryWave = Math.cos(norm * Math.PI * (freq * 0.62) - wavePhase * speed * 0.72) * (ampScale * baseAmp * 0.44);

        const y = baseY - lowPulseLift - midSwell - calmLift + primaryWave + secondaryWave + highRipple;
        wCtx.lineTo(x, y);
      }
      wCtx.lineTo(w, h);
      wCtx.closePath();
      wCtx.fillStyle = fillStyle;
      wCtx.fill();
    };

    drawSpectrumRibbon(h * 0.52, 11, 2.2, 0.85, false, colA);
    drawSpectrumRibbon(h * 0.67, 8.5, 3.1, -1.05, true, colB);
  }

  function animateMistHorizon(nowMs) {
    mistRafId = null;
    if (document.hidden || state.nightLightOpen) return;
    const minInterval = state.isPlaying ? 0 : 42;
    if (!minInterval || !lastMistFrameMs || (nowMs - lastMistFrameMs) >= minInterval) {
      lastMistFrameMs = nowMs || performance.now();
      drawMistHorizonFrame();
    }
    if (!prefersReduced) {
      mistRafId = requestAnimationFrame(animateMistHorizon);
    }
  }

  function syncMistHorizonLoop() {
    if (prefersReduced) {
      drawMistHorizonFrame();
      return;
    }
    if (document.hidden || state.nightLightOpen) {
      if (mistRafId !== null) {
        cancelAnimationFrame(mistRafId);
        mistRafId = null;
      }
      return;
    }
    if (mistRafId === null) {
      mistRafId = requestAnimationFrame(animateMistHorizon);
    }
  }

  /* ======================== 睡眠记录 · 阶梯减量 · 试听 · 收藏备份 ======================== */

  function loadSleepLog() {
    try {
      const raw = localStorage.getItem(LOG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) state.sleepLog = parsed.slice(0, MAX_LOG_ENTRIES);
      }
    } catch (e) {}
  }

  function persistSleepLog() {
    try {
      localStorage.setItem(LOG_KEY, JSON.stringify(state.sleepLog));
    } catch (e) {}
  }

  /** 记下这一晚用了哪种声景、播了多久、是否自然入睡 */
  function recordSleepSession(completed) {
    const elapsedSec = state.sessionStartedAt ? (Date.now() - state.sessionStartedAt) / 1000 : 0;
    // 不足 10 秒的误触不记录
    if (elapsedSec < 10) return;
    const elapsedMin = Math.max(1, Math.round(elapsedSec / 60));
    const continuous = state.timerTotalSec <= 0;
    const usedMin = elapsedMin;
    const totalMin = continuous ? 0 : Math.round(state.timerTotalSec / 60);

    const scene = SCENE_RECIPES.find(r => r.id === state.activeSceneId);
    const age = AGE_PRESETS.find(p => p.id === state.currentAgeId);
    const sceneName = scene ? scene.name : (age ? age.range + ' ' + age.tag : '自定义混音');

    state.sleepLog.unshift({
      ts: Date.now(),
      ageId: state.currentAgeId,
      sceneId: state.activeSceneId || null,
      sceneName: sceneName,
      minutes: totalMin,
      usedMinutes: usedMin,
      continuous: continuous,
      completed: Boolean(completed)
    });
    state.sleepLog = state.sleepLog.slice(0, MAX_LOG_ENTRIES);
    persistSleepLog();
    renderSleepLog();
  }

  function renderSleepLog() {
    if (!sleepLogList) return;
    if (!state.sleepLog.length) {
      sleepLogList.innerHTML = '<p class="log-empty">还没有记录。完成一次定时播放后，这里会记下用了哪种声景。</p>';
      logSummaryMeta.textContent = '还没有记录';
      return;
    }

    const now = Date.now();
    const week = 7 * 24 * 3600 * 1000;
    const recent = state.sleepLog.filter(e => now - e.ts < week);
    const avg = recent.length
      ? Math.round(recent.reduce((sum, e) => sum + (e.completed ? e.minutes : e.usedMinutes), 0) / recent.length)
      : 0;
    logSummaryMeta.textContent = recent.length
      ? '近 7 天 ' + recent.length + ' 次 · 平均 ' + avg + ' 分钟'
      : '共 ' + state.sleepLog.length + ' 次记录';

    sleepLogList.innerHTML = state.sleepLog.slice(0, 8).map(e => {
      const d = new Date(e.ts);
      const time = (d.getMonth() + 1) + '-' + d.getDate() + ' ' +
        String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      const dur = e.continuous
        ? '持续 ' + e.usedMinutes + ' 分钟'
        : (e.completed ? e.minutes + ' 分钟' : '用时 ' + e.usedMinutes + ' 分钟');
      const tag = (e.completed || e.continuous) ? '' : ' · 提前停';
      return (
        '<div class="log-item' + (e.completed || e.continuous ? '' : ' is-short') + '">' +
          '<span class="log-item-main">' + escapeHtml(time) + ' · ' + escapeHtml(e.sceneName) + '</span>' +
          '<span class="log-item-meta">' + escapeHtml(dur) + tag + '</span>' +
        '</div>'
      );
    }).join('');
  }

  /* ---------- 阶梯减量助手 ---------- */

  function loadTaper() {
    try {
      const raw = localStorage.getItem(TAPER_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return;
      state.taper = {
        active: Boolean(parsed.active),
        startedAt: Number(parsed.startedAt) || 0,
        baseVolume: typeof parsed.baseVolume === 'number' ? parsed.baseVolume : state.masterVolume,
        appliedStep: typeof parsed.appliedStep === 'number' ? parsed.appliedStep : -1
      };
    } catch (e) {}
  }

  function persistTaper() {
    try {
      localStorage.setItem(TAPER_KEY, JSON.stringify(state.taper));
    } catch (e) {}
  }

  function currentTaperStepIndex() {
    if (!state.taper.active || !state.taper.startedAt) return -1;
    const days = (Date.now() - state.taper.startedAt) / 86400000;
    let idx = -1;
    for (let i = 0; i < TAPER_STEPS.length; i++) {
      if (days >= TAPER_STEPS[i].days) idx = i;
    }
    return idx;
  }

  function applyTaperStep(index, silent) {
    const step = TAPER_STEPS[index];
    if (!step) return;
    state.taper.appliedStep = index;

    const vol = Math.max(0.2, Math.min(1, state.taper.baseVolume * step.volumeFactor));
    state.masterVolume = vol;
    masterVolSlider.value = String(Math.round(vol * 100));
    audio.setMasterVolume(vol);
    renderVolumeSafety();

    if (step.minutes > 0) {
      state.timerTotalSec = step.minutes * 60;
      state.timerRemainSec = step.minutes * 60;
      if (state.isPlaying) syncAudioSession();
      renderTimerUI();
    }

    persistTaper();
    persistSession();
    renderTaper();
    if (!silent) showToast('减量计划已推进：' + step.label);
  }

  /** 计划跨天时自动降档：回到前台或重开应用都会补上 */
  function syncTaperPlan() {
    if (!state.taper.active) return;
    const idx = currentTaperStepIndex();
    if (idx >= 0 && idx !== state.taper.appliedStep) {
      applyTaperStep(idx, false);
    }
  }

  function renderTaper() {
    if (!taperToggleBtn) return;
    const t = state.taper;
    if (taperCard) taperCard.classList.toggle('is-active', t.active);
    if (!t.active) {
      taperToggleBtn.textContent = '开始减量';
      taperStatus.textContent = '未开启';
      return;
    }
    const idx = currentTaperStepIndex();
    const step = TAPER_STEPS[idx] || TAPER_STEPS[0];
    const next = TAPER_STEPS[idx + 1];
    const nextText = next ? '下次调整 ' + (next.days - step.days) + ' 天后' : '全部步骤已完成';
    taperToggleBtn.textContent = '结束计划';
    taperStatus.textContent = step.label + ' · ' + nextText;
  }

  /* ---------- 单轨试听 ---------- */

  let previewTimer = null;
  let previewBackup = null;

  function togglePreviewMode() {
    state.previewMode = !state.previewMode;
    previewModeBtn.setAttribute('aria-pressed', String(state.previewMode));
    previewModeBtn.classList.toggle('is-armed', state.previewMode);
    if (state.previewMode) {
      showToast('试听模式：点按任意声景，单独试听 ' + PREVIEW_SEC + ' 秒');
    } else {
      endPreview(true);
      showToast('已退出试听模式');
    }
  }

  function startPreview(trackId) {
    const track = TRACKS.find(t => t.id === trackId);
    if (!track) return;

    if (!previewBackup) {
      previewBackup = {
        tracks: TRACKS.map(t => ({
          id: t.id,
          enabled: state.tracks[t.id].enabled,
          volume: state.tracks[t.id].volume
        })),
        timerTotalSec: state.timerTotalSec,
        timerRemainSec: state.timerRemainSec,
        wasPlaying: state.isPlaying
      };
    }

    TRACKS.forEach(t => {
      state.tracks[t.id].enabled = (t.id === trackId);
    });
    renderTracks();
    renderNowPlayingSummary();
    syncRunningAudioTracks();
    if (!state.isPlaying) {
      startPlayback();
    }
    showToast('试听「' + track.name + '」· ' + PREVIEW_SEC + ' 秒后自动结束');

    if (previewTimer) clearTimeout(previewTimer);
    previewTimer = setTimeout(() => endPreview(false), PREVIEW_SEC * 1000);
  }

  function endPreview(silent) {
    if (previewTimer) {
      clearTimeout(previewTimer);
      previewTimer = null;
    }
    if (!previewBackup) return;

    previewBackup.tracks.forEach(s => {
      if (!state.tracks[s.id]) return;
      state.tracks[s.id].enabled = s.enabled;
      state.tracks[s.id].volume = s.volume;
    });
    state.timerTotalSec = previewBackup.timerTotalSec;
    state.timerRemainSec = previewBackup.timerRemainSec;
    const wasPlaying = previewBackup.wasPlaying;
    previewBackup = null;

    renderTracks();
    renderNowPlayingSummary();
    renderTimerUI();
    persistSession();
    syncRunningAudioTracks();
    if (!wasPlaying && state.isPlaying) {
      pausePlayback(false);
    }
    if (!silent) showToast('试听结束，已恢复原来的混音');
  }

  /* ---------- 收藏备份 ---------- */

  function exportPresets() {
    if (!state.savedPresets.length) {
      showToast('还没有可导出的收藏');
      return;
    }
    const payload = {
      app: 'xiaomian',
      version: 1,
      exportedAt: Date.now(),
      presets: state.savedPresets
    };
    try {
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const d = new Date();
      const stamp = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      a.href = url;
      a.download = 'xiaomian-presets-' + stamp + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      showToast('已导出 ' + state.savedPresets.length + ' 条收藏');
    } catch (e) {
      showToast('导出失败，请稍后再试');
    }
  }

  function importPresetsFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const list = Array.isArray(parsed)
          ? parsed
          : (parsed && Array.isArray(parsed.presets) ? parsed.presets : null);
        if (!list || !list.length) {
          showToast('文件里没有可导入的收藏');
          return;
        }
        let count = 0;
        list.forEach(p => {
          if (!p || !p.name || !p.mix || typeof p.mix !== 'object') return;
          const name = String(p.name).trim().slice(0, 24);
          if (!name) return;
          const normalized = name.toLowerCase();
          state.savedPresets = state.savedPresets.filter(x => String(x.name).trim().toLowerCase() !== normalized);
          state.savedPresets.unshift({
            id: 'p_' + Date.now() + '_' + count,
            name: name,
            minutes: Number(p.minutes) || 0,
            toneWarmth: p.toneWarmth === 'deep' ? 'deep' : 'standard',
            mix: p.mix
          });
          count++;
        });
        state.savedPresets = state.savedPresets.slice(0, MAX_PRESETS);
        persistSavedPresets();
        renderSavedPresets();
        showToast(count ? '已导入 ' + count + ' 条收藏' : '文件格式无法识别');
      } catch (e) {
        showToast('文件格式无法解析');
      }
    };
    reader.onerror = () => showToast('读取文件失败');
    reader.readAsText(file);
  }

  /* ======================== 常驻播放条 · 首启引导 · 恢复默认确认 ======================== */

  let miniVisible = false;
  function setMiniVisible(visible) {
    if (miniVisible === visible) return;
    miniVisible = visible;
    if (!miniPlayer) return;
    miniPlayer.classList.toggle('is-visible', visible);
    miniPlayer.setAttribute('aria-hidden', String(!visible));
    document.body.classList.toggle('has-mini', visible);
  }

  /** 舞台卡滚出视野后，在底部显示常驻播放条 */
  function syncMiniPlayerVisibility() {
    if (!miniPlayer) return;
    // 桌面双栏布局左侧本身就吸顶，不需要常驻播放条
    if (state.nightLightOpen || window.innerWidth >= 900) {
      setMiniVisible(false);
      return;
    }
    if (!stageCard) return;
    const rect = stageCard.getBoundingClientRect();
    setMiniVisible(rect.bottom < 76);
  }

  let miniScrollRaf = null;
  function scheduleMiniSync() {
    if (miniScrollRaf !== null) return;
    miniScrollRaf = requestAnimationFrame(() => {
      miniScrollRaf = null;
      syncMiniPlayerVisibility();
    });
  }

  window.addEventListener('scroll', scheduleMiniSync, { passive: true });
  window.addEventListener('resize', scheduleMiniSync);

  /* ---------- 首启引导 ---------- */

  const ONBOARD_STEPS = [
    {
      title: '宝宝多大了？',
      desc: '先选月龄，我们会配好合适的声景比例与定时。',
      next: '下一步',
      choices: function () {
        return AGE_PRESETS.map(p => ({ id: p.id, label: p.range + ' ' + p.tag }));
      }
    },
    {
      title: '今晚是什么场景？',
      desc: '选一个最接近的配方，之后随时可以调整。',
      next: '开始',
      choices: function () {
        return SCENE_RECIPES.map(r => ({ id: r.id, label: r.name }));
      }
    },
    {
      title: '可以开始了',
      desc: '把手机放在离婴儿床 1-2 米处，音量调到轻声细语的程度，点播放就能安心了。',
      next: '完成',
      choices: function () {
        return [];
      }
    }
  ];

  let onboardIndex = 0;
  let onboardPicked = { age: null, scene: null };

  function renderOnboard() {
    if (!onboardOverlay) return;
    const step = ONBOARD_STEPS[onboardIndex];
    onboardStepEl.textContent = (onboardIndex + 1) + ' / ' + ONBOARD_STEPS.length;
    onboardTitle.textContent = step.title;
    onboardDesc.textContent = step.desc;
    onboardNextBtn.textContent = step.next;
    const picked = onboardIndex === 0 ? onboardPicked.age : onboardPicked.scene;
    onboardChoices.innerHTML = step.choices().map(function (c) {
      return '<button type="button" class="onboard-choice' + (c.id === picked ? ' is-picked' : '') +
        '" data-onboard-choice="' + escapeHtml(c.id) + '">' + escapeHtml(c.label) + '</button>';
    }).join('');
  }

  function openOnboarding() {
    if (!onboardOverlay) return;
    onboardIndex = 0;
    onboardPicked = { age: state.currentAgeId, scene: state.activeSceneId };
    renderOnboard();
    onboardOverlay.classList.add('is-open');
    onboardOverlay.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  }

  function closeOnboarding() {
    if (!onboardOverlay) return;
    onboardOverlay.classList.remove('is-open');
    onboardOverlay.setAttribute('aria-hidden', 'true');
    if (!state.nightLightOpen && !state.guideOpen) {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
    try {
      localStorage.setItem(ONBOARD_KEY, '1');
    } catch (e) {}
  }

  function advanceOnboarding() {
    if (onboardIndex === 0) {
      if (onboardPicked.age && onboardPicked.age !== state.currentAgeId) {
        applyAgePreset(onboardPicked.age, true);
      }
      onboardIndex = 1;
      renderOnboard();
      return;
    }
    if (onboardIndex === 1) {
      if (onboardPicked.scene) applyScenarioRecipe(onboardPicked.scene);
      onboardIndex = 2;
      renderOnboard();
      return;
    }
    closeOnboarding();
    showToast('随时可以调整声景，祝宝宝好眠');
  }

  /* ---------- 恢复默认二次确认 ---------- */

  let resetArmed = false;
  let resetArmTimer = null;

  function handleResetClick() {
    if (resetArmed) {
      resetArmed = false;
      if (resetArmTimer) {
        clearTimeout(resetArmTimer);
        resetArmTimer = null;
      }
      if (resetDefaultLabel) resetDefaultLabel.textContent = '恢复默认';
      resetDefaultBtn.classList.remove('is-armed');
      setToneWarmth('standard', true);
      if (state.calmBoostActive) stopCalmBoost(true);
      applyAgePreset(state.currentAgeId, true);
      showToast('已恢复当前月龄默认配比');
      return;
    }
    resetArmed = true;
    if (resetDefaultLabel) resetDefaultLabel.textContent = '确认恢复？';
    resetDefaultBtn.classList.add('is-armed');
    if (resetArmTimer) clearTimeout(resetArmTimer);
    resetArmTimer = setTimeout(function () {
      resetArmed = false;
      if (resetDefaultLabel) resetDefaultLabel.textContent = '恢复默认';
      resetDefaultBtn.classList.remove('is-armed');
    }, 3000);
  }

  /* ======================== Event Listeners ======================== */
  playToggleBtn.addEventListener('click', togglePlay);

  window.addEventListener('keydown', e => {
    if (e.key === 'Tab' && state.guideOpen) {
      const focusables = sleepGuideOverlay.querySelectorAll('button:not([hidden]):not([disabled]), summary, [tabindex="0"]');
      if (focusables.length) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
      return;
    }
    if (e.key === 'Escape') {
      if (state.nightLightOpen) {
        closeNightLight();
        return;
      }
      if (state.guideOpen) {
        closeSleepGuide();
        return;
      }
    }
    if (e.code === 'Space' && !state.nightLightOpen && !state.guideOpen) {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'SUMMARY') return;
      e.preventDefault();
      togglePlay();
    }
  });

  masterVolSlider.addEventListener('input', e => {
    state.masterVolume = Number(e.target.value) / 100;
    audio.setMasterVolume(state.masterVolume);
    renderVolumeSafety();
    persistSession();
  });

  timerChipGrid.addEventListener('click', e => {
    const btn = e.target.closest('[data-min]');
    if (!btn) return;
    setTimerMinutes(Number(btn.dataset.min), false);
  });

  function submitCustomTimer() {
    const val = Number(customMinInput.value);
    if (!val || val < 1 || val > 240) {
      showToast('请输入 1 到 240 之间的分钟数');
      return;
    }
    setTimerMinutes(val, false);
    customMinInput.value = '';
    customMinInput.blur();
  }

  applyCustomTimerBtn.addEventListener('click', submitCustomTimer);
  customMinInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submitCustomTimer();
    }
  });

  extendTimerBtn.addEventListener('click', extendTimerByTenMinutes);

  fadeSelect.addEventListener('change', e => {
    state.fadeDurationSec = Number(e.target.value);
    renderTimerUI();
    persistSession();
    showToast(`停止前 ${state.fadeDurationSec} 秒渐弱`);
  });

  ageGrid.addEventListener('click', e => {
    const card = e.target.closest('[data-age]');
    if (!card) return;
    applyAgePreset(card.dataset.age, false);
  });

  ageGrid.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const curIdx = AGE_PRESETS.findIndex(p => p.id === state.currentAgeId);
    let nextIdx = curIdx;
    if (e.key === 'ArrowRight') nextIdx = (curIdx + 1) % AGE_PRESETS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (curIdx - 1 + AGE_PRESETS.length) % AGE_PRESETS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = AGE_PRESETS.length - 1;
    applyAgePreset(AGE_PRESETS[nextIdx].id, false);
    const targetTab = ageGrid.querySelector(`[data-age="${AGE_PRESETS[nextIdx].id}"]`);
    if (targetTab) targetTab.focus();
  });

  sceneStrip.addEventListener('click', e => {
    const tab = e.target.closest('[data-scene]');
    if (!tab) return;
    applyScenarioRecipe(tab.dataset.scene);
  });

  resetDefaultBtn.addEventListener('click', handleResetClick);

  tracksGrid.addEventListener('click', e => {
    if (e.target.closest('.pad-slider')) return;
    const card = e.target.closest('[data-track-card]');
    if (!card) return;
    const id = card.dataset.trackCard;
    const tr = state.tracks[id];
    if (!tr) return;
    if (state.previewMode) {
      startPreview(id);
      return;
    }
    tr.enabled = !tr.enabled;
    clearActiveScene();

    if (state.isPlaying) {
      if (tr.enabled) {
        audio.startTrack(id, tr.volume);
      } else {
        audio.stopTrack(id);
        if (getEnabledCount() === 0) {
          renderTracks();
          persistSession();
          pausePlayback(false);
          showToast('已关闭全部声景，播放已暂停');
          return;
        }
      }
    }
    renderTracks();
    renderPlayState();
    persistSession();
  });

  tracksGrid.addEventListener('input', e => {
    const slider = e.target.closest('[data-vol-track]');
    if (!slider) return;
    const id = slider.dataset.volTrack;
    const tr = state.tracks[id];
    if (!tr) return;
    const pct = Number(slider.value);
    const vol = pct / 100;
    tr.volume = vol;
    clearActiveScene();
    syncSliderFill(slider);

    const label = tracksGrid.querySelector(`[data-vol-label="${id}"]`);
    if (label) label.innerHTML = formatPctHtml(pct);
    const fill = tracksGrid.querySelector(`[data-pad-fill="${id}"]`);
    if (fill) fill.style.width = `${pct}%`;

    if (!tr.enabled) {
      tr.enabled = true;
      slider.classList.remove('is-off');
      const pad = tracksGrid.querySelector(`[data-track-card="${id}"]`);
      const toggle = tracksGrid.querySelector(`.pad-toggle[data-toggle-track="${id}"]`);
      const stateLabel = tracksGrid.querySelector(`[data-state-label="${id}"]`);
      if (pad) pad.classList.add('enabled');
      if (toggle) {
        toggle.setAttribute('aria-pressed', 'true');
        const track = TRACKS.find(t => t.id === id);
        if (track) toggle.setAttribute('aria-label', track.name + '，已开启，音量 ' + pct + '%');
      }
      if (stateLabel) stateLabel.textContent = '开';
      renderNowPlayingSummary();
      if (state.isPlaying) audio.startTrack(id, vol);
      renderPlayState();
    } else if (state.isPlaying) {
      audio.updateTrackVolume(id, vol);
    }
    persistSession();
  });

  function submitSavePreset() {
    const name = presetNameInput.value.trim();
    if (!name) {
      showToast('请先输入组合名称');
      return;
    }
    if (getEnabledCount() === 0) {
      showToast('请至少开启一个声景');
      return;
    }
    const mix = {};
    TRACKS.forEach(t => {
      if (state.tracks[t.id].enabled) mix[t.id] = Number(state.tracks[t.id].volume.toFixed(2));
    });
    const normalized = name.toLowerCase();
    const existed = state.savedPresets.some(p => p.name.trim().toLowerCase() === normalized);
    state.savedPresets = state.savedPresets.filter(p => p.name.trim().toLowerCase() !== normalized);
    state.savedPresets.unshift({
      id: 'p_' + Date.now(),
      name,
      minutes: state.timerTotalSec === 0 ? 0 : Math.round(state.timerTotalSec / 60),
      toneWarmth: state.toneWarmth,
      mix
    });
    state.savedPresets = state.savedPresets.slice(0, MAX_PRESETS);
    persistSavedPresets();
    presetNameInput.value = '';
    presetNameInput.blur();
    renderSavedPresets();
    showToast(existed ? `已更新收藏「${name}」` : `已收藏「${name}」`);
  }

  if (keepAwakeToggle) {
    keepAwakeToggle.addEventListener('change', e => {
      state.keepAwake = e.target.checked;
      persistSession();
      syncWakeLock();
      showToast(state.keepAwake ? '播放时屏幕将保持常亮（更耗电）' : '已允许手机自动熄屏，声音照常播放');
    });
  }

  if (endChimeToggle) {
    endChimeToggle.addEventListener('change', e => {
      state.endChime = e.target.checked;
      persistSession();
      showToast(state.endChime ? '定时结束时将播放提示音' : '已关闭结束提示音');
    });
  }

  if (previewModeBtn) {
    previewModeBtn.addEventListener('click', togglePreviewMode);
  }

  if (taperToggleBtn) {
    taperToggleBtn.addEventListener('click', () => {
      if (state.taper.active) {
        state.taper.active = false;
        persistTaper();
        renderTaper();
        showToast('已结束阶梯减量计划');
        return;
      }
      state.taper.active = true;
      state.taper.startedAt = Date.now();
      state.taper.baseVolume = state.masterVolume;
      state.taper.appliedStep = -1;
      applyTaperStep(0, true);
      showToast('已开启阶梯减量计划，每 3 天自动降一档');
    });
  }

  if (clearLogBtn) {
    clearLogBtn.addEventListener('click', () => {
      if (!state.sleepLog.length) {
        showToast('还没有可清空的记录');
        return;
      }
      state.sleepLog = [];
      persistSleepLog();
      renderSleepLog();
      showToast('已清空睡眠记录');
    });
  }

  if (exportPresetsBtn) {
    exportPresetsBtn.addEventListener('click', exportPresets);
  }

  if (importPresetsBtn && importPresetsInput) {
    importPresetsBtn.addEventListener('click', () => importPresetsInput.click());
    importPresetsInput.addEventListener('change', e => {
      const file = e.target.files && e.target.files[0];
      if (file) importPresetsFile(file);
      e.target.value = '';
    });
  }

  if (miniPlayBtn) {
    miniPlayBtn.addEventListener('click', togglePlay);
  }

  if (onboardNextBtn) {
    onboardNextBtn.addEventListener('click', advanceOnboarding);
  }

  if (onboardSkipBtn) {
    onboardSkipBtn.addEventListener('click', closeOnboarding);
  }

  if (onboardChoices) {
    onboardChoices.addEventListener('click', e => {
      const btn = e.target.closest('[data-onboard-choice]');
      if (!btn) return;
      if (onboardIndex === 0) onboardPicked.age = btn.dataset.onboardChoice;
      else if (onboardIndex === 1) onboardPicked.scene = btn.dataset.onboardChoice;
      renderOnboard();
    });
  }

  savePresetBtn.addEventListener('click', submitSavePreset);
  presetNameInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submitSavePreset();
    }
  });

  savedPresetsRow.addEventListener('click', e => {
    const loadBtn = e.target.closest('[data-load-preset]');
    if (loadBtn) {
      const p = state.savedPresets.find(x => x.id === loadBtn.dataset.loadPreset);
      if (!p) return;
      clearActiveScene();
      TRACKS.forEach(t => {
        if (p.mix && p.mix[t.id] !== undefined) {
          state.tracks[t.id].enabled = true;
          state.tracks[t.id].volume = p.mix[t.id];
        } else {
          state.tracks[t.id].enabled = false;
        }
      });
      if (p.toneWarmth === 'deep' || p.toneWarmth === 'standard') {
        setToneWarmth(p.toneWarmth, true);
      }
      setTimerMinutes(p.minutes, true);
      renderTracks();
      persistSession();
      syncRunningAudioTracks();
      renderPlayState();
      showToast(`已启用「${p.name}」`);
      return;
    }

    const delBtn = e.target.closest('[data-del-preset]');
    if (delBtn) {
      state.savedPresets = state.savedPresets.filter(x => x.id !== delBtn.dataset.delPreset);
      persistSavedPresets();
      renderSavedPresets();
      showToast('已移除收藏');
    }
  });

  /* ======================== Night Light, Wall Clock & Hold-to-Unlock ======================== */
  let nlWallClockInterval = null;

  function updateWallClock() {
    if (!nlWallClock) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    nlWallClock.innerHTML = `当前 ${hh}<span class="time-colon">:</span>${mm}`;
  }

  function startWallClockLoop() {
    stopWallClockLoop();
    updateWallClock();
    nlWallClockInterval = setInterval(updateWallClock, 15000);
  }

  function stopWallClockLoop() {
    if (nlWallClockInterval) {
      clearInterval(nlWallClockInterval);
      nlWallClockInterval = null;
    }
  }

  let nlExtendArmed = false;
  let nlExtendArmTimer = null;
  let nlPlayArmed = false;
  let nlPlayArmTimer = null;

  function resetNlPlayArm() {
    nlPlayArmed = false;
    if (nlPlayArmTimer) {
      clearTimeout(nlPlayArmTimer);
      nlPlayArmTimer = null;
    }
    if (!nlPlayToggleBtn) return;
    nlPlayToggleBtn.classList.remove('is-armed');
    nlPlayToggleBtn.textContent = state.isPlaying ? '暂停播放' : '开始播放';
  }

  if (nlPlayToggleBtn) {
    nlPlayToggleBtn.addEventListener('click', () => {
      if (!nlPlayArmed) {
        nlPlayArmed = true;
        nlPlayToggleBtn.classList.add('is-armed');
        nlPlayToggleBtn.textContent = state.isPlaying ? '再点确认暂停' : '再点确认播放';
        if (nlPlayArmTimer) clearTimeout(nlPlayArmTimer);
        nlPlayArmTimer = setTimeout(() => resetNlPlayArm(), 2600);
        return;
      }
      resetNlPlayArm();
      togglePlay();
    });
  }

  function resetNlExtendArm(customLabel) {
    nlExtendArmed = false;
    if (nlExtendArmTimer) {
      clearTimeout(nlExtendArmTimer);
      nlExtendArmTimer = null;
    }
    nlExtendTimerBtn.classList.remove('is-armed');
    nlExtendTimerBtn.textContent = customLabel || '+10 分钟';
  }

  nlExtendTimerBtn.addEventListener('click', () => {
    if (!nlExtendArmed) {
      nlExtendArmed = true;
      nlExtendTimerBtn.classList.add('is-armed');
      nlExtendTimerBtn.textContent = '再点确认 +10 分';
      if (nlExtendArmTimer) clearTimeout(nlExtendArmTimer);
      nlExtendArmTimer = setTimeout(() => resetNlExtendArm(), 2600);
      return;
    }
    extendTimerByTenMinutes();
    resetNlExtendArm('已延 10 分钟');
    nlExtendArmTimer = setTimeout(() => resetNlExtendArm(), 1400);
  });

  function updateNightLightStyle() {
    const ratio = state.nlBrightness / 100;
    nightLightOverlay.setAttribute('data-nl-tone', state.nlTone);
    nightLightGlow.style.opacity = String(ratio);
    const uiOpacity = String(Number((0.38 + ratio * 0.62).toFixed(2)));
    const nlTop = nightLightOverlay.querySelector('.nl-top');
    const nlBottom = nightLightOverlay.querySelector('.nl-bottom');
    if (nlTop) nlTop.style.opacity = uiOpacity;
    if (nlBottom) nlBottom.style.opacity = uiOpacity;
    syncSliderFill(nlBrightnessSlider);
    nightLightOverlay.classList.toggle('breathing', state.nlBreathing);
    nlBreatheToggleBtn.textContent = `呼吸微光：${state.nlBreathing ? '开' : '关'}`;
    if (nlToneToggleBtn) {
      nlToneToggleBtn.textContent = `光色：${state.nlTone === 'red' ? '暗赤红' : '暖琥珀'}`;
    }
  }

  function closeNightLight() {
    cancelUnlockHold();
    stopWallClockLoop();
    resetNlExtendArm();
    resetNlPlayArm();
    state.nightLightOpen = false;
    nightLightOverlay.classList.remove('open');
    nightLightOverlay.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    if (!state.guideOpen) {
      document.body.style.overflow = '';
    }
    syncThemeUI();
    syncWakeLock();
    syncMistHorizonLoop();
  }

  openNightLightBtn.addEventListener('click', () => {
    hideToast();
    state.nightLightOpen = true;
    startWallClockLoop();
    resetNlExtendArm();
    resetNlPlayArm();
    nightLightOverlay.classList.add('open');
    nightLightOverlay.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    openNightLightBtn.blur();
    updateNightLightStyle();
    syncThemeUI();
    syncWakeLock();
    syncMistHorizonLoop();
    syncMiniPlayerVisibility();
  });

  nlBrightnessSlider.addEventListener('input', e => {
    state.nlBrightness = Number(e.target.value);
    updateNightLightStyle();
    persistSession();
  });

  nlBreatheToggleBtn.addEventListener('click', () => {
    state.nlBreathing = !state.nlBreathing;
    updateNightLightStyle();
    persistSession();
  });

  if (nlToneToggleBtn) {
    nlToneToggleBtn.addEventListener('click', () => {
      state.nlTone = state.nlTone === 'red' ? 'amber' : 'red';
      updateNightLightStyle();
      persistSession();
    });
  }

  let holdRaf = null;
  let holdStart = 0;
  const HOLD_MS = 1000;

  function startUnlockHold(e) {
    e.preventDefault();
    cancelUnlockHold();
    holdStart = performance.now();
    const tick = (now) => {
      const pct = Math.min(100, ((now - holdStart) / HOLD_MS) * 100);
      unlockFill.style.width = `${pct}%`;
      if (pct >= 100) {
        closeNightLight();
        return;
      }
      holdRaf = requestAnimationFrame(tick);
    };
    holdRaf = requestAnimationFrame(tick);
  }

  function cancelUnlockHold() {
    if (holdRaf) {
      cancelAnimationFrame(holdRaf);
      holdRaf = null;
    }
    unlockFill.style.width = '0%';
  }

  unlockHoldBtn.addEventListener('contextmenu', e => e.preventDefault());
  if ('PointerEvent' in window) {
    unlockHoldBtn.addEventListener('pointerdown', startUnlockHold);
    window.addEventListener('pointerup', cancelUnlockHold);
    window.addEventListener('pointercancel', cancelUnlockHold);
  } else {
    unlockHoldBtn.addEventListener('mousedown', startUnlockHold);
    unlockHoldBtn.addEventListener('touchstart', startUnlockHold, { passive: false });
    window.addEventListener('mouseup', cancelUnlockHold);
    window.addEventListener('touchend', cancelUnlockHold);
    window.addEventListener('touchcancel', cancelUnlockHold);
  }

  /* ======================== PWA Service Worker Registration ======================== */
  if ((location.protocol === 'http:' || location.protocol === 'https:') && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  /* ======================== Init ======================== */
  loadSavedPresets();
  loadSleepLog();
  loadTaper();
  const hadSession = restoreSession();
  if (!hadSession) {
    const hour = new Date().getHours();
    const preferDark = Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (hour >= 21 || hour < 6 || preferDark) {
      state.theme = 'dusk';
    }
  }
  if (typeof audio.setToneWarmth === 'function') {
    audio.setToneWarmth(state.toneWarmth);
  }
  if (!hadSession) {
    applyAgePreset(state.currentAgeId, true);
  } else {
    renderAgePresets();
    renderScenarioRecipes();
    renderTracks();
  }
  syncThemeUI();
  renderToneWarmthUI();
  renderCalmBoostUI();
  renderVolumeSafety();
  renderSavedPresets();
  renderSleepLog();
  renderTaper();
  syncTaperPlan();
  if (keepAwakeToggle) keepAwakeToggle.checked = state.keepAwake;
  if (endChimeToggle) endChimeToggle.checked = state.endChime;
  renderPlayState();
  renderTimerUI();
  updateWallClock();
  setInterval(updateWallClock, 15000);
  updateNightLightStyle();
  resizeMistCanvas();
  syncMistHorizonLoop();
  syncMiniPlayerVisibility();

  // 首次使用展示三步引导
  let onboarded = false;
  try {
    onboarded = localStorage.getItem(ONBOARD_KEY) === '1';
  } catch (e) {}
  if (!onboarded) {
    setTimeout(openOnboarding, 400);
  }
})();
