// audio.js — WebAudio chimes, no files: a bell for every find (rising with the
// combo), a dull thud for a wrong click, a sonar ping for the Echo Lens, fanfares.

let ctx = null;
function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, t0, dur, type = 'sine', gain = 0.16) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, a.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.02);
}

export const sfx = {
  unlock() { ac(); },
  find(combo = 1) {
    const base = 660 * Math.pow(2, Math.min(combo - 1, 7) / 12);
    tone(base, 0, 0.34, 'sine', 0.2); tone(base * 2, 0, 0.2, 'triangle', 0.08);
    tone(base * 1.5, 0.07, 0.3, 'sine', 0.14);
  },
  wrong() { tone(140, 0, 0.22, 'square', 0.07); tone(98, 0.02, 0.26, 'triangle', 0.12); },
  hint() { tone(1180, 0, 0.16, 'sine', 0.1); tone(1560, 0.1, 0.22, 'sine', 0.1); },
  lens() { tone(880, 0, 0.5, 'sine', 0.06); tone(1320, 0.05, 0.45, 'sine', 0.04); },
  tick() { tone(1040, 0, 0.06, 'square', 0.045); },
  clear() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.5, 'triangle', 0.16)); },
  bell() { tone(392, 0, 1.4, 'sine', 0.2); tone(587, 0, 1.1, 'sine', 0.08); tone(784, 0.02, 0.8, 'sine', 0.05); },
  over() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.5, 'triangle', 0.14)); },
};
