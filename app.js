(function () {
  'use strict';

  /* ======================== Monoline Icons ======================== */
  const PLAY_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8.5 5.8v12.4l10.4-6.2-10.4-6.2z"/></svg>';
  const PAUSE_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="7" y="5.5" width="3.4" height="13" rx="1"/><rect x="13.6" y="5.5" width="3.4" height="13" rx="1"/></svg>';
  const SUN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.2M12 19.8V22M4.93 4.93l1.55 1.55M17.52 17.52l1.55 1.55M2 12h2.2M19.8 12H22M4.93 19.07l1.55-1.55M17.52 6.48l1.55-1.55"/></svg>';
  const DUSK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v2M5.6 5.6l1.4 1.4M18.4 5.6 17 7M3 14h18M7 14a5 5 0 0 1 10 0"/><path d="M5 18h14"/></svg>';
  const EMPTY_MOON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13.5A8.5 8.5 0 0 1 10.5 4 7 7 0 1 0 20 13.5Z"/><path d="M17.5 4.2h.01M19.5 7h.01"/></svg>';
  const AUTO_THEME_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none"/><path d="M12 2.2v1.4M12 20.4v1.4M2.2 12h1.4M20.4 12h1.4"/></svg>';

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

  const strokeIcon = d => `<svg class="pad-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  TRACK_ICONS.warmpad = strokeIcon('M4 15a8 8 0 0 1 16 0M8 15a4 4 0 0 1 8 0M3 19h18');
  TRACK_ICONS.crickets = strokeIcon('M4 20c2-6 3-9 3-14M10 20c0-5 1-8 3-11M16 20c0-4 1-6 4-8M3 20h18');
  TRACK_ICONS.hum = strokeIcon('M12 20s-7-4.4-7-9.4A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.6c0 5-7 9.4-7 9.4z');
  TRACK_ICONS.mobile = strokeIcon('M12 3v3M4 9c2-4 14-4 16 0M4 9v5M12 6v10M20 9v5M3 16h2M11 18h2M19 16h2');
  TRACK_ICONS.harp = strokeIcon('M6 20V5c5-3 8 3 13 0-1 7-6 12-13 15zM9.5 5.5v12M13 6.8v8M16 6.6v4.6');
  TRACK_ICONS.piano = strokeIcon('M4 6h16v12H4zM9.3 6v7M14.7 6v7M9.3 13v5M14.7 13v5');
  TRACK_ICONS.kalimba = strokeIcon('M6 9h12v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM9 14V6M12 14V4M15 14V6');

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
    startCalmBoost: () => {},
    getCalmBoostRemaining: () => null,
    startAllEnabled: () => Promise.resolve(),
    updateSession: () => {},
    scheduleEndChime: () => {},
    cancelEndChime: () => {},
    startPreviewWindow: () => {},
    endPreviewWindow: () => {},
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
    themeMode: 'auto', // 'auto' | 'mist' | 'dusk'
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
    nlAutoOff: true, // 夜灯随定时渐暗并熄灭
    nlOff: false, // 夜灯已熄（全黑，轻触亮起）
    calmBoostActive: false,
    calmBoostRemainSec: 0,
    calmBoostLevel: 0,
    keepAwake: false,
    endChime: false,
    previewMode: false,
    tracksShowAll: false,
    sleepLog: [],
    sessionStartedAt: 0,
    sessionEndsAt: 0, // 定时应当结束的时刻；页面被挂起后补记录时以它为准
    taper: { active: false, startedAt: 0, baseVolume: 0.55, appliedStep: -1, snapshot: null }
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
  const installAppBtn = document.getElementById('installAppBtn');
  const installAppLabel = document.getElementById('installAppLabel');
  const installHint = document.getElementById('installHint');
  const installHintText = document.getElementById('installHintText');
  const closeInstallHintBtn = document.getElementById('closeInstallHintBtn');
  const playToggleBtn = document.getElementById('playToggleBtn');
  const playIcon = document.getElementById('playIcon');
  const playToggleLabel = document.getElementById('playToggleLabel');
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
  const toggleTracksBtn = document.getElementById('toggleTracksBtn');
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
  const nlBrightnessText = document.getElementById('nlBrightnessText');
  const nlVolumeSlider = document.getElementById('nlVolumeSlider');
  const nlVolumeText = document.getElementById('nlVolumeText');
  const nlCalmBtn = document.getElementById('nlCalmBtn');
  const nlAutoOffBtn = document.getElementById('nlAutoOffBtn');
  const nlVeil = document.getElementById('nlVeil');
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
  const toggleLogListBtn = document.getElementById('toggleLogListBtn');
  const exportLogBtn = document.getElementById('exportLogBtn');
  const sleepStats = document.getElementById('sleepStats');
  const sleepChart = document.getElementById('sleepChart');
  const sleepRateMeta = document.getElementById('sleepRateMeta');
  const sleepFeedback = document.getElementById('sleepFeedback');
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
  const updateBanner = document.getElementById('updateBanner');
  const applyUpdateBtn = document.getElementById('applyUpdateBtn');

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

  /** 把本地存储 / 导入文件里的收藏收拾成可安全使用的结构 */
  function normalizePreset(raw, fallbackId) {
    if (!raw || typeof raw !== 'object' || !raw.mix || typeof raw.mix !== 'object' || Array.isArray(raw.mix)) {
      return null;
    }
    const name = String(raw.name == null ? '' : raw.name).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 24);
    if (!name) return null;

    const mix = {};
    TRACKS.forEach(t => {
      if (raw.mix[t.id] === undefined) return;
      const value = Number(raw.mix[t.id]);
      if (Number.isFinite(value)) mix[t.id] = Math.max(0.05, Math.min(1, value));
    });
    if (!Object.keys(mix).length) return null;

    const minutesValue = Number(raw.minutes);
    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id.slice(0, 64) : (fallbackId || 'p_' + Date.now()),
      name,
      minutes: Number.isFinite(minutesValue) ? Math.max(0, Math.min(240, Math.round(minutesValue))) : 0,
      toneWarmth: raw.toneWarmth === 'deep' ? 'deep' : 'standard',
      mix
    };
  }

  function loadSavedPresets() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const names = new Set();
          const ids = new Set();
          const clean = [];
          parsed.slice(0, MAX_PRESETS * 2).forEach((item, i) => {
            const p = normalizePreset(item, 'p_loaded_' + i);
            if (!p) return;
            const key = p.name.toLowerCase();
            if (names.has(key)) return;
            if (ids.has(p.id)) p.id = 'p_loaded_' + i + '_' + clean.length;
            names.add(key);
            ids.add(p.id);
            clean.push(p);
          });
          state.savedPresets = clean.slice(0, MAX_PRESETS);
        }
      }
    } catch (e) {}
  }

  function persistSavedPresets() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.savedPresets));
    } catch (e) {}
  }

  // 拖动推子会连续触发保存：合并成一次写入，离开页面前再补写，避免同步存储拖慢手势
  let persistSessionTimer = null;
  function persistSession() {
    if (persistSessionTimer === null) persistSessionTimer = setTimeout(flushSession, 250);
  }

  function flushSession() {
    if (persistSessionTimer === null) return;
    clearTimeout(persistSessionTimer);
    persistSessionTimer = null;
    try {
      const payload = {
        theme: state.theme,
        themeMode: state.themeMode,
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
        nlAutoOff: state.nlAutoOff,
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
      if (s.themeMode === 'auto' || s.themeMode === 'mist' || s.themeMode === 'dusk') {
        state.themeMode = s.themeMode;
      } else if (s.theme === 'dusk' || s.theme === 'mist') {
        // 旧版本只存 theme：视为用户手动选择，保持原有外观
        state.themeMode = s.theme;
      }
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
      if (typeof s.nlAutoOff === 'boolean') state.nlAutoOff = s.nlAutoOff;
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
  let wakeLockPending = false;
  async function syncWakeLock() {
    if (!('wakeLock' in navigator)) return;
    // 播放时默认允许手机自动熄屏：定时结束与淡出已由音频时钟接管，
    // 熄屏后声音依旧准时停止。只有进入夜灯、或手动开启「保持常亮」才锁屏。
    const wantsLock = () => (state.nightLightOpen && !state.nlOff) || (state.isPlaying && state.keepAwake);
    const shouldHold = wantsLock();
    // 申请是异步的：期间不重复申请，否则多出来的锁无人释放，屏幕会一直亮着
    if (wakeLockPending) return;
    try {
      if (shouldHold && !wakeLockSentinel && document.visibilityState === 'visible') {
        wakeLockPending = true;
        let sentinel;
        try {
          sentinel = await navigator.wakeLock.request('screen');
        } finally {
          wakeLockPending = false;
        }
        wakeLockSentinel = sentinel;
        sentinel.addEventListener('release', () => {
          if (wakeLockSentinel === sentinel) wakeLockSentinel = null;
        });
        // 等待期间可能已经暂停或退出夜灯
        if (!wantsLock()) await sentinel.release();
      } else if (!shouldHold && wakeLockSentinel) {
        await wakeLockSentinel.release();
        wakeLockSentinel = null;
      }
    } catch (e) {}
  }

  window.addEventListener('pagehide', flushSession);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flushSession();
    if (document.visibilityState === 'visible') {
      // 手机息屏/切后台期间系统可能挂起定时器，回到前台立刻校准自动外观
      syncAutoTheme();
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
    if (previewBackup && Date.now() >= previewEndsAt) {
      endPreview(false);
    }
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
  const THEME_MODES = ['auto', 'mist', 'dusk'];
  let themeTransitionTimer = null;

  // 自动外观：夜间 21:00–06:00（或系统深色偏好）用低眩光暮色，其余用暖底晨雾。
  // 必须与 index.html 首屏防闪白脚本保持一致，否则冷启动会先深后浅地闪一下。
  const darkSchemeQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function themeByClock() {
    const h = new Date().getHours();
    return (h >= 21 || h < 6 || (darkSchemeQuery && darkSchemeQuery.matches)) ? 'dusk' : 'mist';
  }

  function applyTheme(next, withTransition) {
    if (next !== 'mist' && next !== 'dusk') return false;
    if (state.theme === next) return false;
    // 只在真正换肤的瞬间启用配色过渡，避免常驻 transition 拖慢滚动与动画
    if (withTransition && !prefersReduced) {
      document.documentElement.classList.add('theme-shifting');
      if (themeTransitionTimer) clearTimeout(themeTransitionTimer);
      themeTransitionTimer = setTimeout(() => {
        document.documentElement.classList.remove('theme-shifting');
      }, 520);
    }
    state.theme = next;
    syncThemeUI();
    return true;
  }

  // 运行时跟随时间：跨过 21:00 / 06:00 自动换肤；夜灯开启时不打扰。
  function syncAutoTheme() {
    if (state.themeMode !== 'auto' || state.nightLightOpen) return;
    const next = themeByClock();
    if (next === state.theme) return;
    applyTheme(next, true);
    persistSession();
    showToast(next === 'dusk' ? '已随夜色切换到暮色' : '天亮了，已切换回晨雾');
  }

  function syncThemeUI() {
    document.documentElement.setAttribute('data-theme', state.theme);
    const isDusk = state.theme === 'dusk';
    if (state.themeMode === 'auto') {
      themeIconWrap.innerHTML = AUTO_THEME_SVG;
      themeLabel.textContent = '自动';
      themeToggleBtn.setAttribute('aria-label', '外观：自动跟随时间，点按切换为晨雾');
      themeToggleBtn.title = '自动跟随时间 · 当前' + (isDusk ? '暮色' : '晨雾');
    } else {
      themeIconWrap.innerHTML = isDusk ? SUN_SVG : DUSK_SVG;
      themeLabel.textContent = isDusk ? '暮色' : '晨雾';
      themeToggleBtn.setAttribute('aria-label', '外观：' + (isDusk ? '暮色' : '晨雾') + '，点按切换外观模式');
      themeToggleBtn.title = '手动外观 · 点按切换';
    }
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', state.nightLightOpen ? '#070504' : (isDusk ? '#10142a' : '#fbf5ec'));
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
    const idx = THEME_MODES.indexOf(state.themeMode);
    state.themeMode = THEME_MODES[(idx + 1) % THEME_MODES.length];
    if (state.themeMode === 'auto') {
      applyTheme(themeByClock(), true);
      showToast('外观已设为自动跟随时间');
    } else {
      applyTheme(state.themeMode, true);
      showToast(state.themeMode === 'dusk' ? '已固定为暮色外观' : '已固定为晨雾外观');
    }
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
    renderNlCalm();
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
    if (!state.isPlaying) {
      stopCalmBoost(true);
      return;
    }

    // 强度曲线写在音频时钟上；JS 定时器只负责显示和画波形。
    if (typeof audio.startCalmBoost === 'function') {
      audio.startCalmBoost(Math.max(1, state.calmBoostRemainSec));
    }

    if (calmBoostTimer) clearInterval(calmBoostTimer);
    const tickBoost = () => {
      if (!state.calmBoostActive) return;
      const audioRemain = typeof audio.getCalmBoostRemaining === 'function' ? audio.getCalmBoostRemaining() : null;
      const elapsedFallback = (performance.now() - calmBoostStartMs) / 1000;
      const remain = audioRemain !== null && audioRemain !== undefined
        ? audioRemain
        : Math.max(0, CALM_BOOST_TOTAL_SEC - elapsedFallback);
      state.calmBoostRemainSec = remain;

      if (remain <= 0) {
        stopCalmBoost(true);
        showToast('3 分钟安抚加强已柔和回落');
        return;
      }

      const elapsed = CALM_BOOST_TOTAL_SEC - Math.max(0, Math.min(CALM_BOOST_TOTAL_SEC, remain));
      const curve = computeCalmBoostCurve(elapsed, remain);
      state.calmBoostLevel = curve;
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
    activeTrackCount.textContent = list.length ? `已开启 ${list.length} / ${TRACKS.length}` : '尚未开启';
    if (miniMix) {
      miniMix.textContent = list.length ? summary : '尚未开启声景';
    }
    syncMediaSession();
  }

  /** 整块重绘时保住键盘焦点，否则焦点掉回 body，下一次空格会误触播放 */
  function replaceHtmlKeepingFocus(container, html, attr) {
    const active = document.activeElement;
    const key = active && container.contains(active) ? active.getAttribute(attr) : null;
    container.innerHTML = html;
    if (key === null) return;
    const next = Array.from(container.querySelectorAll('[' + attr + ']')).find(el => el.getAttribute(attr) === key);
    if (next) next.focus({ preventScroll: true });
  }

  function renderAgePresets() {
    replaceHtmlKeepingFocus(ageGrid, AGE_PRESETS.map(p => {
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
    }).join(''), 'data-age');

    const cur = AGE_PRESETS.find(p => p.id === state.currentAgeId) || AGE_PRESETS[0];
    if (cur) {
      ageTipBanner.textContent = cur.tip;
      nlAgeLabel.textContent = `${cur.range} · ${cur.tag}`;
    }
  }

  function renderScenarioRecipes() {
    if (!sceneStrip) return;
    replaceHtmlKeepingFocus(sceneStrip, SCENE_RECIPES.map(r => {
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
    }).join(''), 'data-scene');

    const activeRecipe = SCENE_RECIPES.find(r => r.id === state.activeSceneId);
    if (activeRecipe) {
      const mins = typeof activeRecipe.minutes === 'number' ? activeRecipe.minutes : 45;
      const durText = mins === 0 ? '持续' : `${mins} 分钟`;
      const warmText = activeRecipe.toneWarmth === 'deep' ? ' · 夜深柔音' : '';
      sceneStatusMeta.textContent = `${activeRecipe.name} · ${durText}${warmText}`;
    } else {
      sceneStatusMeta.textContent = '一键切换声景与柔音';
    }
  }

  function clearActiveScene() {
    if (state.activeSceneId !== null) {
      state.activeSceneId = null;
      renderScenarioRecipes();
    }
  }

  function renderTracks() {
    const hadFocus = tracksGrid.contains(document.activeElement);
    replaceHtmlKeepingFocus(tracksGrid, TRACKS.map((t, i) => {
      const isMelody = t.group === 'melody';
      const startsGroup = i === 0 || isMelody !== (TRACKS[i - 1].group === 'melody');
      const heading = startsGroup
        ? `<h3 class="pad-group">${isMelody ? '旋律 <span>同时播一首</span>' : '环境声 <span>可叠加</span>'}</h3>`
        : '';
      const st = state.tracks[t.id];
      const pct = Math.round(st.volume * 100);
      const iconSvg = TRACK_ICONS[t.id] || TRACK_ICONS.pink;
      const ariaText = t.name + '，' + (st.enabled ? '已开启' : '已关闭') + '，音量 ' + pct + '%';
      return `
        ${heading}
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
    }).join(''), 'data-toggle-track');

    const enabledCount = getEnabledCount();
    const hasHidden = enabledCount > 0 && enabledCount < TRACKS.length;
    const collapsed = !state.tracksShowAll && hasHidden;
    tracksGrid.classList.toggle('is-collapsed', collapsed);
    if (toggleTracksBtn) {
      toggleTracksBtn.hidden = !hasHidden;
      toggleTracksBtn.textContent = state.tracksShowAll ? '收起未启用的声音' : `展开其余 ${TRACKS.length - enabledCount} 种声音 · 含 ${TRACKS.filter(t => t.group === 'melody' && !state.tracks[t.id].enabled).length} 首旋律`;
      toggleTracksBtn.setAttribute('aria-expanded', String(state.tracksShowAll));
      // 刚关掉的声景会随折叠隐藏，焦点改放到「展开」按钮上
      const focused = document.activeElement;
      if (hadFocus && (!tracksGrid.contains(focused) || focused.offsetParent === null)) {
        toggleTracksBtn.focus({ preventScroll: true });
      }
    }

    renderNowPlayingSummary();
  }

  function renderTimerUI() {
    const isContinuous = state.timerTotalSec === 0;
    const idle = !state.isPlaying;
    countdownDisplay.classList.toggle('is-text-mode', isContinuous || idle);

    if (idle) {
      // 还没开始时不显示一个看似正在倒计时的「45:00」。
      const presetMins = Math.max(1, Math.round(state.timerTotalSec / 60));
      // 中途暂停时如实告诉用户还剩多少，再按播放会从这里继续
      const isPaused = !isContinuous && state.timerRemainSec > 0 && state.timerRemainSec < state.timerTotalSec;
      const idleText = isContinuous ? '持续播放' : (isPaused ? '已暂停' : '准备就绪');
      countdownDisplay.textContent = idleText;
      if (countdownHint) {
        countdownHint.textContent = isContinuous
          ? '尚未开始 · 点按播放'
          : (isPaused
            ? `剩余约 ${Math.max(1, Math.ceil(state.timerRemainSec / 60))} 分钟 · 点按继续`
            : `已预设 ${presetMins} 分钟 · 点按播放`);
      }
      if (miniTime) miniTime.textContent = idleText;
      nlTimeDisplay.classList.add('is-text-mode');
      nlTimeDisplay.textContent = idleText;
      timerProgressBar.style.transform = isContinuous ? 'scaleX(1)' : 'scaleX(0)';
      countdownSub.textContent = isContinuous ? '持续播放 · 手动停止' : `停止前 ${state.fadeDurationSec} 秒柔和渐弱`;
    } else {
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

      if (isContinuous) {
        timerProgressBar.style.transform = 'scaleX(1)';
        countdownSub.textContent = '正在持续安抚，需手动暂停';
      } else {
        const ratio = Math.max(0, Math.min(1, state.timerRemainSec / state.timerTotalSec));
        timerProgressBar.style.transform = `scaleX(${ratio})`;
        if (state.timerRemainSec <= state.fadeDurationSec) {
          countdownSub.textContent = `正在柔和渐弱静音（剩 ${Math.max(1, Math.ceil(state.timerRemainSec))} 秒）`;
        } else {
          countdownSub.textContent = `停止前 ${state.fadeDurationSec} 秒柔和渐弱`;
        }
      }
    }

    syncNightLightDim();

    document.title = state.isPlaying
      ? (isContinuous ? '播放中 · 小眠' : `${formatTime(state.timerRemainSec)} · 小眠`)
      : '小眠';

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
    if (playToggleLabel) playToggleLabel.textContent = state.isPlaying ? '暂停' : '开始播放';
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
    nlVolumeSlider.value = String(pct);
    syncSliderFill(nlVolumeSlider);
    nlVolumeText.textContent = pct > 65 ? '偏大' : pct + '%';
    if (pct > 65) {
      masterVolText.classList.add('warn');
      masterVolText.innerHTML = `${formatPctHtml(pct)} · 音量偏大`;
      volumeSafetyNote.classList.add('warn');
      volumeSafetyNote.textContent = '现在的主音量偏大。手机音量不等于环境分贝，建议调低一些，让宝宝身旁的声音像轻声说话。';
    } else {
      masterVolText.classList.remove('warn');
      masterVolText.innerHTML = `${formatPctHtml(pct)} · 轻声档`;
      volumeSafetyNote.classList.remove('warn');
      volumeSafetyNote.textContent = '手机音量不等于环境分贝。请把手机放在距小床 1–2 米处，调到宝宝身旁听来像轻声说话。';
    }
  }

  function renderSavedPresets() {
    if (!state.savedPresets.length) {
      savedPresetsRow.classList.add('empty');
      savedPresetsRow.innerHTML =
        '<div class="empty-note saved-empty">' +
          '<span class="empty-note-icon">' + EMPTY_MOON_SVG + '</span>' +
          '<p>还没有收藏。调好一组声景后输入名字保存，下次一键就能用。</p>' +
        '</div>';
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
    replaceHtmlKeepingFocus(guideAgeGrid, AGE_PRESETS.map(p => {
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
    }).join(''), 'data-guide-age');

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
    // 抽屉有 visibility 过渡；等首帧可见后再移焦点，否则 focus() 会被浏览器忽略。
    window.setTimeout(() => {
      if (state.guideOpen) closeGuideBtn.focus();
    }, 40);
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
  /** 旋律同时只播一首：开启一首时关掉其他，返回被关掉的音轨 id */
  function muteOtherMelodies(id) {
    const track = TRACKS.find(t => t.id === id);
    if (!track || track.group !== 'melody') return [];
    const others = TRACKS.filter(t => t.group === 'melody' && t.id !== id && state.tracks[t.id].enabled).map(t => t.id);
    others.forEach(other => {
      state.tracks[other].enabled = false;
      if (state.isPlaying) audio.stopTrack(other);
    });
    return others;
  }

  /** 只改一张卡的开关外观，不重绘：拖动推子时重绘会打断手势 */
  function paintPadState(id, enabled) {
    const pad = tracksGrid.querySelector(`[data-track-card="${id}"]`);
    if (!pad) return;
    const track = TRACKS.find(t => t.id === id);
    pad.classList.toggle('enabled', enabled);
    pad.querySelector('.pad-slider').classList.toggle('is-off', !enabled);
    pad.querySelector('.pad-state').textContent = enabled ? '开' : '关';
    const toggle = pad.querySelector('.pad-toggle');
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.setAttribute('aria-label', `${track.name}，${enabled ? '已开启' : '已关闭'}，音量 ${Math.round(state.tracks[id].volume * 100)}%`);
  }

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
    if (previewBackup) endPreview(true);
    state.currentAgeId = preset.id;
    state.activeSceneId = null;
    state.tracksShowAll = false;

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
    if (previewBackup) endPreview(true);
    state.activeSceneId = recipe.id;
    state.tracksShowAll = false;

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
    // 以状态里的剩余时间为准（用户刚改过时它才是新的），再写回音频时钟。
    // 结束提示音和定时结束必须始终用同一个结束点，改时长 / 改淡出 / 收回时一起重排。
    const timed = state.timerTotalSec > 0 && state.timerRemainSec > 0;
    const remain = Math.max(0, state.timerRemainSec);
    state.sessionEndsAt = timed ? Date.now() + remain * 1000 : 0;
    if (typeof audio.updateSession === 'function') {
      audio.updateSession(timed ? remain : 0, state.fadeDurationSec);
    }
    if (typeof audio.cancelEndChime === 'function') {
      audio.cancelEndChime();
    }
    if (timed && state.endChime && typeof audio.scheduleEndChime === 'function') {
      audio.scheduleEndChime(remain);
    }
  }

  function setTimerMinutes(minutes, silent) {
    const m = Math.max(0, Math.min(240, Number(minutes) || 0));
    // 播放中改动时长时保留已经播出的部分：点「45 分」不应该让正在进行的计时归零重来；
    // 没在播放时选时长就是要一段完整的新定时
    const elapsed = state.isPlaying && state.timerTotalSec > 0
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
    state.sessionEndsAt = 0;
    const myToken = ++playSessionToken;
    hideSleepFeedback();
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
      // 把结束时间、淡出曲线和结束提示音一起交给音频时钟。
      // 即使页面被系统挂起，到点也会柔和静音并准时提示。
      syncAudioSession();
      startCountdownLoop();
    }
  }

  async function togglePlay() {
    if (!state.isPlaying) {
      await startPlayback();
    } else {
      // 试听途中按暂停：先还原原混音；若试听前本就没在播放，这一步已经停下
      if (previewBackup) endPreview(true);
      if (state.isPlaying) pausePlayback(false);
    }
  }

  function pausePlayback(completed) {
    playSessionToken++;
    state.isPlaying = false;
    stopCountdownLoop();
    if (state.calmBoostActive) {
      stopCalmBoost(true);
    }
    audio.stopAllGentle({ keepChime: Boolean(completed) });
    const entry = recordSleepSession(completed);
    // 一段定时播完就归位，下次播放从完整时长开始
    if (completed) state.timerRemainSec = state.timerTotalSec;
    renderPlayState();
    renderTimerUI();
    if (completed) {
      nlStatusLabel.textContent = '定时结束 · 已柔和静音';
      // 手机被锁屏过、事后才补上的结束不熄灯：用户正拿起手机看屏幕
      if (state.nightLightOpen && state.nlAutoOff && Date.now() - state.sessionEndsAt < 5000) setNightLightOff(true);
      showToast('定时结束，已柔和静音');
    }
    if (entry) showSleepFeedback(entry);
  }

  let countdownInterval = null;
  function startCountdownLoop() {
    stopCountdownLoop();
    let lastTs = Date.now();
    let lastClockRemain = null;
    let lastShownSec = null;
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
        // 界面只精确到秒，秒数没变就不碰 DOM
        const shownSec = Math.ceil(state.timerRemainSec);
        if (shownSec !== lastShownSec) {
          lastShownSec = shownSec;
          renderTimerUI();
        }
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

  /** frames：距上一帧相当于多少个 60Hz 帧，使动画速度与实际刷新率无关 */
  function drawMistHorizonFrame(frames = 1) {
    const w = waveCanvas.width;
    const h = waveCanvas.height;
    wCtx.clearRect(0, 0, w, h);

    const energy = typeof audio.getEnergyLevel === 'function' ? audio.getEnergyLevel() : 0;
    const rawBars = (state.isPlaying && typeof audio.getFrequencyBars === 'function')
      ? audio.getFrequencyBars(16)
      : null;

    const barEase = 1 - Math.pow(1 - 0.18, frames);
    for (let i = 0; i < 16; i++) {
      const target = (rawBars && typeof rawBars[i] === 'number') ? rawBars[i] : 0;
      smoothedBars[i] += (target - smoothedBars[i]) * barEase;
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
      wavePhase += (state.isPlaying ? (0.02 + energy * 0.012) : 0.0018) * frames;
    }

    const isDusk = state.theme === 'dusk';
    const isWarm = state.toneWarmth === 'deep';

    let colA;
    let colB;
    if (isDusk) {
      colA = isWarm ? 'rgba(255, 196, 128, 0.15)' : 'rgba(190, 204, 255, 0.10)';
      colB = isWarm ? 'rgba(255, 196, 128, 0.22)' : 'rgba(255, 205, 128, 0.16)';
    } else {
      colA = isWarm ? 'rgba(255, 200, 134, 0.15)' : 'rgba(255, 240, 210, 0.11)';
      colB = isWarm ? 'rgba(255, 200, 134, 0.23)' : 'rgba(255, 210, 136, 0.17)';
    }

    const calmLift = state.calmBoostActive ? state.calmBoostLevel * 4.5 : 0;
    const baseAmp = state.isPlaying ? (1 + energy * 1.65) : 0.44;

    const drawSpectrumRibbon = (baseY, ampScale, freq, speed, isForeground, fillStyle) => {
      wCtx.beginPath();
      wCtx.moveTo(0, h);
      // 最后一点必须落在右边缘上，否则右侧会露出缺口
      for (let x = 0; ; x = Math.min(x + 6, w)) {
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
        if (x >= w) break;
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
    if (!shouldAnimateMist()) return;
    // 缓慢的雾汐 30fps 已足够顺滑，整晚播放时明显省电；待机时更低
    const minInterval = state.isPlaying ? 30 : 42;
    const delta = nowMs - lastMistFrameMs;
    if (delta >= minInterval) {
      lastMistFrameMs = nowMs;
      drawMistHorizonFrame(Math.min(6, delta / (1000 / 60)));
    }
    if (!prefersReduced) {
      mistRafId = requestAnimationFrame(animateMistHorizon);
    }
  }

  let stageInView = true;
  function shouldAnimateMist() {
    return stageInView && !document.hidden && !state.nightLightOpen;
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      stageInView = entries[entries.length - 1].isIntersecting;
      syncMistHorizonLoop();
    }).observe(waveCanvas);
  }

  function syncMistHorizonLoop() {
    if (prefersReduced) {
      drawMistHorizonFrame();
      return;
    }
    if (!shouldAnimateMist()) {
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

  let logShowAll = false;
  let feedbackEntryId = null;
  let clearLogArmed = false;
  let clearLogArmTimer = null;

  function loadSleepLog() {
    try {
      const raw = localStorage.getItem(LOG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          state.sleepLog = parsed
            .filter(e => e && typeof e === 'object' && Number.isFinite(Number(e.ts)))
            .slice(0, MAX_LOG_ENTRIES);
        }
      }
    } catch (e) {}
  }

  function persistSleepLog() {
    try {
      localStorage.setItem(LOG_KEY, JSON.stringify(state.sleepLog));
    } catch (e) {}
  }

  function csvCell(value) {
    const s = value === null || value === undefined ? '' : String(value);
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function exportSleepLogCsv() {
    if (!state.sleepLog.length) {
      showToast('还没有可导出的睡眠记录');
      return;
    }
    const header = ['日期', '时间', '月龄', '声景/场景', '计划时长(分)', '实际时长(分)', '播放方式', '是否完整结束', '入睡反馈'];
    const lines = [header.map(csvCell).join(',')];

    state.sleepLog.forEach(e => {
      const d = new Date(e.ts);
      if (Number.isNaN(d.getTime())) return;
      const dateStr = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const timeStr = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      const age = AGE_PRESETS.find(p => p.id === e.ageId);
      const feedback = e.sleepSuccess === true ? '已入睡' : (e.sleepSuccess === false ? '未入睡' : '未反馈');
      const row = [
        dateStr,
        timeStr,
        age ? age.range : '',
        e.sceneName || '',
        e.continuous ? '持续' : (e.minutes || 0),
        e.usedMinutes || 0,
        e.continuous ? '持续播放' : '定时播放',
        e.completed ? '是' : '否（提前停止）',
        feedback
      ];
      lines.push(row.map(csvCell).join(','));
    });

    try {
      const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const d = new Date();
      const stamp = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
      a.href = url;
      a.download = 'xiaomian-sleep-log-' + stamp + '.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      showToast('已导出 ' + state.sleepLog.length + ' 条睡眠记录');
    } catch (err) {
      showToast('导出失败，请稍后再试');
    }
  }

  /** 记下这次用了哪种声景、播了多久；是否入睡由用户稍后反馈。 */
  function recordSleepSession(completed) {
    // 息屏期间声音早已准时停下，但这里可能到第二天早上才执行：以应当结束的时刻为准
    const endedAt = completed && state.sessionEndsAt ? Math.min(Date.now(), state.sessionEndsAt) : Date.now();
    const elapsedSec = state.sessionStartedAt ? (endedAt - state.sessionStartedAt) / 1000 : 0;
    // 不足 10 秒的误触不记录
    if (elapsedSec < 10) {
      state.sessionStartedAt = 0;
      return null;
    }
    const elapsedMin = Math.max(1, Math.round(elapsedSec / 60));
    const continuous = state.timerTotalSec <= 0;
    const usedMin = elapsedMin;
    const totalMin = continuous ? 0 : Math.round(state.timerTotalSec / 60);

    const scene = SCENE_RECIPES.find(r => r.id === state.activeSceneId);
    const age = AGE_PRESETS.find(p => p.id === state.currentAgeId);
    const sceneName = scene ? scene.name : (age ? age.range + ' ' + age.tag : '自定义混音');

    const entry = {
      id: 's_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      ts: endedAt,
      ageId: state.currentAgeId,
      sceneId: state.activeSceneId || null,
      sceneName: sceneName,
      minutes: totalMin,
      usedMinutes: usedMin,
      continuous: continuous,
      completed: Boolean(completed),
      sleepSuccess: null
    };
    state.sleepLog.unshift(entry);
    state.sleepLog = state.sleepLog.slice(0, MAX_LOG_ENTRIES);
    state.sessionStartedAt = 0;
    persistSleepLog();
    renderSleepLog();
    return entry;
  }

  function renderSleepStats() {
    if (!sleepStats || !sleepChart) return;
    if (!state.sleepLog.length) {
      sleepStats.hidden = true;
      sleepChart.innerHTML = '';
      return;
    }

    const dayMs = 24 * 3600 * 1000;
    const today0 = new Date();
    today0.setHours(0, 0, 0, 0);
    const todayStart = today0.getTime();
    const buckets = [];
    for (let i = 6; i >= 0; i--) {
      const start = todayStart - i * dayMs;
      buckets.push({ start, minutes: 0, count: 0 });
    }

    state.sleepLog.forEach(e => {
      const d = new Date(e.ts);
      if (Number.isNaN(d.getTime())) return;
      d.setHours(0, 0, 0, 0);
      const diffDays = Math.round((todayStart - d.getTime()) / dayMs);
      if (diffDays < 0 || diffDays > 6) return;
      const bucket = buckets[6 - diffDays];
      bucket.minutes += Number(e.usedMinutes) || 0;
      bucket.count += 1;
    });

    const maxMin = Math.max(20, ...buckets.map(b => b.minutes));
    const dowNames = ['日', '一', '二', '三', '四', '五', '六'];
    sleepChart.innerHTML = buckets.map((b, i) => {
      const d = new Date(b.start);
      const isToday = i === 6;
      const heightPct = b.minutes > 0 ? Math.max(8, Math.round((b.minutes / maxMin) * 100)) : 0;
      const label = isToday ? '今' : dowNames[d.getDay()];
      const tip = `${d.getMonth() + 1}月${d.getDate()}日 · ${b.count} 次 · ${b.minutes} 分钟`;
      const bar = b.minutes > 0
        ? `<span class="sleep-bar" style="height:${heightPct}%"></span>`
        : '<span class="sleep-bar is-zero"></span>';
      return (
        `<div class="sleep-bar-col${isToday ? ' is-today' : ''}" title="${escapeHtml(tip)}" aria-label="${escapeHtml(tip)}">` +
          `<span class="sleep-bar-val">${b.minutes > 0 ? b.minutes : ''}</span>` +
          `<span class="sleep-bar-track">${bar}</span>` +
          `<span class="sleep-bar-dow">${label}</span>` +
        `</div>`
      );
    }).join('');

    if (sleepRateMeta) {
      const feedback = state.sleepLog.filter(e => e.sleepSuccess === true || e.sleepSuccess === false);
      if (feedback.length) {
        const slept = feedback.filter(e => e.sleepSuccess === true).length;
        const rate = Math.round((slept / feedback.length) * 100);
        sleepRateMeta.textContent = `入睡反馈 ${feedback.length} 次 · 成功率 ${rate}%`;
      } else {
        sleepRateMeta.textContent = '暂停后可记录是否入睡';
      }
    }
    sleepStats.hidden = false;
  }

  function renderSleepLog() {
    if (!sleepLogList) return;
    renderSleepStats();
    if (!state.sleepLog.length) {
      sleepLogList.innerHTML =
        '<div class="empty-note">' +
          '<span class="empty-note-icon">' + EMPTY_MOON_SVG + '</span>' +
          '<p>还没有睡眠记录。开始一次播放后，这里会记下用了哪种声景、播了多久。</p>' +
        '</div>';
      logSummaryMeta.textContent = '还没有记录';
      if (toggleLogListBtn) toggleLogListBtn.hidden = true;
      return;
    }

    const now = Date.now();
    const week = 7 * 24 * 3600 * 1000;
    const recent = state.sleepLog.filter(e => now - e.ts < week);
    const avg = recent.length
      ? Math.round(recent.reduce((sum, e) => sum + (Number(e.usedMinutes) || 0), 0) / recent.length)
      : 0;
    logSummaryMeta.textContent = recent.length
      ? '近 7 天 ' + recent.length + ' 次 · 平均 ' + avg + ' 分钟'
      : '共 ' + state.sleepLog.length + ' 次记录';

    const visible = logShowAll ? state.sleepLog : state.sleepLog.slice(0, 8);
    sleepLogList.innerHTML = visible.map(e => {
      const d = new Date(e.ts);
      const time = (d.getMonth() + 1) + '-' + d.getDate() + ' ' +
        String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      const dur = e.continuous
        ? '持续 ' + e.usedMinutes + ' 分钟'
        : (e.completed ? e.minutes + ' 分钟' : '用时 ' + e.usedMinutes + ' 分钟');
      const tag = (e.completed || e.continuous) ? '' : ' · 提前停';
      const resultTag = e.sleepSuccess === true
        ? ' <span class="log-result is-slept">已入睡</span>'
        : (e.sleepSuccess === false ? ' <span class="log-result is-awake">未入睡</span>' : '');
      return (
        '<div class="log-item' + (e.completed || e.continuous ? '' : ' is-short') + '">' +
          '<span class="log-item-main">' + escapeHtml(time) + ' · ' + escapeHtml(e.sceneName) + '</span>' +
          '<span class="log-item-meta">' + escapeHtml(dur) + escapeHtml(tag) + resultTag + '</span>' +
        '</div>'
      );
    }).join('');
    if (toggleLogListBtn) {
      toggleLogListBtn.hidden = state.sleepLog.length <= 8;
      toggleLogListBtn.textContent = logShowAll ? '收起记录' : `查看全部 ${state.sleepLog.length} 条`;
      toggleLogListBtn.setAttribute('aria-expanded', String(logShowAll));
    }
  }

  function hideSleepFeedback() {
    if (!sleepFeedback) return;
    sleepFeedback.hidden = true;
    feedbackEntryId = null;
  }

  function showSleepFeedback(entry) {
    if (!sleepFeedback || !entry) return;
    feedbackEntryId = entry.id || null;
    sleepFeedback.hidden = false;
  }

  /* ---------- 阶梯减量助手 ---------- */

  let taperStartArmed = false;
  let taperArmTimer = null;

  function loadTaper() {
    try {
      const raw = localStorage.getItem(TAPER_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return;
      let snapshot = null;
      if (parsed.snapshot && typeof parsed.snapshot === 'object') {
        const s = parsed.snapshot;
        const mv = Number(s.masterVolume);
        const tt = Number(s.timerTotalSec);
        const tr = Number(s.timerRemainSec);
        if (Number.isFinite(mv) && Number.isFinite(tt) && Number.isFinite(tr)) {
          const total = Math.max(0, Math.min(240 * 60, tt));
          snapshot = {
            masterVolume: Math.max(0.05, Math.min(1, mv)),
            timerTotalSec: total,
            timerRemainSec: total === 0 ? 0 : Math.max(0, Math.min(total, tr))
          };
        }
      }
      state.taper = {
        active: Boolean(parsed.active),
        startedAt: Number(parsed.startedAt) || 0,
        baseVolume: Number.isFinite(Number(parsed.baseVolume))
          ? Math.max(0.05, Math.min(1, Number(parsed.baseVolume)))
          : state.masterVolume,
        appliedStep: typeof parsed.appliedStep === 'number' ? parsed.appliedStep : -1,
        snapshot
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

    const vol = Math.max(0.05, Math.min(1, state.taper.baseVolume * step.volumeFactor));
    state.masterVolume = vol;
    masterVolSlider.value = String(Math.round(vol * 100));
    audio.setMasterVolume(vol);
    renderVolumeSafety();

    if (step.minutes > 0) {
      const target = step.minutes * 60;
      const wasTimed = state.timerTotalSec > 0;
      const previousRemain = state.timerRemainSec;
      state.timerTotalSec = target;
      // 正在计时且此前有剩余时间时沿用剩余时间：到该降档时只把总时长
      // 收紧到计划值（不能把今晚已经走过的计时悄悄归零）；
      // 只有从「持续播放」切到定时，或尚未开始播放时，才按整段计时。
      state.timerRemainSec = state.isPlaying && wasTimed
        ? Math.min(Math.max(1, previousRemain), target)
        : target;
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
      if (taperCard) taperCard.classList.toggle('is-armed', taperStartArmed);
      taperToggleBtn.textContent = taperStartArmed ? '确认开始？' : '开始减量';
      taperStatus.textContent = taperStartArmed ? '再点一次确认 · 之后每 3 天自动降一档' : '未开启';
      return;
    }
    if (taperCard) taperCard.classList.remove('is-armed');
    const idx = currentTaperStepIndex();
    const step = TAPER_STEPS[idx] || TAPER_STEPS[0];
    const next = TAPER_STEPS[idx + 1];
    let nextText = '全部步骤已完成';
    if (next) {
      const nextAt = new Date(t.startedAt + next.days * 86400000);
      const daysLeft = Math.max(1, Math.ceil((nextAt.getTime() - Date.now()) / 86400000));
      nextText = `下次 ${nextAt.getMonth() + 1}/${nextAt.getDate()}（${daysLeft} 天后）→ 音量 -${Math.round((1 - next.volumeFactor) * 100)}% · ${next.minutes} 分钟`;
    }
    taperToggleBtn.textContent = '结束并恢复';
    taperStatus.textContent = step.label + ' · ' + nextText;
  }

  function clearTaperStartArm() {
    taperStartArmed = false;
    if (taperArmTimer) {
      clearTimeout(taperArmTimer);
      taperArmTimer = null;
    }
    renderTaper();
  }

  function startTaperPlan() {
    state.taper = {
      active: true,
      startedAt: Date.now(),
      baseVolume: state.masterVolume,
      appliedStep: -1,
      snapshot: {
        masterVolume: state.masterVolume,
        timerTotalSec: state.timerTotalSec,
        timerRemainSec: state.timerRemainSec
      }
    };
    applyTaperStep(0, true);
    showToast('已开启阶梯减量计划，每 3 天自动降一档 · 可随时结束并恢复');
  }

  function stopTaperPlan() {
    const snapshot = state.taper.snapshot;
    state.taper.active = false;
    state.taper.appliedStep = -1;
    state.taper.snapshot = null;

    if (snapshot) {
      state.masterVolume = Math.max(0.05, Math.min(1, snapshot.masterVolume));
      if (masterVolSlider) masterVolSlider.value = String(Math.round(state.masterVolume * 100));
      audio.setMasterVolume(state.masterVolume);
      renderVolumeSafety();

      if (snapshot.timerTotalSec === 0) {
        state.timerTotalSec = 0;
        state.timerRemainSec = 0;
      } else {
        state.timerTotalSec = snapshot.timerTotalSec;
        state.timerRemainSec = state.isPlaying
          ? Math.min(state.timerRemainSec, snapshot.timerTotalSec)
          : snapshot.timerRemainSec;
      }
      if (state.isPlaying) syncAudioSession();
      renderTimerUI();
    }

    persistTaper();
    persistSession();
    renderTaper();
    showToast(snapshot ? '已结束减量计划，并恢复计划前的音量与定时' : '已结束阶梯减量计划');
  }

  /* ---------- 单轨试听 ---------- */

  let previewTimer = null;
  let previewBackup = null;
  let previewEndsAt = 0;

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

  async function startPreview(trackId) {
    const track = TRACKS.find(t => t.id === trackId);
    if (!track) return;

    if (!previewBackup) {
      flushSession(); // 先落盘原混音，别把临时的试听状态存进去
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
      await startPlayback();
    }
    if (!previewBackup || !state.previewMode || !state.isPlaying) {
      if (previewBackup) endPreview(true);
      return;
    }
    if (typeof audio.startPreviewWindow === 'function') {
      audio.startPreviewWindow(PREVIEW_SEC);
    }
    previewEndsAt = Date.now() + PREVIEW_SEC * 1000 + 250;
    showToast('试听「' + track.name + '」· ' + PREVIEW_SEC + ' 秒后自动结束');

    if (previewTimer) clearTimeout(previewTimer);
    previewTimer = setTimeout(() => endPreview(false), PREVIEW_SEC * 1000);
  }

  function endPreview(silent) {
    if (previewTimer) {
      clearTimeout(previewTimer);
      previewTimer = null;
    }
    if (typeof audio.endPreviewWindow === 'function') audio.endPreviewWindow();
    previewEndsAt = 0;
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
      // 试听不是一次睡眠记录；即使计时器在后台被延迟，也不要写入记录。
      state.sessionStartedAt = 0;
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
    if (file.size > 256 * 1024) {
      showToast('文件太大，请选择不超过 256 KB 的收藏文件');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const source = Array.isArray(parsed)
          ? parsed
          : (parsed && Array.isArray(parsed.presets) ? parsed.presets : null);
        if (!source || !source.length) {
          showToast('文件里没有可导入的收藏');
          return;
        }
        const list = source.slice(0, 60);
        let count = 0;
        list.forEach(p => {
          const preset = normalizePreset(p, 'p_' + Date.now().toString(36) + '_' + count);
          if (!preset) return;
          const normalized = preset.name.toLowerCase();
          state.savedPresets = state.savedPresets.filter(x => String(x.name).trim().toLowerCase() !== normalized);
          preset.id = 'p_' + Date.now().toString(36) + '_' + count + '_' + Math.random().toString(36).slice(2, 5);
          state.savedPresets.unshift(preset);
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
  let onboardReturnFocus = null;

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
        '" aria-pressed="' + (c.id === picked ? 'true' : 'false') +
        '" data-onboard-choice="' + escapeHtml(c.id) + '">' + escapeHtml(c.label) + '</button>';
    }).join('');
  }

  function openOnboarding() {
    if (!onboardOverlay) return;
    onboardReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    onboardIndex = 0;
    onboardPicked = { age: state.currentAgeId, scene: state.activeSceneId };
    renderOnboard();
    onboardOverlay.classList.add('is-open');
    onboardOverlay.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => {
      if (!onboardOverlay.classList.contains('is-open')) return;
      const firstChoice = onboardChoices.querySelector('.onboard-choice');
      (firstChoice || onboardNextBtn).focus();
    }, 40);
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
    const canRestore = onboardReturnFocus && onboardReturnFocus.isConnected &&
      typeof onboardReturnFocus.matches === 'function' &&
      onboardReturnFocus.matches('a[href], button, input, select, textarea, summary, [tabindex]');
    const target = canRestore ? onboardReturnFocus : playToggleBtn;
    onboardReturnFocus = null;
    if (target) {
      try { target.focus({ preventScroll: true }); } catch (e) {}
    }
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
      if (resetDefaultLabel) resetDefaultLabel.textContent = '重置混音';
      resetDefaultBtn.classList.remove('is-armed');
      setToneWarmth('standard', true);
      if (state.calmBoostActive) stopCalmBoost(true);
      applyAgePreset(state.currentAgeId, true);
      showToast('已重置为当前月龄默认混音');
      return;
    }
    resetArmed = true;
    if (resetDefaultLabel) resetDefaultLabel.textContent = '确认重置？';
    resetDefaultBtn.classList.add('is-armed');
    if (resetArmTimer) clearTimeout(resetArmTimer);
    resetArmTimer = setTimeout(function () {
      resetArmed = false;
      if (resetDefaultLabel) resetDefaultLabel.textContent = '重置混音';
      resetDefaultBtn.classList.remove('is-armed');
    }, 3000);
  }

  function getTopDialog() {
    if (onboardOverlay && onboardOverlay.classList.contains('is-open')) return onboardOverlay;
    if (state.nightLightOpen && nightLightOverlay) return nightLightOverlay;
    if (state.guideOpen && sleepGuideOverlay) return sleepGuideOverlay;
    return null;
  }

  function getDialogFocusable(container) {
    return Array.from(container.querySelectorAll(
      'a[href], button:not([disabled]):not([hidden]), input:not([disabled]):not([hidden]), ' +
      'select:not([disabled]):not([hidden]), textarea:not([disabled]):not([hidden]), summary, [tabindex]:not([tabindex="-1"])'
    )).filter(el => el.offsetParent !== null || el === document.activeElement);
  }

  /* ======================== Event Listeners ======================== */
  playToggleBtn.addEventListener('click', togglePlay);

  window.addEventListener('keydown', e => {
    if (e.key === 'Tab') {
      const dialog = getTopDialog();
      if (!dialog) return;
      const focusables = getDialogFocusable(dialog);
      if (!focusables.length) {
        e.preventDefault();
        if (typeof dialog.focus === 'function') dialog.focus();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (!dialog.contains(active)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
      return;
    }
    if (e.key === 'Escape') {
      if (state.nightLightOpen) {
        // 夜灯必须长按才能退出，避免睡梦中误触把灯关掉。
        // Esc 只取消正在进行的长按，不关闭夜灯。
        cancelUnlockHold();
        return;
      }
      if (installHint && !installHint.hidden) {
        closeInstallHint();
        return;
      }
      if (onboardOverlay && onboardOverlay.classList.contains('is-open')) {
        closeOnboarding();
        return;
      }
      if (state.guideOpen) {
        closeSleepGuide();
        return;
      }
    }
    if (e.code === 'Space' && !getTopDialog() && (!installHint || installHint.hidden)) {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'SUMMARY' ||
          (document.activeElement && document.activeElement.isContentEditable)) return;
      e.preventDefault();
      togglePlay();
    }
  });

  const onVolumeInput = e => {
    state.masterVolume = Number(e.target.value) / 100;
    audio.setMasterVolume(state.masterVolume);
    renderVolumeSafety();
    persistSession();
  };
  masterVolSlider.addEventListener('input', onVolumeInput);
  nlVolumeSlider.addEventListener('input', onVolumeInput);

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
    if (state.isPlaying) syncAudioSession();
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
    if (tr.enabled) muteOtherMelodies(id);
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
    if (previewBackup) previewBackup.tracks.find(s => s.id === id).volume = vol;
    clearActiveScene();
    syncSliderFill(slider);

    const label = tracksGrid.querySelector(`[data-vol-label="${id}"]`);
    if (label) label.innerHTML = formatPctHtml(pct);
    const fill = tracksGrid.querySelector(`[data-pad-fill="${id}"]`);
    if (fill) fill.style.width = `${pct}%`;

    if (!tr.enabled) {
      tr.enabled = true;
      muteOtherMelodies(id).forEach(other => paintPadState(other, false));
      paintPadState(id, true);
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
      if (state.isPlaying) syncAudioSession();
      persistSession();
      showToast(state.endChime ? '定时结束时将播放提示音' : '已关闭结束提示音');
    });
  }

  if (previewModeBtn) {
    previewModeBtn.addEventListener('click', togglePreviewMode);
  }

  if (toggleTracksBtn) {
    toggleTracksBtn.addEventListener('click', () => {
      state.tracksShowAll = !state.tracksShowAll;
      renderTracks();
    });
  }

  if (toggleLogListBtn) {
    toggleLogListBtn.addEventListener('click', () => {
      logShowAll = !logShowAll;
      renderSleepLog();
      const firstNew = sleepLogList.querySelectorAll('.log-item')[8];
      if (logShowAll && firstNew) firstNew.scrollIntoView({ block: 'nearest' });
    });
  }

  if (sleepFeedback) {
    sleepFeedback.addEventListener('click', e => {
      const btn = e.target.closest('[data-sleep-feedback]');
      if (!btn) return;
      const choice = btn.dataset.sleepFeedback;
      if (choice === 'dismiss') {
        hideSleepFeedback();
        return;
      }
      const entry = state.sleepLog.find(x => x.id && x.id === feedbackEntryId);
      if (entry) {
        entry.sleepSuccess = choice === 'yes';
        persistSleepLog();
        renderSleepLog();
        showToast(entry.sleepSuccess ? '已记录：宝宝入睡了' : '已记录：这次还没入睡');
      }
      hideSleepFeedback();
    });
  }

  if (taperToggleBtn) {
    taperToggleBtn.addEventListener('click', () => {
      if (state.taper.active) {
        clearTaperStartArm();
        stopTaperPlan();
        return;
      }
      if (!taperStartArmed) {
        taperStartArmed = true;
        renderTaper();
        if (taperArmTimer) clearTimeout(taperArmTimer);
        taperArmTimer = setTimeout(() => {
          taperArmTimer = null;
          taperStartArmed = false;
          renderTaper();
        }, 4000);
        showToast('再点一次确认开启 · 计划会保留开量前的音量与定时，可随时结束并恢复');
        return;
      }
      clearTaperStartArm();
      startTaperPlan();
    });
  }

  function resetClearLogArm() {
    clearLogArmed = false;
    if (clearLogArmTimer) {
      clearTimeout(clearLogArmTimer);
      clearLogArmTimer = null;
    }
    if (!clearLogBtn) return;
    clearLogBtn.textContent = '清空记录';
    clearLogBtn.classList.remove('is-armed');
  }

  if (exportLogBtn) {
    exportLogBtn.addEventListener('click', exportSleepLogCsv);
  }

  if (clearLogBtn) {
    clearLogBtn.addEventListener('click', () => {
      if (!state.sleepLog.length) {
        showToast('还没有可清空的记录');
        return;
      }
      if (!clearLogArmed) {
        clearLogArmed = true;
        clearLogBtn.textContent = '确认清空？';
        clearLogBtn.classList.add('is-armed');
        if (clearLogArmTimer) clearTimeout(clearLogArmTimer);
        clearLogArmTimer = setTimeout(resetClearLogArm, 3500);
        showToast('再次点按将清空全部睡眠记录');
        return;
      }
      resetClearLogArm();
      state.sleepLog = [];
      logShowAll = false;
      hideSleepFeedback();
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
      const picked = Array.from(onboardChoices.querySelectorAll('.onboard-choice'))
        .find(b => b.dataset.onboardChoice === btn.dataset.onboardChoice);
      if (picked) picked.focus();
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
      if (previewBackup) endPreview(true);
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
  let nlReturnFocus = null;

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

  let nlCalmArmed = false;
  let nlCalmArmTimer = null;

  function renderNlCalm() {
    const active = state.calmBoostActive;
    nlCalmBtn.classList.toggle('is-armed', nlCalmArmed);
    nlCalmBtn.setAttribute('aria-pressed', String(active));
    if (nlCalmArmed) nlCalmBtn.textContent = active ? '再点确认结束' : '再点确认安抚';
    else nlCalmBtn.textContent = active ? `安抚中 ${formatShortDuration(state.calmBoostRemainSec)}` : '安抚加强';
  }

  function resetNlCalmArm() {
    nlCalmArmed = false;
    clearTimeout(nlCalmArmTimer);
    renderNlCalm();
  }

  nlCalmBtn.addEventListener('click', () => {
    if (!nlCalmArmed) {
      nlCalmArmed = true;
      renderNlCalm();
      clearTimeout(nlCalmArmTimer);
      nlCalmArmTimer = setTimeout(resetNlCalmArm, 2600);
      return;
    }
    resetNlCalmArm();
    toggleCalmBoost();
  });

  /** 声音渐弱时灯光一起变暗；渐弱期间留一点余光，仍能看清按钮 */
  function syncNightLightDim() {
    let dark = 0;
    if (state.nlOff) {
      dark = 1;
    } else if (state.nlAutoOff && state.isPlaying && state.timerTotalSec > 0) {
      dark = 0.85 * Math.max(0, 1 - state.timerRemainSec / state.fadeDurationSec);
    }
    nlVeil.style.opacity = String(Number(dark.toFixed(3)));
  }

  function setNightLightOff(off) {
    state.nlOff = off;
    nlVeil.classList.toggle('is-off', off);
    syncNightLightDim();
    syncWakeLock(); // 熄灯后允许手机自动熄屏
  }

  nlVeil.addEventListener('click', () => setNightLightOff(false));
  nightLightOverlay.addEventListener('keydown', e => {
    if (!state.nlOff) return;
    e.preventDefault();
    e.stopPropagation();
    setNightLightOff(false);
  }, true);

  nlAutoOffBtn.addEventListener('click', () => {
    state.nlAutoOff = !state.nlAutoOff;
    updateNightLightStyle();
    syncNightLightDim();
    persistSession();
  });

  function updateNightLightStyle() {
    nlBrightnessText.textContent = state.nlBrightness + '%';
    nlAutoOffBtn.textContent = `随定时熄灯：${state.nlAutoOff ? '开' : '关'}`;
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
    resetNlCalmArm();
    state.nightLightOpen = false;
    setNightLightOff(false);
    nightLightOverlay.classList.remove('open');
    nightLightOverlay.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    if (!state.guideOpen) {
      document.body.style.overflow = '';
    }
    syncThemeUI();
    // 夜灯期间跳过的自动换肤，退出夜灯时立刻补上
    syncAutoTheme();
    syncWakeLock();
    syncMistHorizonLoop();
    syncMiniPlayerVisibility();
    const target = nlReturnFocus && nlReturnFocus.isConnected ? nlReturnFocus : openNightLightBtn;
    nlReturnFocus = null;
    if (target) {
      try { target.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  openNightLightBtn.addEventListener('click', () => {
    hideToast();
    nlReturnFocus = document.activeElement instanceof HTMLElement && !nightLightOverlay.contains(document.activeElement)
      ? document.activeElement
      : openNightLightBtn;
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
    try { unlockHoldBtn.focus({ preventScroll: true }); } catch (e) {}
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
  unlockHoldBtn.addEventListener('keydown', e => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (e.repeat) return;
    startUnlockHold(e);
  });
  unlockHoldBtn.addEventListener('keyup', e => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      cancelUnlockHold();
    }
  });
  unlockHoldBtn.addEventListener('blur', cancelUnlockHold);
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

  /* ======================== PWA Install Prompt ======================== */
  let deferredInstallPrompt = null;
  const isStandalone = Boolean(
    window.matchMedia && window.matchMedia('(display-mode: standalone)').matches ||
    navigator.standalone === true
  );
  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|Chrome|Android/.test(ua);

  function hideInstallEntry() {
    if (installAppBtn) installAppBtn.hidden = true;
    if (installHint) installHint.hidden = true;
  }

  function openInstallHint() {
    if (!installHint || !installHintText) return;
    installHintText.textContent = isIOS
      ? '点按 Safari 底部工具栏的「分享」按钮，向下找到「添加到主屏幕」，再点「添加」。'
      : '在浏览器菜单中选择「安装应用」或「添加到主屏幕」，即可把小眠固定到桌面。';
    installHint.hidden = false;
  }

  function closeInstallHint() {
    if (installHint) installHint.hidden = true;
    if (installAppBtn) installAppBtn.focus({ preventScroll: true });
  }

  if (!isStandalone) {
    // Chromium 系：拿到原生安装事件后给一键安装按钮
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (installAppBtn) {
        installAppBtn.hidden = false;
        installAppBtn.setAttribute('aria-label', '把小眠安装到主屏幕');
      }
      if (installAppLabel) installAppLabel.textContent = '安装';
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      hideInstallEntry();
      showToast('已安装到主屏幕，下次可全屏离线打开');
    });

    // iOS Safari 不派发 beforeinstallprompt，改为提供轻量指引
    if (isIOS && isSafari && installAppBtn) {
      installAppBtn.hidden = false;
      installAppBtn.setAttribute('aria-label', '查看如何把小眠添加到主屏幕');
      if (installAppLabel) installAppLabel.textContent = '安装';
    }
  }

  if (installAppBtn) {
    installAppBtn.addEventListener('click', async () => {
      if (deferredInstallPrompt) {
        try {
          await deferredInstallPrompt.prompt();
          const choice = await deferredInstallPrompt.userChoice;
          if (choice && choice.outcome === 'accepted') hideInstallEntry();
        } catch (e) {}
        deferredInstallPrompt = null;
      } else {
        openInstallHint();
      }
    });
  }
  if (closeInstallHintBtn) closeInstallHintBtn.addEventListener('click', closeInstallHint);
  if (installHint) {
    installHint.addEventListener('click', (e) => {
      if (e.target === installHint) closeInstallHint();
    });
  }

  /* ======================== PWA Service Worker Registration ======================== */
  let swRegistration = null;
  let updateCandidate = null;
  let updateReloading = false;
  let updateReloadTimer = null;

  function showUpdateBanner(worker) {
    if (!worker || !updateBanner) return;
    updateCandidate = worker;
    updateBanner.hidden = false;
    updateBanner.classList.add('is-visible');
  }

  if (applyUpdateBtn) {
    applyUpdateBtn.addEventListener('click', () => {
      if (!updateCandidate && swRegistration && swRegistration.waiting) {
        updateCandidate = swRegistration.waiting;
      }
      updateReloading = true;
      applyUpdateBtn.disabled = true;
      applyUpdateBtn.textContent = '更新中…';

      if (updateCandidate) {
        updateCandidate.postMessage({ type: 'SKIP_WAITING' });
        if (updateReloadTimer) clearTimeout(updateReloadTimer);
        // 极少数浏览器不会派发 controllerchange，兜底再刷新一次
        updateReloadTimer = setTimeout(() => {
          if (updateReloading) window.location.reload();
        }, 3000);
      } else {
        window.location.reload();
      }
    });
  }

  if ((location.protocol === 'http:' || location.protocol === 'https:') && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then(reg => {
        swRegistration = reg;
        if (reg.waiting) showUpdateBanner(reg.waiting);
        reg.addEventListener('updatefound', () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              showUpdateBanner(installing);
            }
          });
        });
      }).catch(() => {});
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (updateReloading) {
          if (updateReloadTimer) clearTimeout(updateReloadTimer);
          window.location.reload();
        }
      });
    });
  }

  /* ======================== Init ======================== */
  loadSavedPresets();
  loadSleepLog();
  loadTaper();
  const hadSession = restoreSession();
  if (state.themeMode === 'auto') {
    state.theme = themeByClock();
  } else if (!hadSession) {
    state.theme = state.themeMode;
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
  updateNightLightStyle();
  resizeMistCanvas();
  syncMistHorizonLoop();
  syncMiniPlayerVisibility();

  // 自动外观：每分钟检查是否跨过 21:00 / 06:00；系统深色偏好变化时立即响应
  setInterval(syncAutoTheme, 60 * 1000);
  if (darkSchemeQuery) {
    const onSchemeChange = () => syncAutoTheme();
    if (typeof darkSchemeQuery.addEventListener === 'function') {
      darkSchemeQuery.addEventListener('change', onSchemeChange);
    } else if (typeof darkSchemeQuery.addListener === 'function') {
      darkSchemeQuery.addListener(onSchemeChange);
    }
  }

  // 首次使用展示三步引导
  let onboarded = false;
  try {
    onboarded = localStorage.getItem(ONBOARD_KEY) === '1';
  } catch (e) {}
  if (!onboarded) {
    setTimeout(openOnboarding, 400);
  }
})();
