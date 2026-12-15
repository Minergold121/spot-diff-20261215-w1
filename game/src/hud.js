// hud.js — the atlas furniture: a dense top bar (realm, keeper, the big LEFT counter,
// clock, score, combo, hints, Echo Lens charge), a bottom ticker with progress pips
// and buttons, and the magenta marker rings that stamp each lie you catch.

import { VIEW, PANEL, REALMS, TUNING } from './config.js';

const INK = '#43301d';
export function rr(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
}
export function text(c, s, x, y, size, colour = INK, align = 'left', weight = 700) {
  c.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  c.fillStyle = colour; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(s, x, y);
}

export function drawBackdrop(c, realm) {
  const g = c.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#fff6e3'); g.addColorStop(1, '#ffe3ba');
  c.fillStyle = g; c.fillRect(0, 0, VIEW.w, VIEW.h);
  // faint atlas grid + compass roses in the margins
  c.strokeStyle = 'rgba(160,110,50,.14)'; c.lineWidth = 1;
  for (let x = 40; x < VIEW.w; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, VIEW.h); c.stroke(); }
  for (let y = 40; y < VIEW.h; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(VIEW.w, y); c.stroke(); }
  c.strokeStyle = realm.accent; c.lineWidth = 5;
  c.strokeRect(7, 7, VIEW.w - 14, VIEW.h - 14);
}

export function drawPanelFrame(c, x, label, accent) {
  c.save();
  c.shadowColor = 'rgba(90,50,10,.35)'; c.shadowBlur = 16; c.shadowOffsetY = 6;
  rr(c, x - 7, PANEL.y - 7, PANEL.w + 14, PANEL.h + 14, 16, '#fffaf0');
  c.restore();
  c.strokeStyle = accent; c.lineWidth = 3.4;
  c.beginPath(); c.roundRect(x - 7, PANEL.y - 7, PANEL.w + 14, PANEL.h + 14, 16); c.stroke();
}
export function drawPanelLabel(c, x, label) {
  rr(c, x + 12, PANEL.y + 10, 132, 27, 13, 'rgba(67,48,29,.82)');
  text(c, label, x + 78, PANEL.y + 24, 15, '#fff3cf', 'center', 800);
}

export function drawMarkers(c, state, t) {
  for (const lie of state.lies) {
    if (!lie.found) continue;
    for (const px of [PANEL.leftX, PANEL.rightX]) {
      const x = px + lie.x, y = PANEL.y + lie.y;
      const pop = Math.min(1, (t - lie.foundAt) / 260);
      const r = lie.r * (0.55 + 0.45 * pop) + Math.sin(t * 0.004 + lie.x) * 1.6;
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
      c.strokeStyle = '#ffffff'; c.lineWidth = 9; c.stroke();
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
      c.strokeStyle = '#d7263d'; c.lineWidth = 5; c.stroke();
      // little flag on top of the ring
      const fx = x + r * 0.72, fy = y - r * 0.72;
      c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + 21, fy + 6); c.lineTo(fx, fy + 13);
      c.closePath(); c.fillStyle = '#ffd23f'; c.fill();
      c.strokeStyle = '#b8860b'; c.lineWidth = 1.6; c.stroke();
      c.beginPath(); c.arc(x, y, 4.4, 0, Math.PI * 2); c.fillStyle = '#d7263d'; c.fill();
    }
  }
  // hint pulse: a breathing dashed circle around an unfound lie
  if (state.hintUntil > t && state.hintLie && !state.hintLie.found) {
    for (const px of [PANEL.leftX, PANEL.rightX]) {
      const x = px + state.hintLie.x, y = PANEL.y + state.hintLie.y;
      const r = state.hintLie.r + 16 + Math.sin(t * 0.012) * 7;
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
      c.setLineDash([10, 8]); c.strokeStyle = '#146c94'; c.lineWidth = 4.4; c.stroke();
      c.setLineDash([]);
    }
  }
}

function pill(c, x, y, w, h, fill) { rr(c, x, y, w, h, h / 2, fill); }

export function drawTopBar(c, state, t) {
  const realm = REALMS[state.level];
  const left = state.lies.filter((l) => !l.found).length;
  const found = state.lies.length - left;

  text(c, "THE LANTERN KEEPER'S TWIN ATLAS", 36, 30, 21, INK, 'left', 900);
  text(c, realm.name, 36, 58, 19, realm.accent, 'left', 800);
  text(c, realm.keeper, 36, 83, 14.5, '#8a6a45', 'left', 600);

  // the counter the whole game hangs on
  const urgent = state.timeLeft <= 20 && state.mode === 'play';
  const pulse = urgent ? 1 + Math.sin(t * 0.014) * 0.045 : 1;
  c.save(); c.translate(640, 52); c.scale(pulse, pulse);
  pill(c, -118, -34, 236, 68, urgent ? '#d7263d' : '#43301d');
  text(c, `${left} LEFT`, 0, -8, 40, '#ffd23f', 'center', 900);
  text(c, `${found} of ${state.lies.length} lies caught`, 0, 20, 14.5, '#fff3cf', 'center', 700);
  c.restore();

  // clock + score + combo, right side
  const secs = Math.max(0, Math.ceil(state.timeLeft));
  const mm = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  pill(c, 918, 18, 128, 44, urgent ? '#d7263d' : '#fffaf0');
  text(c, `⏱ ${mm}`, 982, 41, 25, urgent ? '#fff' : INK, 'center', 900);
  const frac = Math.max(0, state.timeLeft / realm.seconds);
  rr(c, 918, 68, 128, 10, 5, 'rgba(67,48,29,.18)');
  rr(c, 918, 68, 128 * frac, 10, 5, frac < 0.16 ? '#d7263d' : '#57a047');

  pill(c, 1058, 18, 186, 44, '#fffaf0');
  text(c, `★ ${state.score.toLocaleString('en-US')}`, 1151, 41, 25, INK, 'center', 900);
  if (state.combo > 1) {
    pill(c, 1096, 68, 110, 26, '#e56b8c');
    text(c, `COMBO ×${state.combo}`, 1151, 82, 15.5, '#fff', 'center', 900);
  } else {
    text(c, `best streak ${state.bestStreak}`, 1151, 82, 14, '#8a6a45', 'center', 700);
  }

  // realm pips
  REALMS.forEach((r, i) => {
    const x = 404 + i * 34, done = state.cleared[i];
    c.beginPath(); c.arc(x, 92, 12, 0, Math.PI * 2);
    c.fillStyle = done ? '#57a047' : i === state.level ? r.accent : 'rgba(67,48,29,.16)';
    c.fill();
    text(c, done ? '✓' : `${i + 1}`, x, 93, 13, '#fff', 'center', 900);
  });
}

export const BUTTONS = [
  { id: 'hint', label: '💡 Hint  [H]', x: 36, w: 168 },
  { id: 'lens', label: '◎ Echo Lens  [hold L]', x: 216, w: 238 },
  { id: 'restart', label: '↻ Repaint  [R]', x: 466, w: 186 },
  { id: 'next', label: 'Next realm  [N] ▸', x: 664, w: 212 },
];

export function drawBottomBar(c, state, t) {
  const y = 592;
  // progress segments, one per lie
  const n = state.lies.length, segW = Math.min(46, 560 / n);
  state.lies.forEach((lie, i) => {
    rr(c, 36 + i * (segW + 6), y, segW, 16, 8, lie.found ? '#57a047' : 'rgba(67,48,29,.16)');
    if (lie.found) text(c, '✓', 36 + i * (segW + 6) + segW / 2, y + 9, 13, '#fff', 'center', 900);
  });
  text(c, state.message, 1244, y + 9, 16.5, '#6b4a2a', 'right', 700);

  for (const b of BUTTONS) {
    const active = (b.id === 'lens' && state.lensOn) || (b.id === 'next' && state.mode === 'clear');
    const dim = (b.id === 'hint' && state.hints <= 0) || (b.id === 'next' && state.mode !== 'clear');
    rr(c, b.x, 622, b.w, 46, 23, active ? '#e56b8c' : dim ? 'rgba(255,250,240,.55)' : '#fffaf0');
    c.strokeStyle = active ? '#b23a5e' : 'rgba(120,80,40,.45)'; c.lineWidth = 2;
    c.beginPath(); c.roundRect(b.x, 622, b.w, 46, 23); c.stroke();
    text(c, b.label, b.x + b.w / 2, 646, 17, active ? '#fff' : dim ? '#b09a7a' : INK, 'center', 800);
  }
  // hint charges + lens charge meter
  text(c, `hints ${'●'.repeat(state.hints)}${'○'.repeat(Math.max(0, TUNING.hintCharges - state.hints))}`,
    36, 694, 15, '#8a6a45', 'left', 800);
  text(c, 'lens charge', 216, 694, 15, '#8a6a45', 'left', 800);
  rr(c, 312, 687, 142, 13, 6.5, 'rgba(67,48,29,.16)');
  rr(c, 312, 687, 142 * Math.max(0, state.lensLeft / TUNING.lensSeconds), 13, 6.5, '#2fa8c9');
  text(c, 'click either picture · wrong click −5s · chain finds for combo', 1244, 694, 14.5, '#8a6a45', 'right', 600);
}

export function drawOverlay(c, state, t) {
  if (state.mode === 'play') return;
  c.fillStyle = 'rgba(67,48,29,.42)'; c.fillRect(0, 0, VIEW.w, VIEW.h);
  const realm = REALMS[state.level];
  rr(c, 340, 168, 600, 384, 26, '#fffaf0');
  c.strokeStyle = realm.accent; c.lineWidth = 4;
  c.beginPath(); c.roundRect(340, 168, 600, 384, 26); c.stroke();

  if (state.mode === 'title') {
    text(c, "THE LANTERN KEEPER'S", 640, 222, 34, INK, 'center', 900);
    text(c, 'TWIN ATLAS', 640, 268, 58, realm.accent, 'center', 900);
    text(c, 'Every painted realm has a twin — and the twin is lying.', 640, 312, 19, '#6b4a2a', 'center', 700);
    const lines = [
      '🔍  Click a difference in either picture to stamp it.',
      '◎  Hold L for the Echo Lens: it ghosts one twin over the other.',
      '💡  H spends a hint.  Wrong clicks burn 5 seconds.',
      '🔔  Clear all four realms and silence the Ninth Bell.',
    ];
    lines.forEach((s, i) => text(c, s, 640, 356 + i * 34, 18.5, INK, 'center', 650));
    const bob = Math.sin(t * 0.005) * 3;
    pill(c, 490, 492 + bob, 300, 52, '#e4572e');
    text(c, '▶  OPEN THE ATLAS', 640, 519 + bob, 21, '#fff', 'center', 900);
  } else if (state.mode === 'clear') {
    const last = state.level === REALMS.length - 1;
    text(c, last ? '🔔 THE NINTH BELL IS SILENT' : '✦ REALM CLEARED ✦', 640, 232, 36, realm.accent, 'center', 900);
    text(c, realm.name, 640, 276, 20, INK, 'center', 800);
    text(c, `all ${state.lies.length} lies caught · ${Math.ceil(state.timeLeft)}s to spare`, 640, 316, 19, '#6b4a2a', 'center', 700);
    text(c, `score ★ ${state.score.toLocaleString('en-US')}   ·   best streak ${state.bestStreak}   ·   misses ${state.misses}`, 640, 356, 19, INK, 'center', 800);
    if (state.lastLie) text(c, `last lie: ${state.lastLie}`, 640, 394, 16.5, '#8a6a45', 'center', 650);
    pill(c, 470, 452, 340, 54, '#57a047');
    text(c, last ? '↻  PAINT A NEW ATLAS  [N]' : 'NEXT REALM  [N]  ▸', 640, 480, 21, '#fff', 'center', 900);
  } else if (state.mode === 'over') {
    text(c, '🕯 THE LANTERN GUTTERS OUT', 640, 238, 34, '#d7263d', 'center', 900);
    const left = state.lies.filter((l) => !l.found).length;
    text(c, `${left} ${left === 1 ? 'lie' : 'lies'} still hiding in ${realm.short}.`, 640, 292, 20, INK, 'center', 750);
    text(c, `score ★ ${state.score.toLocaleString('en-US')}   ·   best streak ${state.bestStreak}`, 640, 338, 19, '#6b4a2a', 'center', 700);
    text(c, 'The keeper repaints the page. Same realm, fresh lies.', 640, 382, 17, '#8a6a45', 'center', 650);
    pill(c, 480, 452, 320, 54, '#e4572e');
    text(c, '↻  TRY AGAIN  [R]', 640, 480, 21, '#fff', 'center', 900);
  }
}
