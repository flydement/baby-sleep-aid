/*!
 * synth.js · 小眠离线预渲染合成模块
 * ---------------------------------------------------------------------------
 * 纯 JavaScript 数学实现，不依赖 Web Audio API，可在 Node 中直接 require 校验。
 * 目的：把「子宫心跳 / 轻柔嘘声 / 八音盒 / 摇篮曲」这类周期性声景从
 * setInterval 驱动的实时调度中剥离出来，改为一次性渲染成可循环的 AudioBuffer。
 * 页面被 iOS/Android 挂起（息屏、切后台）时，音频仍由采样时钟连续推进，
 * 不会再出现「旋律卡住 / 呼吸中断」的问题。
 *
 * 对外接口：window.XiaomianSynth / module.exports
 *   renderHeartbeat(sampleRate, rng)  -> Float32Array (mono)
 *   renderShushEnvelope(sampleRate, rng) -> Float32Array (mono, 增益包络)
 *   renderMusicbox(sampleRate, rng)   -> { left, right, length }
 *   renderLullaby(sampleRate, rng)    -> { left, right, length }
 *   renderHarp / renderPiano / renderKalimba(sampleRate, rng) -> { left, right, length }
 *   renderMobile / renderHum / renderCrickets(sampleRate, rng) -> { left, right, length }
 *   renderWarmPad(sampleRate)         -> { left, right, length }
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module && typeof module.exports === 'object') {
    module.exports = api;
  }
  if (root) root.XiaomianSynth = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this), function () {
  'use strict';

  var TWO_PI = Math.PI * 2;

  /* ======================== 基础工具 ======================== */

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function createRng(rng) {
    return typeof rng === 'function' ? rng : Math.random;
  }

  /** 线性 LCG，便于 Node 端复现同一份渲染结果 */
  function seededRandom(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  /**
   * 与 Web Audio BiquadFilterNode(lowpass) 同构的 RBJ 双二阶系数。
   * Web Audio 内部每 128 采样点重算一次系数，这里每 32 点重算，误差可忽略。
   */
  function lowpassCoeffs(fc, fs, Q) {
    var f = clamp(fc, 20, fs * 0.45);
    var w0 = TWO_PI * f / fs;
    var cw = Math.cos(w0);
    var sw = Math.sin(w0);
    var alpha = sw / (2 * Q);
    var a0 = 1 + alpha;
    return {
      b0: ((1 - cw) / 2) / a0,
      b1: (1 - cw) / a0,
      b2: ((1 - cw) / 2) / a0,
      a1: (-2 * cw) / a0,
      a2: (1 - alpha) / a0
    };
  }

  /** 指数扫频低通：截止频率由 fcStart 指数下降到 fcEnd */
  function lowpassMono(input, sampleRate, fcStart, fcEnd, sweepSec, Q) {
    var out = new Float32Array(input.length);
    var y1 = 0, y2 = 0, x1 = 0, x2 = 0;
    var coeffs = lowpassCoeffs(fcStart, sampleRate, Q);
    var block = 32;
    for (var i = 0; i < input.length; i++) {
      if (i % block === 0) {
        var t = i / sampleRate;
        var u = sweepSec > 0 ? clamp(t / sweepSec, 0, 1) : 1;
        coeffs = lowpassCoeffs(fcStart * Math.pow(fcEnd / fcStart, u), sampleRate, Q);
      }
      var x = input[i];
      var y = coeffs.b0 * x + coeffs.b1 * x1 + coeffs.b2 * x2 - coeffs.a1 * y1 - coeffs.a2 * y2;
      x2 = x1; x1 = x; y2 = y1; y1 = y;
      out[i] = y;
    }
    return out;
  }

  /**
   * Web Audio 包络还原：
   *   0.0001 --线性--> peak --指数--> 0.0001
   */
  function envelopeAt(t, attack, peak, decayEnd) {
    if (t < 0) return 0;
    if (t < attack) return 0.0001 + (peak - 0.0001) * (t / attack);
    if (t >= decayEnd) return 0.0001;
    var u = (t - attack) / (decayEnd - attack);
    return peak * Math.pow(0.0001 / peak, u);
  }

  /** 整段生成 envelopeAt 包络：指数段用递推代替逐点 Math.pow */
  function envelopeCurve(n, sampleRate, attack, peak, decayEnd) {
    var env = new Float32Array(n);
    var i = 0;
    for (; i < n && i / sampleRate < attack; i++) env[i] = envelopeAt(i / sampleRate, attack, peak, decayEnd);
    var v = envelopeAt(i / sampleRate, attack, peak, decayEnd);
    var ratio = Math.pow(0.0001 / peak, 1 / ((decayEnd - attack) * sampleRate));
    for (; i < n && i / sampleRate < decayEnd; i++) {
      env[i] = v;
      v *= ratio;
    }
    for (; i < n; i++) env[i] = 0.0001;
    return env;
  }

  /** 理想三角波（band-unlimited），相位为弧度 */
  function triangleAt(phase) {
    var u = phase / TWO_PI + 0.25;
    u -= Math.floor(u);
    return 1 - 4 * Math.abs(u - 0.5);
  }

  /** 等功率声像：pan ∈ [-1, 1] */
  function panGains(pan) {
    var p = clamp(pan, -1, 1);
    var a = (p + 1) * Math.PI / 4;
    return { left: Math.cos(a), right: Math.sin(a) };
  }

  function mixInto(out, mono, env, startSample, pan, gain) {
    var gains = panGains(pan);
    var gl = gains.left * gain;
    var gr = gains.right * gain;
    var n = mono.length;
    for (var i = 0; i < n; i++) {
      var idx = startSample + i;
      if (idx < 0 || idx >= out.length) continue;
      var v = mono[i] * env[i] * gain;
      out.left[idx] += v * gl;
      out.right[idx] += v * gr;
    }
  }

  /* ======================== 子宫心跳 ======================== */

  /**
   * 68 BPM lub-dub 心跳。8 个心跳为一组循环，组内节拍间隔按正弦微幅起伏
   * （2π/8 为整数倍，保证循环点相位连续、无爆音）。
   */
  function renderHeartbeat(sampleRate, rng) {
    var rand = createRng(rng);
    var beats = 8;
    var base = 0.882;
    var intervals = [];
    var total = 0;
    var k;
    for (k = 0; k < beats; k++) {
      var interval = base * (1 + 0.015 * Math.sin(TWO_PI * k / beats));
      intervals.push(interval);
      total += interval;
    }
    var length = Math.ceil(total * sampleRate);
    var out = new Float32Array(length);
    var t = 0;
    for (k = 0; k < beats; k++) {
      addThump(out, sampleRate, t, 68, 0.72);
      addThump(out, sampleRate, t + 0.24, 56, 0.45);
      t += intervals[k];
    }
    // 极轻微的随机电平抖动，避免机械重复感
    return out;
  }

  function addThump(out, sampleRate, t0, f0, peak) {
    var dur = 0.26;
    var n = Math.ceil(dur * sampleRate);
    var start = Math.floor(t0 * sampleRate);
    var p1 = 0;
    var p2 = 0;
    for (var i = 0; i < n; i++) {
      var t = i / sampleRate;
      // 基音：68Hz -> 34Hz 指数下滑（0.18s）
      var f1 = f0 * Math.pow(34 / f0, Math.min(t, 0.18) / 0.18);
      // 泛音：2 倍频 -> 68Hz 指数下滑（0.15s），与原实现一致使用固定目标 68Hz
      var f2 = (f0 * 2) * Math.pow(68 / (f0 * 2), Math.min(t, 0.15) / 0.15);
      p1 += TWO_PI * f1 / sampleRate;
      p2 += TWO_PI * f2 / sampleRate;
      var env = envelopeAt(t, 0.032, peak, 0.24);
      var v = (Math.sin(p1) + 0.15 * Math.sin(p2)) * env;
      var idx = start + i;
      if (idx >= 0 && idx < out.length) out[idx] += v;
    }
  }

  /* ======================== 轻柔嘘声包络 ======================== */

  /**
   * 嘘声呼吸包络（增益曲线），4 次呼吸为一组循环。
   * 原实现由 JS 定时调度呼吸包络，这里改为可循环包络缓冲，驱动既有带通滤波器的增益。
   */
  function renderShushEnvelope(sampleRate, rng) {
    var rand = createRng(rng);
    var breaths = 4;
    var period = 1.52;
    var breathLen = Math.ceil(period * sampleRate);
    var length = breathLen * breaths;
    var out = new Float32Array(length);
    for (var b = 0; b < breaths; b++) {
      var peak = 0.52 * (1 + (rand() * 2 - 1) * 0.03);
      var offset = b * breathLen;
      for (var i = 0; i < breathLen; i++) {
        var t = i / sampleRate;
        var v;
        if (t < 0.26) {
          v = 0.001 + (peak - 0.001) * (t / 0.26);
        } else if (t < 0.98) {
          var u = (t - 0.26) / 0.72;
          v = peak * Math.pow(0.001 / peak, u);
        } else {
          v = 0.001;
        }
        out[offset + i] = v;
      }
    }
    return out;
  }

  /* ======================== 八音盒 ======================== */

  var MUSICBOX_NOTES = [
    523.25, 523.25, 783.99, 783.99, 880.00, 880.00, 783.99, 0,
    698.46, 698.46, 659.25, 659.25, 587.33, 587.33, 523.25, 0,
    783.99, 783.99, 698.46, 698.46, 659.25, 659.25, 587.33, 0,
    783.99, 783.99, 698.46, 698.46, 659.25, 659.25, 587.33, 0
  ];

  /** 慢速《小星星》八音盒，单乐句渲染后循环 */
  function renderMusicbox(sampleRate, rng) {
    var rand = createRng(rng);
    var steps = MUSICBOX_NOTES.length;
    var starts = [];
    var t = 0;
    var i;
    for (i = 0; i < steps; i++) {
      starts.push(t);
      t += 0.94 * (1 + 0.016 * Math.sin((i + 1) * 0.42));
    }
    var length = Math.ceil((t + 1.9) * sampleRate);
    var out = { left: new Float32Array(length), right: new Float32Array(length), length: length };

    for (i = 0; i < steps; i++) {
      var freq = MUSICBOX_NOTES[i];
      if (!freq) continue;

      var microOffset = (rand() * 2 - 1) * 0.006;
      var t0 = Math.max(0, starts[i] + microOffset);
      var phraseBreath = 0.91 + 0.09 * Math.sin((i / 8) * Math.PI);
      var touchJitter = 1 + (rand() * 2 - 1) * 0.055;
      var velocity = clamp(phraseBreath * touchJitter, 0.76, 1.08);

      var dur = 1.7;
      var n = Math.ceil(dur * sampleRate);
      var raw = new Float32Array(n);
      var env = envelopeCurve(n, sampleRate, 0.017, 0.43 * velocity, 1.62);
      var p1 = 0;
      var p2 = 0;
      var j;
      for (j = 0; j < n; j++) {
        p1 += TWO_PI * freq / sampleRate;
        p2 += TWO_PI * (freq * 2) / sampleRate;
        raw[j] = Math.sin(p1) + 0.115 * velocity * triangleAt(p2);
      }
      var filtered = lowpassMono(raw, sampleRate, 2450 + velocity * 550, 1250, 1.4, 1);
      var normPitch = clamp((freq - 680) / 280, -1, 1);
      mixInto(out, filtered, env, Math.floor(t0 * sampleRate), normPitch * 0.18, 1);
    }
    return out;
  }

  /* ======================== 摇篮曲 ======================== */

  var LULLABY_MELODY = [
    { f: 329.63, b: 0.5 }, { f: 329.63, b: 0.5 }, { f: 392.00, b: 1.5 }, { f: 329.63, b: 0.5 },
    { f: 329.63, b: 1.0 }, { f: 392.00, b: 1.5 }, { f: 0, b: 0.5 },
    { f: 329.63, b: 0.5 }, { f: 392.00, b: 0.5 }, { f: 523.25, b: 1.0 }, { f: 493.88, b: 1.0 },
    { f: 440.00, b: 1.0 }, { f: 440.00, b: 1.0 }, { f: 392.00, b: 1.5 }, { f: 0, b: 0.5 },
    { f: 293.66, b: 0.5 }, { f: 329.63, b: 0.5 }, { f: 349.23, b: 1.0 }, { f: 293.66, b: 1.0 },
    { f: 293.66, b: 0.5 }, { f: 329.63, b: 0.5 }, { f: 349.23, b: 1.5 }, { f: 0, b: 0.5 },
    { f: 293.66, b: 0.5 }, { f: 349.23, b: 0.5 }, { f: 493.88, b: 0.5 }, { f: 440.00, b: 0.5 },
    { f: 392.00, b: 1.0 }, { f: 493.88, b: 1.0 }, { f: 523.25, b: 2.0 }, { f: 0, b: 1.0 }
  ];

  /** 柔音勃拉姆斯摇篮曲，单乐句渲染后循环 */
  function renderLullaby(sampleRate, rng) {
    var rand = createRng(rng);
    var steps = LULLABY_MELODY.length;
    var starts = [];
    var t = 0;
    var i;
    for (i = 0; i < steps; i++) {
      starts.push(t);
      var item = LULLABY_MELODY[i];
      var rubato = 1 + 0.018 * Math.sin((i + 1) * 0.36);
      t += item.b * 0.96 * rubato;
    }
    var length = Math.ceil((t + 2.6) * sampleRate);
    var out = { left: new Float32Array(length), right: new Float32Array(length), length: length };

    for (i = 0; i < steps; i++) {
      var note = LULLABY_MELODY[i];
      if (!note.f) continue;

      var microOffset = (rand() * 2 - 1) * 0.006;
      var t0 = Math.max(0, starts[i] + microOffset);
      var phraseContour = 0.90 + 0.10 * Math.sin((i / steps) * TWO_PI);
      var weightAccent = note.b >= 1.0 ? 1.04 : 0.94;
      var touchJitter = 1 + (rand() * 2 - 1) * 0.045;
      var velocity = clamp(phraseContour * weightAccent * touchJitter, 0.76, 1.08);

      var sustainDecay = Math.min(2.45, 1.75 + note.b * 0.35);
      var dur = sustainDecay + 0.12;
      var n = Math.ceil(dur * sampleRate);
      var raw = new Float32Array(n);
      var env = envelopeCurve(n, sampleRate, 0.052, 0.41 * velocity, sustainDecay);
      var p1 = 0;
      var p2 = 0;
      var j;
      for (j = 0; j < n; j++) {
        p1 += TWO_PI * note.f / sampleRate;
        p2 += TWO_PI * (note.f * 0.5) / sampleRate;
        raw[j] = triangleAt(p1) + 0.28 * Math.sin(p2);
      }
      var filtered = lowpassMono(raw, sampleRate, 920 + velocity * 190, 390, 1.85, 1);
      var normPitch = clamp((note.f - 392) / 160, -1, 1);
      mixInto(out, filtered, env, Math.floor(t0 * sampleRate), normPitch * 0.14, 1);
    }
    return out;
  }

  /* ======================== 竖琴 · 钢琴 · 拇指琴 ======================== */

  /** 音色由若干分音组成：[倍频, 幅度, 衰减到 -60dB 的秒数] */
  var VOICES = {
    harp: { attack: 0.012, partials: [[1, 1, 3.4], [2, 0.34, 2.0], [3, 0.13, 1.2], [4, 0.05, 0.8]] },
    piano: { attack: 0.024, partials: [[1, 1, 3.0], [2, 0.28, 1.7], [3, 0.08, 1.0]] },
    chime: { attack: 0.014, partials: [[1, 1, 3.2], [2, 0.16, 1.8], [3, 0.05, 0.7]] },
    kalimba: { attack: 0.010, partials: [[1, 1, 2.2], [2, 0.10, 1.0], [5.4, 0.035, 0.22]] }
  };

  function midiToHz(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  /**
   * 把音符写进循环缓冲。余音越过结尾时绕回开头，因此循环处没有停顿也没有断音。
   * notes: { t 秒, m MIDI 音高, v 力度 }
   */
  function renderNotes(sampleRate, rng, seconds, voice, notes, level) {
    var rand = createRng(rng);
    var length = Math.round(seconds * sampleRate);
    var out = { left: new Float32Array(length), right: new Float32Array(length), length: length };
    var attackN = Math.round(voice.attack * sampleRate);

    notes.forEach(function (note) {
      var start = Math.max(0, Math.round((note.t + (rand() * 2 - 1) * 0.008) * sampleRate));
      var velocity = note.v * (1 + (rand() * 2 - 1) * 0.05) * level;
      var gains = panGains(clamp((note.m - 66) / 14, -1, 1) * 0.28);

      voice.partials.forEach(function (p) {
        // 正弦与指数衰减合成一个复数旋转，逐点只需几次乘法
        var w = TWO_PI * midiToHz(note.m) * p[0] / sampleRate;
        var decay = Math.pow(0.001, 1 / (p[2] * sampleRate));
        var cr = Math.cos(w) * decay;
        var ci = Math.sin(w) * decay;
        var re = velocity * p[1];
        var im = 0;
        var n = Math.round(p[2] * 1.3 * sampleRate);
        var idx = start % length;
        for (var i = 0; i < n; i++) {
          var a = i < attackN ? 0.5 - 0.5 * Math.cos(Math.PI * i / attackN) : 1;
          out.left[idx] += im * a * gains.left;
          out.right[idx] += im * a * gains.right;
          var nextRe = re * cr - im * ci;
          im = re * ci + im * cr;
          re = nextRe;
          if (++idx === length) idx = 0;
        }
      });
    });
    return out;
  }

  /** 把 [MIDI 音高或 0(休止), 拍数] 展开成带时间的音符；bass 为 [起始拍, 音高] */
  function sequence(melody, beatSec, bass, barBeats) {
    var notes = [];
    var beat = 0;
    melody.forEach(function (item) {
      if (item[0]) {
        var onBar = beat % barBeats === 0;
        notes.push({ t: beat * beatSec, m: item[0], v: onBar ? 1 : 0.86 });
      }
      beat += item[1];
    });
    bass.forEach(function (item) {
      notes.push({ t: item[0] * beatSec, m: item[1], v: 0.5 });
    });
    return { notes: notes, seconds: beat * beatSec };
  }

  /** 帕赫贝尔《卡农》和声进行，C 大调缓慢分解和弦（公有领域） */
  function renderHarp(sampleRate, rng) {
    var chords = [
      [48, 55, 60, 64], [43, 55, 59, 62], [45, 52, 60, 64], [40, 52, 55, 59],
      [41, 53, 57, 60], [36, 48, 52, 55], [41, 53, 57, 60], [43, 50, 55, 59]
    ];
    var top = [76, 74, 72, 71, 69, 67, 69, 71];
    var step = 0.52;
    var notes = [];
    chords.forEach(function (c, i) {
      var t = i * 8 * step;
      var order = [c[0], c[1], c[2], c[3], top[i], c[3], c[2], c[1]];
      order.forEach(function (m, k) {
        notes.push({ t: t + k * step, m: m, v: k === 4 ? 0.95 : (k === 0 ? 0.8 : 0.58) });
      });
    });
    return renderNotes(sampleRate, rng, 64 * step, VOICES.harp, notes, 0.225);
  }

  /** 法国童谣《月光下》Au clair de la lune，AABA（公有领域） */
  function renderPiano(sampleRate, rng) {
    var A = [[60, 1], [60, 1], [60, 1], [62, 1], [64, 2], [62, 2], [60, 1], [64, 1], [62, 1], [62, 1], [60, 4]];
    var B = [[62, 1], [62, 1], [62, 1], [62, 1], [57, 2], [57, 2], [62, 1], [60, 1], [59, 1], [57, 1], [55, 4]];
    var bassA = [[0, 48], [4, 48], [6, 43], [8, 48], [10, 43], [12, 48], [14, 52]];
    var bassB = [[0, 50], [4, 45], [8, 50], [10, 47], [12, 43], [14, 47]];
    var bass = [];
    [bassA, bassA, bassB, bassA].forEach(function (part, i) {
      part.forEach(function (n) { bass.push([n[0] + i * 16, n[1]]); });
    });
    // 旋律整体升一组半，落在手机扬声器更清楚的音区
    var melody = A.concat(A, B, A).map(function (n) { return [n[0] + 12, n[1]]; });
    var seq = sequence(melody, 0.72, bass, 4);
    return renderNotes(sampleRate, rng, seq.seconds, VOICES.piano, seq.notes, 0.24);
  }

  /** 江苏民歌《茉莉花》，五声音阶（公有领域） */
  function renderKalimba(sampleRate, rng) {
    var first = [[64, 1], [64, 0.5], [67, 0.5], [69, 0.5], [72, 0.5], [72, 0.5], [69, 0.5], [67, 1], [67, 0.5], [69, 0.5], [67, 2]];
    var melody = first.concat(first, [
      [67, 1], [67, 1], [67, 1], [64, 0.5], [67, 0.5], [69, 1], [69, 1], [67, 2],
      [64, 1], [62, 0.5], [64, 0.5], [67, 1], [64, 0.5], [62, 0.5], [60, 1], [60, 0.5], [62, 0.5], [60, 2],
      [64, 0.5], [62, 0.5], [60, 0.5], [64, 0.5], [62, 1.5], [64, 0.5], [67, 1], [69, 0.5], [72, 0.5], [67, 2],
      [62, 1], [64, 0.5], [67, 0.5], [62, 0.5], [64, 0.5], [60, 0.5], [57, 0.5], [55, 3], [0, 1]
    ]).map(function (n) { return [n[0] ? n[0] + 5 : 0, n[1]]; });
    var bass = [];
    [53, 60, 53, 60, 53, 58, 53, 53, 53, 60, 55, 48].forEach(function (m, i) { bass.push([i * 4, m]); });
    var seq = sequence(melody, 0.86, bass, 4);
    return renderNotes(sampleRate, rng, seq.seconds, VOICES.kalimba, seq.notes, 0.24);
  }

  /** 舒伯特《摇篮曲》D.498 开头乐句的床铃版，第二遍换到低八度（公有领域） */
  function renderMobile(sampleRate, rng) {
    var phrase = [
      [76, 1], [79, 1], [74, 0.75], [76, 0.25], [77, 1],
      [76, 0.5], [76, 0.5], [74, 0.5], [72, 0.5], [71, 0.5], [72, 0.5], [74, 0.5], [67, 0.5],
      [76, 1], [79, 1], [74, 0.75], [76, 0.25], [77, 1],
      [76, 0.5], [76, 0.5], [74, 0.75], [76, 0.25], [72, 2]
    ];
    var low = phrase.map(function (n) { return [n[0] - 12, n[1]]; });
    var bass = [];
    [48, 43, 48, 43, 48, 43, 48, 43].forEach(function (m, i) {
      bass.push([i * 4, i === 3 || i === 7 ? 48 : m], [i * 4 + 2, 55]);
    });
    var seq = sequence(phrase.concat(low), 1.12, bass, 4);
    return renderNotes(sampleRate, rng, seq.seconds, VOICES.chime, seq.notes, 0.22);
  }

  /* ======================== 轻声哼唱 ======================== */

  /** 闭口哼唱音色的《Hush, Little Baby》：连音、缓起缓收、极浅颤音（传统民谣改编） */
  function renderHum(sampleRate, rng) {
    var rand = createRng(rng);
    var verse = [
      [55, 1], [64, 0.5], [64, 0.5], [64, 1], [65, 1], [64, 1], [62, 0.5], [62, 0.5], [62, 2],
      [55, 0.5], [55, 0.5], [62, 0.5], [62, 0.5], [62, 1], [64, 0.5], [64, 0.5], [62, 1], [60, 1], [60, 2]
    ];
    var melody = verse.concat(verse);
    var beatSec = 0.84;
    var length = Math.round(32 * beatSec * sampleRate);
    var out = { left: new Float32Array(length), right: new Float32Array(length), length: length };
    var beat = 0;
    melody.forEach(function (item) {
      var hz = midiToHz(item[0] + 5);
      var hold = item[1] * beatSec;
      var attack = 0.13;
      var release = 0.24;
      var n = Math.round((hold + release) * sampleRate);
      var idx = Math.round(beat * beatSec * sampleRate) % length;
      var level = 0.2 * (0.92 + rand() * 0.12);
      var phase = 0;
      for (var i = 0; i < n; i++) {
        var t = i / sampleRate;
        // 颤音等音站稳后才慢慢出现，听感接近真人气息
        var depth = 0.0045 * clamp((t - 0.35) / 0.5, 0, 1);
        phase += TWO_PI * hz * (1 + depth * Math.sin(TWO_PI * 4.6 * t)) / sampleRate;
        var a = t < attack ? t / attack : (t > hold ? 1 - (t - hold) / release : 1);
        a = a * a * (3 - 2 * a);
        var v = level * a * (Math.sin(phase) + 0.30 * Math.sin(2 * phase) + 0.10 * Math.sin(3 * phase));
        out.left[idx] += v * 0.74;
        out.right[idx] += v * 0.68;
        if (++idx === length) idx = 0;
      }
      beat += item[1];
    });
    return out;
  }

  /* ======================== 夏夜虫鸣 ======================== */

  /** 三只远近不同的蟋蟀，音高压到 2kHz 左右并缓起缓收，避免尖锐刺耳 */
  function renderCrickets(sampleRate, rng) {
    var rand = createRng(rng);
    var seconds = 24;
    var length = Math.round(seconds * sampleRate);
    var out = { left: new Float32Array(length), right: new Float32Array(length), length: length };
    [[2050, 1.5, -0.5, 0.26], [2230, 2.0, 0.55, 0.16], [1880, 2.4, 0.1, 0.11]].forEach(function (c) {
      var gains = panGains(c[2]);
      for (var t = rand() * 0.6; t < seconds - 0.3; t += c[1] * (0.85 + rand() * 0.3)) {
        var level = c[3] * (0.75 + rand() * 0.25);
        // 一次鸣叫由三到四个短促的颤音组成
        var pulses = rand() < 0.5 ? 3 : 4;
        for (var p = 0; p < pulses; p++) {
          var n = Math.round(0.052 * sampleRate);
          var start = Math.round((t + p * 0.07) * sampleRate);
          for (var i = 0; i < n; i++) {
            var env = Math.sin(Math.PI * i / n);
            var v = level * env * env * Math.sin(TWO_PI * c[0] * i / sampleRate);
            var idx = (start + i) % length;
            out.left[idx] += v * gains.left;
            out.right[idx] += v * gains.right;
          }
        }
      }
    });
    return out;
  }

  /* ======================== 暖音长垫 ======================== */

  /**
   * 纯五度叠置的绵长和音，没有旋律也没有噪声。
   * 所有频率与起伏都取整到循环长度的整数周期，循环处天然连续。
   */
  function renderWarmPad(sampleRate) {
    var seconds = 24;
    var length = Math.round(seconds * sampleRate);
    var out = { left: new Float32Array(length), right: new Float32Array(length), length: length };
    // [频率, 幅度, 24 秒内起伏次数]
    var tones = [
      [130.81, 1, 1], [196.00, 0.8, 2], [261.63, 0.6, 3], [293.66, 0.3, 2], [392.00, 0.26, 3], [523.25, 0.1, 4]
    ];
    tones.forEach(function (tone, k) {
      ['left', 'right'].forEach(function (side, s) {
        var ch = out[side];
        // 左右声道相差极小频率，形成缓慢的宽度感
        var cycles = Math.round(tone[0] * seconds) + (s ? 1 : -1);
        var w = TWO_PI * cycles / length;
        var lfo = TWO_PI * tone[2] / length;
        var phase = k * 1.7 + s * 0.9;
        for (var i = 0; i < length; i++) {
          ch[i] += 0.11 * tone[1] * Math.sin(w * i + phase) * (0.72 + 0.28 * Math.sin(lfo * i + k * 2.1));
        }
      });
    });
    return out;
  }

  return {
    renderHum: renderHum,
    renderMobile: renderMobile,
    renderCrickets: renderCrickets,
    renderHarp: renderHarp,
    renderPiano: renderPiano,
    renderKalimba: renderKalimba,
    renderWarmPad: renderWarmPad,
    renderHeartbeat: renderHeartbeat,
    renderShushEnvelope: renderShushEnvelope,
    renderMusicbox: renderMusicbox,
    renderLullaby: renderLullaby,
    seededRandom: seededRandom,
    lowpassCoeffs: lowpassCoeffs,
    envelopeAt: envelopeAt
  };
});
