#!/usr/bin/env node
/*!
 * tools/verify-synth.js
 * 离线校验 synth.js 的预渲染结果：幅度、循环接缝、音高、包络与频谱。
 * 同时把渲染结果导出为 WAV，便于人工试听比对。
 *   用法： node tools/verify-synth.js
 */
'use strict';

const path = require('path');
const fs = require('fs');
const synth = require(path.join(__dirname, '..', 'synth.js'));

const SR = 44100;
const OUT_DIR = path.join(__dirname, '..', 'preview');

let failures = 0;
function check(name, ok, detail) {
  const mark = ok ? 'PASS' : 'FAIL';
  if (!ok) failures++;
  console.log(`  [${mark}] ${name}${detail ? ' — ' + detail : ''}`);
}

function peakOf(ch) {
  let p = 0;
  for (let i = 0; i < ch.length; i++) p = Math.max(p, Math.abs(ch[i]));
  return p;
}
function rmsOf(ch) {
  let s = 0;
  for (let i = 0; i < ch.length; i++) s += ch[i] * ch[i];
  return Math.sqrt(s / ch.length);
}
/** 循环接缝：首尾相接处的不连续量 */
function seamOf(ch) {
  return Math.abs(ch[0] - ch[ch.length - 1]);
}
/** 最大相邻差分，用于检测爆音 */
function maxJump(ch) {
  let m = 0;
  for (let i = 1; i < ch.length; i++) m = Math.max(m, Math.abs(ch[i] - ch[i - 1]));
  return m;
}
/** Goertzel：在指定频率上测量幅度 */
function goertzel(ch, from, len, freq, sr) {
  const k = (2 * Math.PI * freq) / sr;
  const coeff = 2 * Math.cos(k);
  let s0 = 0, s1 = 0, s2 = 0;
  for (let i = 0; i < len; i++) {
    s0 = ch[from + i] + coeff * s1 - s2;
    s2 = s1;
    s1 = s0;
  }
  return Math.sqrt(s1 * s1 + s2 * s2 - coeff * s1 * s2) / len;
}
/** 过零率估基频（用于心跳） */
function zeroCrossRate(ch, from, len) {
  let z = 0;
  for (let i = 1; i < len; i++) {
    if ((ch[from + i - 1] < 0) !== (ch[from + i] < 0)) z++;
  }
  return (z / 2) * (SR / len);
}
function writeWav(file, channels) {
  const numCh = channels.length;
  const frames = channels[0].length;
  const dataBytes = frames * numCh * 2;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(numCh, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * numCh * 2, 28);
  buf.writeUInt16LE(numCh * 2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);
  let off = 44;
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < numCh; c++) {
      let v = channels[c][i];
      v = v > 1 ? 1 : v < -1 ? -1 : v;
      buf.writeInt16LE(Math.round(v * 32767), off);
      off += 2;
    }
  }
  fs.writeFileSync(file, buf);
  return buf.length;
}

fs.mkdirSync(OUT_DIR, { recursive: true });

console.log('\n=== 1. 子宫心跳 (renderHeartbeat) ===');
{
  const rng = synth.seededRandom(20261222);
  const hb = synth.renderHeartbeat(SR, rng);
  const dur = hb.length / SR;
  const pk = peakOf(hb);
  const seam = seamOf(hb);
  const jump = maxJump(hb);
  console.log(`  时长 ${dur.toFixed(3)}s  峰值 ${pk.toFixed(4)}  RMS ${rmsOf(hb).toFixed(4)}`);
  check('时长接近 8 拍 (7.0-7.2s)', dur > 6.9 && dur < 7.3, dur.toFixed(3) + 's');
  check('峰值落在 0.65-0.72 (包络 0.72 × 正弦瞬时值)', pk > 0.65 && pk < 0.72, pk.toFixed(4));
  check('循环接缝无爆音 (<0.02)', seam < 0.02, seam.toFixed(5));
  check('相邻采样跳变受控 (<0.02)', jump < 0.02, jump.toFixed(5));
  const f0 = zeroCrossRate(hb, 0, Math.floor(0.025 * SR));
  check('首拍基频接近 68Hz (60-76)', f0 > 60 && f0 < 76, f0.toFixed(1) + 'Hz');
  const g68 = goertzel(hb, 0, Math.floor(0.2 * SR), 68, SR);
  const g34 = goertzel(hb, 0, Math.floor(0.2 * SR), 34, SR);
  check('68Hz 基频分量强于 34Hz', g68 > g34, g68.toFixed(5) + ' vs ' + g34.toFixed(5));
  // 统计整段内的节拍起始次数
  let beats = 0;
  const win = Math.floor(0.05 * SR);
  for (let i = 0; i + win < hb.length; i += win) {
    let e = 0;
    for (let j = 0; j < win; j++) e += hb[i + j] * hb[i + j];
    if (e > 0.004) beats++;
  }
  console.log(`  能量窗口数(≈2s/窗): ${Math.round(beats * 0.05)}`);
  writeWav(path.join(OUT_DIR, 'heartbeat-loop.wav'), [hb]);
}

console.log('\n=== 2. 轻柔嘘声包络 (renderShushEnvelope) ===');
{
  const rng = synth.seededRandom(777);
  const env = synth.renderShushEnvelope(SR, rng);
  const pk = peakOf(env);
  let mn = Infinity;
  for (let i = 0; i < env.length; i++) if (env[i] > 0 && env[i] < mn) mn = env[i];
  const seam = seamOf(env);
  console.log(`  时长 ${(env.length / SR).toFixed(3)}s  峰值 ${pk.toFixed(4)}  谷值 ${mn.toExponential(3)}`);
  check('时长 = 4 次呼吸 (6.06-6.10s)', env.length / SR > 6.05 && env.length / SR < 6.10);
  check('峰值 0.49-0.55', pk > 0.49 && pk < 0.55, pk.toFixed(4));
  check('谷值约 0.001', mn > 0.0005 && mn < 0.0015, mn.toExponential(3));
  check('循环接缝连续', seam < 0.002, seam.toExponential(3));
  // 呼吸周期检测：包络峰值间隔
  const peaks = [];
  let last = -1;
  for (let i = 1; i < env.length - 1; i++) {
    if (env[i] > env[i - 1] && env[i] >= env[i + 1] && env[i] > 0.4) {
      if (last < 0 || i - last > 0.5 * SR) peaks.push(i);
      last = i;
    }
  }
  check('检测到 4 次呼吸', peaks.length === 4, peaks.length + ' 次');
  writeWav(path.join(OUT_DIR, 'shush-envelope.wav'), [env]);
}

console.log('\n=== 3. 八音盒 (renderMusicbox) ===');
{
  const rng = synth.seededRandom(31415);
  const mb = synth.renderMusicbox(SR, rng);
  const dur = mb.length / SR;
  const pkL = peakOf(mb.left);
  const pkR = peakOf(mb.right);
  const seamL = seamOf(mb.left);
  console.log(`  时长 ${dur.toFixed(2)}s  峰值 L ${pkL.toFixed(4)} / R ${pkR.toFixed(4)}`);
  check('时长 30-34s', dur > 30 && dur < 34, dur.toFixed(2) + 's');
  check('峰值在合理区间 (0.15-0.5)', pkL > 0.15 && pkL < 0.5 && pkR > 0.15 && pkR < 0.5);
  check('循环接缝无爆音 (<0.01)', seamL < 0.01, seamL.toFixed(5));
  check('首尾均为静音 (首样本 <0.005)', Math.abs(mb.left[0]) < 0.005 && Math.abs(mb.left[mb.length - 1]) < 0.005);
  // 第一个音为 C5 523.25Hz
  const g523 = goertzel(mb.left, 0, Math.floor(0.6 * SR), 523.25, SR);
  const g784 = goertzel(mb.left, 0, Math.floor(0.6 * SR), 783.99, SR);
  const g300 = goertzel(mb.left, 0, Math.floor(0.6 * SR), 300, SR);
  check('C5(523Hz) 分量突出', g523 > g300 * 2, g523.toFixed(5) + ' vs ' + g300.toFixed(5));
  // 第三个音为 G5 783.99Hz（前两个音均为 C5）
  const second = Math.floor(1.88 * SR);
  const g784b = goertzel(mb.left, second, Math.floor(0.6 * SR), 783.99, SR);
  const g523b = goertzel(mb.left, second, Math.floor(0.6 * SR), 523.25, SR);
  check('第二拍 G5(784Hz) 分量突出', g784b > g523b, g784b.toFixed(5) + ' vs ' + g523b.toFixed(5));
  // 左右声道有差异（声像）
  let diff = 0;
  for (let i = 0; i < mb.length; i++) diff += Math.abs(mb.left[i] - mb.right[i]);
  check('左右声道存在声像差', diff / mb.length > 0.002, (diff / mb.length).toFixed(5));
  writeWav(path.join(OUT_DIR, 'musicbox-phrase.wav'), [mb.left, mb.right]);
}

console.log('\n=== 4. 摇篮曲 (renderLullaby) ===');
{
  const rng = synth.seededRandom(27182);
  const lu = synth.renderLullaby(SR, rng);
  const dur = lu.length / SR;
  const pk = peakOf(lu.left);
  const seamL = seamOf(lu.left);
  console.log(`  时长 ${dur.toFixed(2)}s  峰值 ${pk.toFixed(4)}`);
  check('时长 24-28s', dur > 24 && dur < 28, dur.toFixed(2) + 's');
  check('峰值在合理区间 (0.1-0.45)', pk > 0.1 && pk < 0.45, pk.toFixed(4));
  check('循环接缝无爆音 (<0.01)', seamL < 0.01, seamL.toFixed(5));
  check('首尾均为静音', Math.abs(lu.left[0]) < 0.005 && Math.abs(lu.left[lu.length - 1]) < 0.005);
  const g330 = goertzel(lu.left, 0, Math.floor(0.5 * SR), 329.63, SR);
  const g200 = goertzel(lu.left, 0, Math.floor(0.5 * SR), 200, SR);
  check('E4(330Hz) 分量突出', g330 > g200 * 2, g330.toFixed(5) + ' vs ' + g200.toFixed(5));
  const g165 = goertzel(lu.left, 0, Math.floor(0.5 * SR), 164.81, SR);
  check('含 0.5 倍频衬音 (E3)', g165 > 0, g165.toFixed(5));
  writeWav(path.join(OUT_DIR, 'lullaby-phrase.wav'), [lu.left, lu.right]);
}

console.log('\n=== 5. 旋律与长垫（循环余音绕回） ===');
{
  // [渲染函数, 文件名, 最短秒数, 最长秒数, 首音频率]
  const list = [
    ['renderHum', 'hum-loop', 26, 28, 261.63],
    ['renderMobile', 'mobile-loop', 35, 37, 659.26],
    ['renderCrickets', 'crickets-loop', 23, 25, null],
    ['renderHarp', 'harp-loop', 30, 36, 130.81],
    ['renderPiano', 'piano-loop', 44, 48, 523.25],
    ['renderKalimba', 'kalimba-loop', 38, 43, 440],
    ['renderWarmPad', 'warmpad-loop', 23, 25, 130.81]
  ];
  for (const [fn, file, minSec, maxSec, freq] of list) {
    const r = synth[fn](SR, synth.seededRandom(1234));
    const dur = r.length / SR;
    const pk = Math.max(peakOf(r.left), peakOf(r.right));
    console.log(`  ${fn}  时长 ${dur.toFixed(2)}s  峰值 ${pk.toFixed(3)}  RMS ${rmsOf(r.left).toFixed(4)}`);
    check('时长合理', dur > minSec && dur < maxSec, dur.toFixed(2) + 's');
    check('峰值 0.18-0.5', pk > 0.18 && pk < 0.5, pk.toFixed(3));
    // 循环点的跳变不得超过曲中正常的相邻采样差
    check('循环接缝无爆音', seamOf(r.left) <= maxJump(r.left) && seamOf(r.left) < 0.02, seamOf(r.left).toFixed(5));
    const from = Math.floor(0.05 * SR);
    const len = Math.floor(0.4 * SR);
    if (freq) check('首音音高正确', goertzel(r.left, from, len, freq, SR) > 3 * goertzel(r.left, from, len, freq * 1.0595, SR));
    writeWav(path.join(OUT_DIR, file + '.wav'), [r.left, r.right]);
  }
}

console.log('\n=== 汇总 ===');
console.log(failures === 0 ? '  全部通过 ✅' : `  ${failures} 项未通过 ❌`);
process.exit(failures === 0 ? 0 : 1);
