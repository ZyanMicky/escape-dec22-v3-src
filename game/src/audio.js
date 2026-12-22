// audio.js — tiny WebAudio foley, no assets: clicks, dial ticks, chain clunks, a chime.
let ctx = null, unlocked = false;
function ac() {
  if (!unlocked) return null;
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
function noise(dur, gain = 0.08, freq = 900) {
  const a = ac(); if (!a) return;
  const n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination); src.start();
}
export const sfx = {
  unlock() { unlocked = true; ac(); },
  click() { tone(660, 0.06, 'triangle', 0.07); },
  tick() { tone(1180, 0.035, 'square', 0.045); },
  pickup() { tone(520, 0.1, 'triangle', 0.1, 260); },
  clunk() { tone(120, 0.22, 'sine', 0.22, -60); noise(0.12, 0.1, 420); },
  chain() { noise(0.28, 0.12, 2600); tone(190, 0.18, 'triangle', 0.1, -70); },
  hiss() { noise(0.7, 0.09, 5200); },
  match() { noise(0.16, 0.12, 3400); tone(300, 0.12, 'sine', 0.05, 180); },
  beep(ok) { tone(ok ? 880 : 220, ok ? 0.14 : 0.2, 'square', 0.06); },
  crank() { for (let i = 0; i < 5; i++) setTimeout(() => tone(240 + i * 90, 0.07, 'triangle', 0.08), i * 110); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.34, 'triangle', 0.11), i * 140)); },
  lose() { tone(320, 0.5, 'sawtooth', 0.06, -180); },
};
