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

  return {
    renderHeartbeat: renderHeartbeat,
    renderShushEnvelope: renderShushEnvelope,
    renderMusicbox: renderMusicbox,
    renderLullaby: renderLullaby,
    seededRandom: seededRandom,
    lowpassCoeffs: lowpassCoeffs,
    envelopeAt: envelopeAt
  };
});
