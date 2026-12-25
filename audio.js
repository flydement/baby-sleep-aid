(function () {
  'use strict';

  const ALL_TRACK_IDS = [
    'womb',
    'brown',
    'pink',
    'shush',
    'rain',
    'ocean',
    'warmpad',
    'crickets',
    'musicbox',
    'lullaby',
    'harp',
    'piano',
    'kalimba',
    'hum',
    'mobile'
  ];

  // 整段离线渲染后循环的立体声音轨
  const PRERENDERED = {
    musicbox: { render: 'renderMusicbox', scale: 0.46, ambience: true },
    lullaby: { render: 'renderLullaby', scale: 0.50, ambience: true },
    harp: { render: 'renderHarp', scale: 0.50, ambience: true },
    piano: { render: 'renderPiano', scale: 0.50, ambience: true },
    kalimba: { render: 'renderKalimba', scale: 0.50, ambience: true },
    hum: { render: 'renderHum', scale: 0.46, ambience: true },
    mobile: { render: 'renderMobile', scale: 0.50, ambience: true },
    crickets: { render: 'renderCrickets', scale: 0.40, ambience: false },
    warmpad: { render: 'renderWarmPad', scale: 0.40, ambience: false }
  };

  const MASTER_HEADROOM = 0.68;
  const WARMTH_CUTOFF_STANDARD = 16000;
  const WARMTH_CUTOFF_DEEP = 960;

  // Build a genuine 0.25s 8kHz mono 8-bit silent PCM WAV Blob URL so iOS WebKit
  // always sees duration > 0 and keeps AVAudioSession in "playback" mode even with side mute switch on.
  function createSilentWavUrl() {
    try {
      const sampleRate = 8000;
      const numSamples = 2000; // 0.25s
      const buffer = new ArrayBuffer(44 + numSamples);
      const view = new DataView(buffer);
      const writeStr = (offset, str) => {
        for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
      };
      writeStr(0, 'RIFF');
      view.setUint32(4, 36 + numSamples, true);
      writeStr(8, 'WAVE');
      writeStr(12, 'fmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true); // PCM
      view.setUint16(22, 1, true); // mono
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, sampleRate, true);
      view.setUint16(32, 1, true);
      view.setUint16(34, 8, true); // 8-bit unsigned
      writeStr(36, 'data');
      view.setUint32(40, numSamples, true);
      const bytes = new Uint8Array(buffer);
      for (let i = 44; i < bytes.length; i++) bytes[i] = 128; // silence midpoint
      if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL) {
        return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
      }
    } catch (e) {}
    return 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
  }

  function isIOSLike() {
    if (typeof navigator === 'undefined') return false;
    const ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  class BabyAudioEngine {
    constructor() {
      this.ctx = null;
      this.fadeGain = null;
      this.pauseGain = null;
      this.comfortLowShelf = null;
      this.comfortGain = null;
      this.warmthFilter = null;
      this.masterGain = null;
      this.compressor = null;
      this.analyser = null;
      this.ambienceSend = null;

      this.nodes = {};
      this.noiseBuffers = {};
      this._synthBuffers = {};
      this._sessionEndTime = null;
      this._sessionFadeSec = 60;
      this._chimeNodes = [];
      this._chimeStartTime = null;
      this._idleTimer = null;
      this._suspending = false;
      this._calmBoostEndTime = null;
      this._previewEndTime = null;

      this._desiredMasterVolume = 0.55;
      this._desiredFadeMultiplier = 1.0;
      this._toneWarmthMode = 'standard';
      this._calmBoost = 0;
      this._isActive = false;
      this._silentEl = null;
      this._unlocked = false;

      this._freqData = null;
      this._smoothedEnergy = 0;
      this._smoothedBars = [];
    }

    _setPlaybackAudioSession() {
      try {
        if (typeof navigator !== 'undefined' && navigator.audioSession && 'type' in navigator.audioSession) {
          if (navigator.audioSession.type !== 'playback') {
            navigator.audioSession.type = 'playback';
          }
        }
      } catch (e) {}
    }

    _ensureSilentKeepAlive() {
      if (this._silentEl || typeof document === 'undefined') return this._silentEl;
      try {
        const el = document.createElement('audio');
        el.src = createSilentWavUrl();
        el.loop = true;
        el.preload = 'auto';
        el.playsInline = true;
        el.setAttribute('playsinline', '');
        el.setAttribute('webkit-playsinline', '');
        el.muted = false;
        el.volume = 0.01;
        this._silentEl = el;
      } catch (e) {}
      return this._silentEl;
    }

    _startSilentKeepAlive() {
      this._setPlaybackAudioSession();
      const el = this._ensureSilentKeepAlive();
      if (!el) return;
      try {
        const p = el.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {});
        }
      } catch (e) {}
    }

    _stopSilentKeepAlive() {
      if (!this._silentEl) return;
      try {
        this._silentEl.pause();
      } catch (e) {}
    }

    _playSilentUnlockPulse() {
      if (!this.ctx) return;
      try {
        const buf = this.ctx.createBuffer(1, 1, Math.max(8000, this.ctx.sampleRate || 22050));
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this.ctx.destination);
        if (typeof src.start === 'function') {
          src.start(0);
        } else if (typeof src.noteOn === 'function') {
          src.noteOn(0);
        }
        this._unlocked = true;
      } catch (e) {}
    }

    /* Call synchronously inside touchstart/touchend/click user gestures on iOS */
    unlock() {
      this._setPlaybackAudioSession();
      const p = this.ensureContext();
      this._playSilentUnlockPulse();
      if (this._isActive) {
        this._startSilentKeepAlive();
      } else {
        this._suspendWhenIdle(1500);
      }
      return p;
    }

    /** 停止播放后挂起上下文：否则音频线程会整夜空转耗电。再次播放时由 ensureContext 恢复。 */
    _suspendWhenIdle(delayMs) {
      clearTimeout(this._idleTimer);
      this._idleTimer = setTimeout(() => {
        if (this._isActive || !this.ctx || this.ctx.state !== 'running') return;
        this._suspending = true;
        const done = () => {
          this._suspending = false;
        };
        this.ctx.suspend().then(done, done);
      }, delayMs);
    }

    _smoothParam(param, target, timeConstant) {
      if (!this.ctx || !param) return;
      const now = this.ctx.currentTime;
      try {
        if (typeof param.cancelAndHoldAtTime === 'function') {
          param.cancelAndHoldAtTime(now);
        } else {
          const current = param.value;
          param.cancelScheduledValues(now);
          param.setValueAtTime(current, now);
        }
      } catch (e) {
        try {
          param.cancelScheduledValues(now);
          param.setValueAtTime(param.value, now);
        } catch (err) {}
      }
      param.setTargetAtTime(target, now, timeConstant);
    }

    ensureContext() {
      this._setPlaybackAudioSession();
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) {
          return Promise.reject(new Error('Web Audio API is not supported in this browser.'));
        }
        this.ctx = new AudioCtx();

        // Recover gracefully from iOS 'interrupted' state (calls, Siri, lock screen)
        if (typeof this.ctx.addEventListener === 'function') {
          this.ctx.addEventListener('statechange', () => {
            if (this._isActive && this.ctx && (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted')) {
              this.ctx.resume().catch(() => {});
            }
          });
        }

        this.fadeGain = this.ctx.createGain();
        this.fadeGain.gain.value = this._desiredFadeMultiplier;

        // 整段会话的结束淡出由音频时钟排程：页面被 iOS/Android 挂起时
        // 采样时钟仍在推进，到点必定柔和静音。
        this.sessionFadeGain = this.ctx.createGain();
        this.sessionFadeGain.gain.value = 1.0;

        this.pauseGain = this.ctx.createGain();
        this.pauseGain.gain.value = 1.0;

        // 8 秒试听窗：由音频时钟关闭，不依赖页面是否被挂起
        this.previewGain = this.ctx.createGain();
        this.previewGain.gain.value = 1.0;

        // Calm soothing boost stages: subtle warm low-end presence + gentle comfort swell
        this.comfortLowShelf = this.ctx.createBiquadFilter();
        this.comfortLowShelf.type = 'lowshelf';
        this.comfortLowShelf.frequency.value = 180;
        this.comfortLowShelf.gain.value = this._calmBoost * 2.4;

        this.comfortGain = this.ctx.createGain();
        this.comfortGain.gain.value = 1.0 + this._calmBoost * 0.22;

        // Master warm low-pass tilt filter inserted before masterGain
        this.warmthFilter = this.ctx.createBiquadFilter();
        this.warmthFilter.type = 'lowpass';
        this.warmthFilter.Q.value = 0.5;
        this.warmthFilter.frequency.value =
          this._toneWarmthMode === 'deep' ? WARMTH_CUTOFF_DEEP : WARMTH_CUTOFF_STANDARD;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this._desiredMasterVolume * MASTER_HEADROOM;

        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -14;
        this.compressor.knee.value = 18;
        this.compressor.ratio.value = 4;
        this.compressor.attack.value = 0.02;
        this.compressor.release.value = 0.25;

        // 结束提示音独立总线：绕过夜深柔音滤波与会话淡出，保证能叫醒大人
        this.chimeBus = this.ctx.createGain();
        this.chimeBus.gain.value = this._desiredMasterVolume * 0.9;
        this.chimeBus.connect(this.compressor);

        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 512;
        this.analyser.smoothingTimeConstant = 0.85;
        this._freqData = new Uint8Array(this.analyser.frequencyBinCount);

        // Warm nursery stereo ambience delay bus for musicbox & lullaby
        this.ambienceSend = this.ctx.createGain();
        this.ambienceSend.gain.value = 0.23;

        const delayL = this.ctx.createDelay(0.5);
        const delayR = this.ctx.createDelay(0.5);
        delayL.delayTime.value = 0.175;
        delayR.delayTime.value = 0.265;

        const fbL = this.ctx.createGain();
        const fbR = this.ctx.createGain();
        fbL.gain.value = 0.28;
        fbR.gain.value = 0.26;

        const ambFilter = this.ctx.createBiquadFilter();
        ambFilter.type = 'lowpass';
        ambFilter.frequency.value = 1380;
        ambFilter.Q.value = 0.5;

        const merger = this.ctx.createChannelMerger(2);

        this.ambienceSend.connect(ambFilter);
        ambFilter.connect(delayL);
        ambFilter.connect(delayR);
        delayL.connect(fbL);
        fbL.connect(delayR);
        delayR.connect(fbR);
        fbR.connect(delayL);
        delayL.connect(merger, 0, 0);
        delayR.connect(merger, 0, 1);
        merger.connect(this.sessionFadeGain);

        // Master bus chain
        this.sessionFadeGain.connect(this.fadeGain);
        this.fadeGain.connect(this.pauseGain);
        this.pauseGain.connect(this.previewGain);
        this.previewGain.connect(this.comfortLowShelf);
        this.comfortLowShelf.connect(this.comfortGain);
        this.comfortGain.connect(this.warmthFilter);
        this.warmthFilter.connect(this.masterGain);
        this.masterGain.connect(this.compressor);
        this.compressor.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);
      }

      // 挂起尚未完成时 state 仍是 running，也必须排一次恢复
      if (this.ctx.state !== 'running' || this._suspending) {
        try {
          const res = this.ctx.resume();
          if (res && typeof res.then === 'function') {
            return res.then(() => {}).catch(() => {});
          }
        } catch (e) {}
      }
      return Promise.resolve();
    }

    /* Generate seamless 10-second stereo-decorrelated noise buffers with equal-power cosine crossfade */
    _makeSeamlessStereoBuffer(generatorFn) {
      const sr = this.ctx.sampleRate;
      const fadeSamples = Math.floor(sr * 0.35);
      const loopSamples = sr * 10;
      const totalSamples = loopSamples + fadeSamples;
      const buf = this.ctx.createBuffer(2, loopSamples, sr);

      for (let ch = 0; ch < 2; ch++) {
        const raw = new Float32Array(totalSamples);
        generatorFn(raw, totalSamples);

        // Remove DC offset
        let mean = 0;
        for (let i = 0; i < totalSamples; i++) {
          mean += raw[i];
        }
        mean /= totalSamples;
        for (let i = 0; i < totalSamples; i++) {
          raw[i] -= mean;
        }

        const out = buf.getChannelData(ch);
        for (let i = 0; i < loopSamples; i++) {
          out[i] = raw[i];
        }

        // Equal-power cosine crossfade seam so loop boundary [loopSamples-1 -> 0] is click-free
        for (let i = 0; i < fadeSamples; i++) {
          const phase = (i / fadeSamples) * (Math.PI * 0.5);
          const headGain = Math.sin(phase);
          const tailGain = Math.cos(phase);
          out[i] = raw[i] * headGain + raw[loopSamples + i] * tailGain;
        }
      }
      return buf;
    }

    _getNoiseBuffer(type) {
      if (this.noiseBuffers[type]) return this.noiseBuffers[type];
      if (type === 'pink') {
        // Pink noise (Paul Kellet's filter, stereo decorrelated)
        this.noiseBuffers.pink = this._makeSeamlessStereoBuffer((arr, n) => {
          let b0 = 0;
          let b1 = 0;
          let b2 = 0;
          let b3 = 0;
          let b4 = 0;
          let b5 = 0;
          let b6 = 0;
          for (let i = 0; i < n; i++) {
            const w = Math.random() * 2 - 1;
            b0 = 0.99886 * b0 + w * 0.0555179;
            b1 = 0.99332 * b1 + w * 0.0750759;
            b2 = 0.96900 * b2 + w * 0.1538520;
            b3 = 0.86650 * b3 + w * 0.3104856;
            b4 = 0.55000 * b4 + w * 0.5329522;
            b5 = -0.7616 * b5 - w * 0.0168980;
            arr[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.048;
            b6 = w * 0.115926;
          }
        });
      } else if (type === 'brown') {
        // Brown noise (leaky integrator, DC-centered & crossfaded)
        this.noiseBuffers.brown = this._makeSeamlessStereoBuffer((arr, n) => {
          let last = 0.0;
          for (let i = 0; i < n; i++) {
            const w = Math.random() * 2 - 1;
            last = (last + 0.02 * w) / 1.02;
            arr[i] = last * 2.35;
          }
        });
      } else {
        // Soft white noise for shush breath texture
        this.noiseBuffers.white = this._makeSeamlessStereoBuffer((arr, n) => {
          for (let i = 0; i < n; i++) {
            arr[i] = (Math.random() * 2 - 1) * 0.42;
          }
        });
      }
      return this.noiseBuffers[type];
    }

    setMasterVolume(vol0to1) {
      const clamped = Math.max(0, Math.min(1, Number(vol0to1) || 0));
      this._desiredMasterVolume = clamped;
      if (!this.ctx || !this.masterGain) return;
      this._smoothParam(this.masterGain.gain, clamped * MASTER_HEADROOM, 0.06);
      if (this.chimeBus) {
        this._smoothParam(this.chimeBus.gain, clamped * 0.9, 0.06);
      }
    }

    setFadeMultiplier(mult0to1) {
      const val = typeof mult0to1 === 'number' && !Number.isNaN(mult0to1) ? mult0to1 : 1;
      const clamped = Math.max(0.0001, Math.min(1, val));
      this._desiredFadeMultiplier = clamped;
      if (!this.ctx || !this.fadeGain) return;
      this._smoothParam(this.fadeGain.gain, clamped, 0.12);
    }

    setToneWarmth(mode) {
      const nextMode = mode === 'deep' ? 'deep' : 'standard';
      this._toneWarmthMode = nextMode;
      if (!this.ctx || !this.warmthFilter) return;

      const targetHz = nextMode === 'deep' ? WARMTH_CUTOFF_DEEP : WARMTH_CUTOFF_STANDARD;
      this._smoothParam(this.warmthFilter.Q, 0.5, 0.12);
      this._smoothParam(this.warmthFilter.frequency, targetHz, 0.24);
    }

    setCalmBoost(boost0to1) {
      const clamped = Math.max(0, Math.min(1, Number(boost0to1) || 0));
      this._calmBoost = clamped;
      this._calmBoostEndTime = null;
      if (!this.ctx || !this.comfortGain || !this.comfortLowShelf) return;

      const targetGain = 1.0 + clamped * 0.22;
      const targetShelfDb = clamped * 2.4;
      this._smoothParam(this.comfortGain.gain, targetGain, 0.14);
      this._smoothParam(this.comfortLowShelf.gain, targetShelfDb, 0.14);
    }

    /**
     * 把整段 3 分钟安抚加强写进 AudioParam 自动化。
     * JS 只负责显示剩余秒数；页面被挂起时，4 秒缓入 → 维持 → 最后 45 秒回落
     * 仍然按音频时钟执行，不会停在「加强中」。
     */
    startCalmBoost(durationSec) {
      if (!this.ctx || !this.comfortGain || !this.comfortLowShelf) return;
      const dur = Math.max(1, Number(durationSec) || 180);
      const now = this.ctx.currentTime;
      const end = now + dur;
      const fadeIn = Math.min(4, dur * 0.25);
      const fadeOut = Math.min(45, dur * 0.4);
      const holdEnd = Math.max(now + fadeIn, end - fadeOut);
      const gain = this.comfortGain.gain;
      const shelf = this.comfortLowShelf.gain;

      this._calmBoostEndTime = end;
      this._calmBoost = 1;
      gain.cancelScheduledValues(now);
      shelf.cancelScheduledValues(now);
      gain.setValueAtTime(1, now);
      shelf.setValueAtTime(0, now);
      gain.linearRampToValueAtTime(1.22, now + fadeIn);
      shelf.linearRampToValueAtTime(2.4, now + fadeIn);
      gain.setValueAtTime(1.22, holdEnd);
      shelf.setValueAtTime(2.4, holdEnd);
      gain.linearRampToValueAtTime(1, end);
      shelf.linearRampToValueAtTime(0, end);
    }

    getCalmBoostRemaining() {
      if (!this.ctx || this._calmBoostEndTime === null || this._calmBoostEndTime === undefined) return null;
      return Math.max(0, this._calmBoostEndTime - this.ctx.currentTime);
    }

    async startAllEnabled(tracksMap, masterVolume, playSessionCheck, initialFadeMultiplier = 1.0) {
      // Perform all iOS unlock steps synchronously BEFORE any await
      this._setPlaybackAudioSession();
      this._startSilentKeepAlive();
      const resumePromise = this.ensureContext();
      this._playSilentUnlockPulse();

      this._isActive = true;
      this._sessionEndTime = null;
      const now = this.ctx.currentTime;
      const fadeStart = typeof initialFadeMultiplier === 'number' && !Number.isNaN(initialFadeMultiplier)
        ? Math.max(0.0001, Math.min(1, initialFadeMultiplier))
        : 1.0;

      // Gentle 1.2s soft fade-in to avoid startling a half-asleep infant
      this.pauseGain.gain.cancelScheduledValues(now);
      this.pauseGain.gain.setValueAtTime(0.001, now);
      this.pauseGain.gain.linearRampToValueAtTime(1.0, now + 1.2);

      this.fadeGain.gain.cancelScheduledValues(now);
      this.fadeGain.gain.setValueAtTime(fadeStart, now);
      this._desiredFadeMultiplier = fadeStart;

      if (typeof masterVolume === 'number' && !Number.isNaN(masterVolume)) {
        this.setMasterVolume(masterVolume);
      } else {
        this.setMasterVolume(this._desiredMasterVolume);
      }

      const map = tracksMap || {};
      for (let i = 0; i < ALL_TRACK_IDS.length; i++) {
        const id = ALL_TRACK_IDS[i];
        const cfg = map[id];
        if (cfg && cfg.enabled) {
          const vol = typeof cfg.volume === 'number' ? cfg.volume : 0.5;
          this.startTrack(id, vol);
        } else {
          this.stopTrack(id);
        }
      }

      await resumePromise;
      if (typeof playSessionCheck === 'function' && !playSessionCheck()) return;

      // Double-check on iOS that context actually entered 'running'
      if (this.ctx && this.ctx.state !== 'running') {
        try {
          await this.ctx.resume();
        } catch (e) {}
      }
      if (isIOSLike()) {
        this._startSilentKeepAlive();
      }
    }

    /* ======================== 音频时钟会话时间轴 ======================== */

    /**
     * 取得离线预渲染的循环音源缓冲（首次使用时渲染并缓存）。
     * 渲染上限 32kHz：本应用声景内容集中在 3kHz 以下，足够透明且显著省内存。
     */
    _getSynthBuffer(name) {
      if (this._synthBuffers[name]) return this._synthBuffers[name];
      const synth = (typeof window !== 'undefined' && window.XiaomianSynth) || null;
      if (!synth || !this.ctx) return null;
      const sr = Math.min(this.ctx.sampleRate || 44100, 32000);
      let buf = null;
      try {
        if (name === 'heartbeat') {
          const data = synth.renderHeartbeat(sr);
          buf = this.ctx.createBuffer(1, data.length, sr);
          buf.getChannelData(0).set(data);
        } else if (name === 'shushEnv') {
          const data = synth.renderShushEnvelope(sr);
          buf = this.ctx.createBuffer(1, data.length, sr);
          buf.getChannelData(0).set(data);
        } else if (PRERENDERED[name]) {
          const p = synth[PRERENDERED[name].render](sr);
          buf = this.ctx.createBuffer(2, p.length, sr);
          buf.getChannelData(0).set(p.left);
          buf.getChannelData(1).set(p.right);
        }
      } catch (e) {
        buf = null;
      }
      if (buf) this._synthBuffers[name] = buf;
      return buf;
    }

    /**
     * 用音频时钟排程整段会话的结束。
     * durationSec <= 0 表示持续播放（不排程结束）。
     * 淡出与静音都写在采样时钟上，即使页面被系统挂起也必定准时发生。
     */
    startSession(durationSec, fadeSec) {
      if (!this.ctx || !this.sessionFadeGain) return;
      const dur = Math.max(0, Number(durationSec) || 0);
      const fade = Math.max(0.5, Number(fadeSec) || 60);
      this._sessionFadeSec = fade;
      const now = this.ctx.currentTime;
      const g = this.sessionFadeGain.gain;

      // 从当前值平滑回到满音量，再排新的淡出曲线。
      // 这样在已经进入淡出时延长定时，不会卡在低增益上。
      this._smoothParam(g, 1, 0.12);
      if (dur <= 0) {
        this._sessionEndTime = null;
        this._cancelScheduledSessionStops();
        return;
      }

      const end = now + dur;
      this._sessionEndTime = end;
      const fadeStart = Math.max(now, end - fade);
      g.setValueAtTime(1, fadeStart);
      g.linearRampToValueAtTime(0.0001, end);
      this._scheduleSessionStops(end);
    }

    /** 续期 / 改时长后重排会话结束时间 */
    updateSession(durationSec, fadeSec) {
      this.startSession(durationSec, fadeSec);
    }

    /** 取消会话结束排程（例如手动暂停） */
    cancelSession() {
      this._sessionEndTime = null;
      this._cancelScheduledSessionStops();
      if (!this.ctx || !this.sessionFadeGain) return;
      this._smoothParam(this.sessionFadeGain.gain, 1, 0.1);
    }

    /** 剩余秒数；持续播放返回 null */
    getSessionRemaining() {
      if (!this.ctx || this._sessionEndTime === null || this._sessionEndTime === undefined) return null;
      return Math.max(0, this._sessionEndTime - this.ctx.currentTime);
    }

    isSessionEnded() {
      const remain = this.getSessionRemaining();
      return remain !== null && remain <= 0;
    }

    /** 给单个音轨的所有循环音源写入（或覆盖）停止时间。 */
    _scheduleEntryStops(entry, when) {
      if (!this.ctx || !entry || !entry.loopSources) return;
      const at = Math.max(Number(when) || 0, this.ctx.currentTime);
      for (let j = 0; j < entry.loopSources.length; j++) {
        try {
          entry.loopSources[j].stop(at);
        } catch (e) {}
      }
    }

    /** 到点在音频时钟上硬停止所有循环音源，彻底释放解码与算力。 */
    _scheduleSessionStops(endTime) {
      if (!this.ctx) return;
      const ids = Object.keys(this.nodes);
      for (let i = 0; i < ids.length; i++) {
        this._scheduleEntryStops(this.nodes[ids[i]], endTime);
      }
    }

    /** 把已经写入的会话结束 stop 时间推到很远的未来，相当于取消。 */
    _cancelScheduledSessionStops() {
      if (!this.ctx) return;
      const far = this.ctx.currentTime + 315360000; // 10 年
      const ids = Object.keys(this.nodes);
      for (let i = 0; i < ids.length; i++) {
        this._scheduleEntryStops(this.nodes[ids[i]], far);
      }
    }

    /**
     * 结束提示音：写在音频时钟上，即使页面被挂起也能准时响起。
     * delaySec 为从现在起的延迟秒数。
     */
    scheduleEndChime(delaySec) {
      if (!this.ctx || !this.chimeBus) return;
      this.cancelEndChime();
      const delay = Math.max(0, Number(delaySec) || 0);
      const base = this.ctx.currentTime + delay + 0.05;
      this._chimeStartTime = base;
      const notes = [523.25, 659.25, 783.99];
      for (let i = 0; i < notes.length; i++) {
        const t = base + i * 0.3;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(notes[i], t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.16, t + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
        osc.connect(g);
        g.connect(this.chimeBus);
        osc.start(t);
        osc.stop(t + 1.5);
        const node = { osc, gain: g };
        this._chimeNodes.push(node);
        osc.onended = () => {
          const idx = this._chimeNodes.indexOf(node);
          if (idx >= 0) this._chimeNodes.splice(idx, 1);
          try {
            g.disconnect();
          } catch (e) {}
        };
      }
    }

    /** 取消之前排下的结束提示音（暂停、改时间或关掉开关时）。 */
    cancelEndChime() {
      const list = this._chimeNodes || [];
      this._chimeNodes = [];
      this._chimeStartTime = null;
      for (let i = 0; i < list.length; i++) {
        const node = list[i];
        try {
          node.osc.onended = null;
        } catch (e) {}
        try {
          node.osc.stop(0);
        } catch (e) {}
        try {
          node.osc.disconnect();
        } catch (e) {}
        try {
          node.gain.disconnect();
        } catch (e) {}
      }
    }

    /** 8 秒试听的上限由音频时钟关闭，页面挂起也不会继续试听。 */
    startPreviewWindow(seconds) {
      if (!this.ctx || !this.previewGain) return;
      const dur = Math.max(0.5, Number(seconds) || 8);
      const now = this.ctx.currentTime;
      const g = this.previewGain.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(1, now);
      g.setValueAtTime(1, now + dur);
      g.linearRampToValueAtTime(0.0001, now + dur + 0.25);
      this._previewEndTime = now + dur + 0.25;
    }

    endPreviewWindow() {
      this._previewEndTime = null;
      if (!this.ctx || !this.previewGain) return;
      this._smoothParam(this.previewGain.gain, 1, 0.1);
    }

    getPreviewRemaining() {
      if (!this.ctx || this._previewEndTime === null || this._previewEndTime === undefined) return null;
      return Math.max(0, this._previewEndTime - this.ctx.currentTime);
    }

    /** options.keepChime：定时自然结束时，让正在响起的结束提示音放完 */
    stopAllGentle(options) {
      this._isActive = false;
      const chimeDue = Boolean(options && options.keepChime && this.ctx &&
        this._chimeStartTime !== null && this._chimeStartTime <= this.ctx.currentTime + 0.5);
      if (!chimeDue) this.cancelEndChime();
      this._suspendWhenIdle(chimeDue ? 3500 : 1000);
      this._calmBoostEndTime = null;
      this._calmBoost = 0;
      this._previewEndTime = null;
      this.cancelSession();
      this._stopSilentKeepAlive();
      if (!this.ctx) return;

      if (this.pauseGain) {
        this._smoothParam(this.pauseGain.gain, 0.0001, 0.09);
      }
      if (this.comfortGain && this.comfortLowShelf) {
        this._smoothParam(this.comfortGain.gain, 1, 0.1);
        this._smoothParam(this.comfortLowShelf.gain, 0, 0.1);
      }
      if (this.previewGain) {
        this._smoothParam(this.previewGain.gain, 1, 0.08);
      }

      for (let i = 0; i < ALL_TRACK_IDS.length; i++) {
        this.stopTrack(ALL_TRACK_IDS[i]);
      }
      const extraIds = Object.keys(this.nodes);
      for (let i = 0; i < extraIds.length; i++) {
        this.stopTrack(extraIds[i]);
      }
    }

    updateTrackVolume(id, vol0to1) {
      const entry = this.nodes[id];
      if (!entry || !this.ctx) return;
      const clamped = Math.max(0, Math.min(1, Number(vol0to1) || 0));
      this._smoothParam(entry.gain.gain, clamped * entry.scale, 0.08);
    }

    /* Hardware-clock lookahead scheduler for steady rhythms and melodies even in background tabs */
    _createLookahead(stepFn, options) {
      const opts = options || {};
      // horizonSec 决定一次预排多远：预排越远，页面被挂起后可继续演奏的时间越长
      const LOOKAHEAD_SEC = typeof opts.horizonSec === 'number' ? opts.horizonSec : 0.42;
      const tickMs = typeof opts.tickMs === 'number' ? opts.tickMs : 120;
      let nextTime = this.ctx.currentTime + 0.04;
      let active = true;

      const tick = () => {
        if (!active || !this.ctx) return;
        const horizon = this.ctx.currentTime + LOOKAHEAD_SEC;
        if (nextTime < this.ctx.currentTime - 0.25) {
          nextTime = this.ctx.currentTime + 0.02;
        }
        while (nextTime < horizon) {
          const advance = stepFn(nextTime);
          nextTime += Math.max(0.08, advance);
        }
      };

      tick();
      const iv = setInterval(tick, tickMs);
      return () => {
        active = false;
        clearInterval(iv);
      };
    }

    startTrack(id, vol0to1) {
      if (!this.ctx) return;
      const clampedVol = Math.max(0, Math.min(1, Number(vol0to1) || 0));

      if (!this._isActive) {
        this._isActive = true;
        if (this.pauseGain) {
          this._smoothParam(this.pauseGain.gain, 1.0, 0.12);
        }
      }

      if (this.nodes[id]) {
        this.updateTrackVolume(id, clampedVol);
        return;
      }

      const trackGain = this.ctx.createGain();
      trackGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      trackGain.connect(this.sessionFadeGain || this.fadeGain);

      let scale = 0.6;
      const cleanup = [];
      // 长时间运行的循环音源：会话结束时需要在音频时钟上被硬停止
      const loopSources = [];

      if (id === 'brown') {
        scale = 0.65;
        const src = this.ctx.createBufferSource();
        src.buffer = this._getNoiseBuffer('brown');
        src.loop = true;

        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 320;

        src.connect(lp);
        lp.connect(trackGain);
        src.start();
        loopSources.push(src);
        cleanup.push(() => {
          try {
            src.stop();
          } catch (e) {}
        });
      } else if (id === 'pink') {
        scale = 0.55;
        const src = this.ctx.createBufferSource();
        src.buffer = this._getNoiseBuffer('pink');
        src.loop = true;

        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1350;

        src.connect(lp);
        lp.connect(trackGain);
        src.start();
        loopSources.push(src);
        cleanup.push(() => {
          try {
            src.stop();
          } catch (e) {}
        });
      } else if (id === 'rain') {
        scale = 0.58;
        const src = this.ctx.createBufferSource();
        src.buffer = this._getNoiseBuffer('pink');
        src.loop = true;

        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1150;
        bp.Q.value = 0.55;

        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 2500;

        src.connect(bp);
        bp.connect(lp);
        lp.connect(trackGain);
        src.start();
        loopSources.push(src);
        cleanup.push(() => {
          try {
            src.stop();
          } catch (e) {}
        });

        // Soft stereo raindrop plinks via lookahead clock
        // 预排 45 秒：页面被挂起后雨滴仍可继续
        const pendingDrops = new Set();
        const stopDrops = this._createLookahead((when) => {
          if (Math.random() <= 0.45) {
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'sine';
            const f = 850 + Math.random() * 880;
            const peak = 0.016 + Math.random() * 0.01;
            osc.frequency.setValueAtTime(f, when);
            osc.frequency.exponentialRampToValueAtTime(f * 0.65, when + 0.06);

            g.gain.setValueAtTime(0.0001, when);
            g.gain.linearRampToValueAtTime(peak, when + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, when + 0.08);

            let tail = g;
            if (this.ctx.createStereoPanner) {
              const pan = this.ctx.createStereoPanner();
              pan.pan.setValueAtTime(Math.random() * 1.4 - 0.7, when);
              osc.connect(g);
              g.connect(pan);
              pan.connect(trackGain);
              tail = pan;
            } else {
              osc.connect(g);
              g.connect(trackGain);
            }
            osc.start(when);
            osc.stop(when + 0.09);
            const drop = { osc, tail };
            pendingDrops.add(drop);
            osc.onended = () => {
              pendingDrops.delete(drop);
              tail.disconnect();
            };
          }
          return 0.24 + Math.random() * 0.22;
        }, { horizonSec: 45, tickMs: 2000 });
        cleanup.push(stopDrops, () => {
          // 释放已经预排到 45 秒后的雨滴，避免反复开关时堆积节点
          pendingDrops.forEach(({ osc, tail }) => {
            osc.onended = null;
            osc.stop();
            tail.disconnect();
          });
          pendingDrops.clear();
        });
      } else if (id === 'ocean') {
        scale = 0.62;
        const src = this.ctx.createBufferSource();
        src.buffer = this._getNoiseBuffer('pink');
        src.loop = true;

        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 510;
        lp.Q.value = 0.55;

        const waveGain = this.ctx.createGain();
        waveGain.gain.value = 0.56;

        // Dual incommensurate LFOs for non-repeating surf swell + gentle stereo tide drift
        const lfoPrimary = this.ctx.createOscillator();
        lfoPrimary.type = 'sine';
        lfoPrimary.frequency.value = 0.108; // ~9.3s primary tide breath

        const lfoPrimaryAmp = this.ctx.createGain();
        lfoPrimaryAmp.gain.value = 0.30;

        const lfoPrimaryFilter = this.ctx.createGain();
        lfoPrimaryFilter.gain.value = 235;

        const lfoSecondary = this.ctx.createOscillator();
        lfoSecondary.type = 'sine';
        lfoSecondary.frequency.value = 0.067; // ~14.9s secondary swell

        const lfoSecondaryAmp = this.ctx.createGain();
        lfoSecondaryAmp.gain.value = 0.11;

        const lfoSecondaryFilter = this.ctx.createGain();
        lfoSecondaryFilter.gain.value = 85;

        lfoPrimary.connect(lfoPrimaryAmp);
        lfoPrimaryAmp.connect(waveGain.gain);
        lfoPrimary.connect(lfoPrimaryFilter);
        lfoPrimaryFilter.connect(lp.frequency);

        lfoSecondary.connect(lfoSecondaryAmp);
        lfoSecondaryAmp.connect(waveGain.gain);
        lfoSecondary.connect(lfoSecondaryFilter);
        lfoSecondaryFilter.connect(lp.frequency);

        src.connect(lp);
        lp.connect(waveGain);

        if (this.ctx.createStereoPanner) {
          const tidePan = this.ctx.createStereoPanner();
          tidePan.pan.value = 0;

          const panDepthSecondary = this.ctx.createGain();
          panDepthSecondary.gain.value = 0.28;
          const panDepthPrimary = this.ctx.createGain();
          panDepthPrimary.gain.value = 0.09;

          lfoSecondary.connect(panDepthSecondary);
          panDepthSecondary.connect(tidePan.pan);
          lfoPrimary.connect(panDepthPrimary);
          panDepthPrimary.connect(tidePan.pan);

          waveGain.connect(tidePan);
          tidePan.connect(trackGain);
        } else {
          waveGain.connect(trackGain);
        }

        src.start();
        lfoPrimary.start();
        lfoSecondary.start();
        loopSources.push(src, lfoPrimary, lfoSecondary);
        cleanup.push(() => {
          try {
            src.stop();
            lfoPrimary.stop();
            lfoSecondary.stop();
          } catch (e) {}
        });
      } else if (id === 'womb') {
        scale = 0.78;
        const bg = this.ctx.createBufferSource();
        bg.buffer = this._getNoiseBuffer('brown');
        bg.loop = true;

        const bgLp = this.ctx.createBiquadFilter();
        bgLp.type = 'lowpass';
        bgLp.frequency.value = 150;

        const bgG = this.ctx.createGain();
        bgG.gain.value = 0.32;

        bg.connect(bgLp);
        bgLp.connect(bgG);
        bgG.connect(trackGain);
        bg.start();
        loopSources.push(bg);
        cleanup.push(() => {
          try {
            bg.stop();
          } catch (e) {}
        });

        // 68 BPM 心脏搏动：离线预渲染的循环缓冲，完全脱离 JS 定时器，
        // 息屏 / 切后台时心跳依然稳定推进。
        const beat = this.ctx.createBufferSource();
        beat.buffer = this._getSynthBuffer('heartbeat');
        if (beat.buffer) {
          beat.loop = true;
          beat.connect(trackGain);
          beat.start();
          loopSources.push(beat);
          cleanup.push(() => {
            try {
              beat.stop();
            } catch (e) {}
          });
        }
      } else if (id === 'shush') {
        scale = 0.48;
        const src = this.ctx.createBufferSource();
        src.buffer = this._getNoiseBuffer('white');
        src.loop = true;

        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1720;
        bp.Q.value = 1.6;

        const envGain = this.ctx.createGain();
        envGain.gain.value = 0.001;

        src.connect(bp);
        bp.connect(envGain);
        envGain.connect(trackGain);
        src.start();
        loopSources.push(src);
        cleanup.push(() => {
          try {
            src.stop();
          } catch (e) {}
        });

        // 呼吸包络改由预渲染循环缓冲驱动增益节点，避免 JS 被挂起时呼吸中断
        const envSrc = this.ctx.createBufferSource();
        envSrc.buffer = this._getSynthBuffer('shushEnv');
        if (envSrc.buffer) {
          envSrc.loop = true;
          envSrc.connect(envGain.gain);
          envSrc.start();
          loopSources.push(envSrc);
          cleanup.push(() => {
            try {
              envSrc.stop();
            } catch (e) {}
          });
        }
      } else if (PRERENDERED[id]) {
        const def = PRERENDERED[id];
        scale = def.scale;
        if (def.ambience && this.ambienceSend) {
          trackGain.connect(this.ambienceSend);
        }

        // 整段离线渲染成循环缓冲：页面挂起也不断奏
        const src = this.ctx.createBufferSource();
        src.buffer = this._getSynthBuffer(id);
        if (src.buffer) {
          src.loop = true;
          src.connect(trackGain);
          src.start();
          loopSources.push(src);
          cleanup.push(() => {
            try {
              src.stop();
            } catch (e) {}
          });
        }
      }

      this._smoothParam(trackGain.gain, clampedVol * scale, 0.22);
      this.nodes[id] = { gain: trackGain, scale, cleanup, loopSources };
      if (this._sessionEndTime !== null && this._sessionEndTime !== undefined) {
        this._scheduleEntryStops(this.nodes[id], this._sessionEndTime);
      }
    }

    stopTrack(id) {
      const entry = this.nodes[id];
      if (!entry) return;
      delete this.nodes[id];

      if (this.ctx && entry.gain) {
        try {
          this._smoothParam(entry.gain.gain, 0.0001, 0.08);
        } catch (e) {}
      }

      setTimeout(() => {
        for (let i = 0; i < entry.cleanup.length; i++) {
          try {
            entry.cleanup[i]();
          } catch (e) {}
        }
        try {
          entry.gain.disconnect();
        } catch (e) {}
      }, 340);
    }

    _isContextProducing() {
      return Boolean(
        this.ctx &&
          this.analyser &&
          this.ctx.state === 'running' &&
          (this._isActive || Object.keys(this.nodes).length > 0)
      );
    }

    getEnergyLevel() {
      if (!this._isContextProducing()) {
        this._smoothedEnergy = 0;
        return 0;
      }

      if (!this._freqData || this._freqData.length !== this.analyser.frequencyBinCount) {
        this._freqData = new Uint8Array(this.analyser.frequencyBinCount);
      }
      this.analyser.getByteFrequencyData(this._freqData);

      // Focus RMS calculation on low-to-upper-mid bins (0..64, ~0..6kHz) where soothing energy lives
      const binLimit = Math.min(this._freqData.length, 64);
      let sumSq = 0;
      for (let i = 0; i < binLimit; i++) {
        const norm = this._freqData[i] / 255;
        sumSq += norm * norm;
      }
      const rms = Math.sqrt(sumSq / Math.max(1, binLimit));
      const scaled = Math.min(1, rms * 1.35);

      this._smoothedEnergy = this._smoothedEnergy * 0.74 + scaled * 0.26;
      return Math.max(0, Math.min(1, this._smoothedEnergy));
    }

    getFrequencyBars(count = 16) {
      const barCount = Math.max(1, Math.floor(Number(count) || 16));
      if (!this._isContextProducing()) {
        this._smoothedBars = new Array(barCount).fill(0);
        return this._smoothedBars.slice();
      }

      if (!this._freqData || this._freqData.length !== this.analyser.frequencyBinCount) {
        this._freqData = new Uint8Array(this.analyser.frequencyBinCount);
      }
      this.analyser.getByteFrequencyData(this._freqData);

      if (this._smoothedBars.length !== barCount) {
        this._smoothedBars = new Array(barCount).fill(0);
      }

      // Perceptually spaced low-to-mid bins (~0..3.8kHz across bins 0..42 of 256)
      const maxUsefulBin = Math.min(this._freqData.length - 1, 44);
      const out = new Array(barCount);

      for (let i = 0; i < barCount; i++) {
        const t0 = i / barCount;
        const t1 = (i + 1) / barCount;
        // Slight quadratic curve gives richer resolution to heartbeat/brown/ocean low end
        const startBin = Math.floor(Math.pow(t0, 1.45) * maxUsefulBin);
        const endBin = Math.max(startBin + 1, Math.ceil(Math.pow(t1, 1.45) * maxUsefulBin));

        let acc = 0;
        let samples = 0;
        for (let b = startBin; b <= Math.min(maxUsefulBin, endBin); b++) {
          acc += this._freqData[b] / 255;
          samples++;
        }
        const avg = samples > 0 ? acc / samples : 0;
        // Gentle upper-band tilt compensation so soft rain/musicbox notes read gracefully on canvas
        const tilt = 1.0 + t0 * 0.38;
        const target = Math.max(0, Math.min(1, avg * tilt));

        const smoothed = this._smoothedBars[i] * 0.68 + target * 0.32;
        this._smoothedBars[i] = smoothed;
        out[i] = smoothed;
      }

      return out;
    }
  }

  window.XiaomianAudio = { BabyAudioEngine };
})();
