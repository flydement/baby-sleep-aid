(function () {
  'use strict';

  const ALL_TRACK_IDS = [
    'womb',
    'brown',
    'pink',
    'shush',
    'rain',
    'ocean',
    'musicbox',
    'lullaby'
  ];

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
      }
      return p;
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

        this.pauseGain = this.ctx.createGain();
        this.pauseGain.gain.value = 1.0;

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
        merger.connect(this.fadeGain);

        // Master bus chain
        this.fadeGain.connect(this.pauseGain);
        this.pauseGain.connect(this.comfortLowShelf);
        this.comfortLowShelf.connect(this.comfortGain);
        this.comfortGain.connect(this.warmthFilter);
        this.warmthFilter.connect(this.masterGain);
        this.masterGain.connect(this.compressor);
        this.compressor.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);
      }

      if (this.ctx.state !== 'running') {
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
      if (!this.ctx || !this.comfortGain || !this.comfortLowShelf) return;

      const targetGain = 1.0 + clamped * 0.22;
      const targetShelfDb = clamped * 2.4;
      this._smoothParam(this.comfortGain.gain, targetGain, 0.14);
      this._smoothParam(this.comfortLowShelf.gain, targetShelfDb, 0.14);
    }

    async startAllEnabled(tracksMap, masterVolume, playSessionCheck, initialFadeMultiplier = 1.0) {
      // Perform all iOS unlock steps synchronously BEFORE any await
      this._setPlaybackAudioSession();
      this._startSilentKeepAlive();
      const resumePromise = this.ensureContext();
      this._playSilentUnlockPulse();

      this._isActive = true;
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

    stopAllGentle() {
      this._isActive = false;
      this._stopSilentKeepAlive();
      if (!this.ctx) return;

      if (this.pauseGain) {
        this._smoothParam(this.pauseGain.gain, 0.0001, 0.09);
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
    _createLookahead(stepFn) {
      let nextTime = this.ctx.currentTime + 0.04;
      let active = true;
      const LOOKAHEAD_SEC = 0.42;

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
      const iv = setInterval(tick, 120);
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
      trackGain.connect(this.fadeGain);

      let scale = 0.6;
      const cleanup = [];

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
        cleanup.push(() => {
          try {
            src.stop();
          } catch (e) {}
        });

        // Soft stereo raindrop plinks via lookahead clock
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

            if (this.ctx.createStereoPanner) {
              const pan = this.ctx.createStereoPanner();
              pan.pan.setValueAtTime(Math.random() * 1.4 - 0.7, when);
              osc.connect(g);
              g.connect(pan);
              pan.connect(trackGain);
            } else {
              osc.connect(g);
              g.connect(trackGain);
            }
            osc.start(when);
            osc.stop(when + 0.09);
          }
          return 0.24 + Math.random() * 0.22;
        });
        cleanup.push(stopDrops);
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
        cleanup.push(() => {
          try {
            bg.stop();
          } catch (e) {}
        });

        // Organic ~68 BPM lub-dub heartbeat with gentle respiratory rhythm & warm 2nd harmonic
        let beatCount = 0;
        const stopBeat = this._createLookahead((when) => {
          const makeThump = (offset, freq, peak) => {
            const t0 = when + offset;
            const osc = this.ctx.createOscillator();
            const harm = this.ctx.createOscillator();
            const harmG = this.ctx.createGain();
            const g = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, t0);
            osc.frequency.exponentialRampToValueAtTime(34, t0 + 0.18);

            harm.type = 'sine';
            harm.frequency.setValueAtTime(freq * 2, t0);
            harm.frequency.exponentialRampToValueAtTime(68, t0 + 0.15);
            harmG.gain.value = 0.15;

            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(peak, t0 + 0.032);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);

            osc.connect(g);
            harm.connect(harmG);
            harmG.connect(g);
            g.connect(trackGain);

            osc.start(t0);
            harm.start(t0);
            osc.stop(t0 + 0.26);
            harm.stop(t0 + 0.22);
          };
          makeThump(0.0, 68, 0.72);
          makeThump(0.24, 56, 0.45);
          beatCount++;
          return 0.882 * (1 + 0.015 * Math.sin(beatCount * 0.55));
        });
        cleanup.push(stopBeat);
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
        cleanup.push(() => {
          try {
            src.stop();
          } catch (e) {}
        });

        const stopShush = this._createLookahead((when) => {
          const peak = 0.52 + (Math.random() * 2 - 1) * 0.03;
          envGain.gain.setValueAtTime(0.001, when);
          envGain.gain.linearRampToValueAtTime(peak, when + 0.26);
          envGain.gain.exponentialRampToValueAtTime(0.001, when + 0.98);
          return 1.52 + (Math.random() * 2 - 1) * 0.06;
        });
        cleanup.push(stopShush);
      } else if (id === 'musicbox') {
        scale = 0.46;
        if (this.ambienceSend) {
          trackGain.connect(this.ambienceSend);
        }

        const notes = [
          523.25, 523.25, 783.99, 783.99, 880.00, 880.00, 783.99, 0,
          698.46, 698.46, 659.25, 659.25, 587.33, 587.33, 523.25, 0,
          783.99, 783.99, 698.46, 698.46, 659.25, 659.25, 587.33, 0,
          783.99, 783.99, 698.46, 698.46, 659.25, 659.25, 587.33, 0
        ];
        let step = 0;

        const stopMusic = this._createLookahead((when) => {
          const noteIndex = step % notes.length;
          const freq = notes[noteIndex];
          step++;

          if (freq > 0) {
            // +-6ms micro-timing humanization + gentle phrase velocity breathing
            const microOffset = (Math.random() * 2 - 1) * 0.006;
            const t0 = Math.max(this.ctx.currentTime + 0.004, when + microOffset);
            const phraseBreath = 0.91 + 0.09 * Math.sin((noteIndex / 8) * Math.PI);
            const touchJitter = 1 + (Math.random() * 2 - 1) * 0.055;
            const velocity = Math.max(0.76, Math.min(1.08, phraseBreath * touchJitter));

            const osc1 = this.ctx.createOscillator();
            const osc2 = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            const g2 = this.ctx.createGain();
            const lp = this.ctx.createBiquadFilter();

            lp.type = 'lowpass';
            lp.frequency.setValueAtTime(2450 + velocity * 550, t0);
            lp.frequency.exponentialRampToValueAtTime(1250, t0 + 1.4);

            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(freq, t0);
            osc2.type = 'triangle';
            osc2.frequency.setValueAtTime(freq * 2, t0);

            g2.gain.value = 0.115 * velocity;

            const peakGain = 0.43 * velocity;
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(peakGain, t0 + 0.017);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.62);

            osc1.connect(lp);
            osc2.connect(g2);
            g2.connect(lp);
            lp.connect(g);

            if (this.ctx.createStereoPanner) {
              const pan = this.ctx.createStereoPanner();
              const normPitch = Math.max(-1, Math.min(1, (freq - 680) / 280));
              pan.pan.setValueAtTime(normPitch * 0.18, t0);
              g.connect(pan);
              pan.connect(trackGain);
            } else {
              g.connect(trackGain);
            }

            osc1.start(t0);
            osc2.start(t0);
            osc1.stop(t0 + 1.7);
            osc2.stop(t0 + 1.7);
          }

          // Subtle phrase rubato around 0.94s per beat
          const rubato = 1 + 0.016 * Math.sin(step * 0.42);
          return 0.94 * rubato;
        });
        cleanup.push(stopMusic);
      } else if (id === 'lullaby') {
        scale = 0.50;
        if (this.ambienceSend) {
          trackGain.connect(this.ambienceSend);
        }

        const melody = [
          { f: 329.63, b: 0.5 }, { f: 329.63, b: 0.5 }, { f: 392.00, b: 1.5 }, { f: 329.63, b: 0.5 },
          { f: 329.63, b: 1.0 }, { f: 392.00, b: 1.5 }, { f: 0, b: 0.5 },
          { f: 329.63, b: 0.5 }, { f: 392.00, b: 0.5 }, { f: 523.25, b: 1.0 }, { f: 493.88, b: 1.0 },
          { f: 440.00, b: 1.0 }, { f: 440.00, b: 1.0 }, { f: 392.00, b: 1.5 }, { f: 0, b: 0.5 },
          { f: 293.66, b: 0.5 }, { f: 329.63, b: 0.5 }, { f: 349.23, b: 1.0 }, { f: 293.66, b: 1.0 },
          { f: 293.66, b: 0.5 }, { f: 329.63, b: 0.5 }, { f: 349.23, b: 1.5 }, { f: 0, b: 0.5 },
          { f: 293.66, b: 0.5 }, { f: 349.23, b: 0.5 }, { f: 493.88, b: 0.5 }, { f: 440.00, b: 0.5 },
          { f: 392.00, b: 1.0 }, { f: 493.88, b: 1.0 }, { f: 523.25, b: 2.0 }, { f: 0, b: 1.0 }
        ];
        let idx = 0;

        const stopLullaby = this._createLookahead((when) => {
          const phrasePos = idx % melody.length;
          const item = melody[phrasePos];
          idx++;

          if (item.f > 0) {
            // +-6ms micro-timing humanization + tender dynamic contour
            const microOffset = (Math.random() * 2 - 1) * 0.006;
            const t0 = Math.max(this.ctx.currentTime + 0.004, when + microOffset);
            const phraseContour = 0.90 + 0.10 * Math.sin((phrasePos / melody.length) * Math.PI * 2);
            const weightAccent = item.b >= 1.0 ? 1.04 : 0.94;
            const touchJitter = 1 + (Math.random() * 2 - 1) * 0.045;
            const velocity = Math.max(0.76, Math.min(1.08, phraseContour * weightAccent * touchJitter));

            const osc = this.ctx.createOscillator();
            const sub = this.ctx.createOscillator();
            const lp = this.ctx.createBiquadFilter();
            const g = this.ctx.createGain();
            const subG = this.ctx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(item.f, t0);
            sub.type = 'sine';
            sub.frequency.setValueAtTime(item.f * 0.5, t0);
            subG.gain.value = 0.28;

            lp.type = 'lowpass';
            lp.frequency.setValueAtTime(920 + velocity * 190, t0);
            lp.frequency.exponentialRampToValueAtTime(390, t0 + 1.85);

            const sustainDecay = Math.min(2.45, 1.75 + item.b * 0.35);
            const peakGain = 0.41 * velocity;
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(peakGain, t0 + 0.052);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + sustainDecay);

            osc.connect(lp);
            sub.connect(subG);
            subG.connect(lp);
            lp.connect(g);

            if (this.ctx.createStereoPanner) {
              const pan = this.ctx.createStereoPanner();
              const normPitch = Math.max(-1, Math.min(1, (item.f - 392) / 160));
              pan.pan.setValueAtTime(normPitch * 0.14, t0);
              g.connect(pan);
              pan.connect(trackGain);
            } else {
              g.connect(trackGain);
            }

            osc.start(t0);
            sub.start(t0);
            osc.stop(t0 + sustainDecay + 0.1);
            sub.stop(t0 + sustainDecay + 0.1);
          }

          const rubato = 1 + 0.018 * Math.sin(idx * 0.36);
          return item.b * 0.96 * rubato;
        });
        cleanup.push(stopLullaby);
      }

      this._smoothParam(trackGain.gain, clampedVol * scale, 0.22);
      this.nodes[id] = { gain: trackGain, scale, cleanup };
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
