// main.js — The Lantern Keeper's Twin Atlas, a spot-the-difference hunt across four
// painted realms. Two near-identical pictures sit side by side; the right twin hides
// lies (recoloured, vanished, mirrored, stretched, shifted, retuned, impostor props).
// Click a lie in either picture to stamp it with a marker ring. Chain finds for combo
// score, spend hints to circle a hiding lie, and hold the Echo Lens to ghost one twin
// over the other — where they disagree, the painting shimmers. Beat the clock in the
// Dawn Market, the Port of Paper Sails and the Clockwork Garden, then face the boss:
// the Observatory of the Ninth Bell and its twelve sly lies.

import { VIEW, PANEL, REALMS, TUNING } from './config.js';
import { makeRng, seedFromQuery } from './random.js';
import { buildRealm, paintPanel } from './scenes.js';
import { hideLies, lieAt } from './differences.js';
import { drawBackdrop, drawPanelFrame, drawPanelLabel, drawMarkers, drawTopBar, drawBottomBar, drawOverlay } from './hud.js';
import { Particles } from './particles.js';
import { sfx } from './audio.js';
import { attachInput } from './input.js';
import { shotPose, applyPose } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.w; canvas.height = VIEW.h;
const statusEl = document.getElementById('status');

// offscreen twins, repainted each frame so drifting props (kites, gulls, bees) bob
// in both panels in perfect sync — only the lies ever disagree.
const twinCanvas = [document.createElement('canvas'), document.createElement('canvas')];
for (const c of twinCanvas) { c.width = PANEL.w; c.height = PANEL.h; }

const baseSeed = seedFromQuery();
const particles = new Particles();

const state = {
  mode: 'title', level: 0, score: 0, combo: 1, streak: 0, bestStreak: 0, misses: 0,
  hints: TUNING.hintCharges, lensLeft: TUNING.lensSeconds, lensOn: false, lensHeld: false,
  timeLeft: 0, realmSeconds: 1, lies: [], props: [], twin: [], cleared: [false, false, false, false],
  message: '', hintLie: null, hintUntil: 0, lastLie: '', lastFindAt: -1e9,
  mouse: { x: VIEW.w / 2, y: VIEW.h / 2 }, shakeUntil: 0, lastTickSecond: -1, attempt: 0,
};

function openRealm(level, keepScore = true) {
  const realm = REALMS[level];
  state.level = level;
  state.attempt++;
  const rng = makeRng(baseSeed + level * 7919 + state.attempt * 104729);
  state.props = buildRealm(realm, rng);
  const { twin, lies } = hideLies(state.props, realm.lies, rng, realm.subtle);
  state.twin = twin; state.lies = lies;
  state.realmSeconds = realm.seconds;
  state.timeLeft = realm.seconds;
  state.hints = TUNING.hintCharges;
  state.lensLeft = TUNING.lensSeconds;
  state.lensOn = false; state.combo = 1; state.streak = 0;
  state.hintLie = null; state.hintUntil = 0; state.lastTickSecond = -1;
  if (!keepScore) { state.score = 0; state.misses = 0; state.bestStreak = 0; state.cleared = [false, false, false, false]; }
  state.message = `${realm.blurb}  Find ${realm.lies}.`;
  state.mode = 'play';
  statusEl.textContent = `${realm.name}. ${realm.lies} differences to find.`;
}

function remaining() { return state.lies.filter((l) => !l.found).length; }

function catchLie(lie, side, now) {
  lie.found = true; lie.foundAt = now;
  state.streak++;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  state.combo = now - state.lastFindAt <= TUNING.comboWindowMs
    ? Math.min(8, state.combo + 1) : 1;
  state.lastFindAt = now;
  const gained = TUNING.baseFindScore * state.combo;
  state.score += gained;
  state.lastLie = lie.label;
  for (const px of [PANEL.leftX, PANEL.rightX]) {
    particles.burst(px + lie.x, PANEL.y + lie.y);
    particles.ring(px + lie.x, PANEL.y + lie.y, '#d7263d', lie.r + 26);
  }
  sfx.find(state.combo);
  const left = remaining();
  state.message = left === 0
    ? `✦ caught: ${lie.label}  (+${gained}) — the twin is honest again!`
    : `✦ caught: ${lie.label}  (+${gained}) — ${left} still hiding`;
  statusEl.textContent = `${state.message}. ${left} remaining.`;
  if (left === 0) {
    state.cleared[state.level] = true;
    state.score += Math.ceil(state.timeLeft) * 10;
    state.mode = 'clear';
    if (state.level === REALMS.length - 1) sfx.bell(); else sfx.clear();
  }
}

function missClick(x, y, now) {
  state.misses++;
  state.streak = 0; state.combo = 1;
  state.timeLeft = Math.max(0, state.timeLeft - TUNING.wrongTimePenalty);
  state.score = Math.max(0, state.score - TUNING.wrongScorePenalty);
  state.shakeUntil = now + 260;
  particles.cross(x, y);
  sfx.wrong();
  state.message = `✗ that corner is honest — −${TUNING.wrongTimePenalty}s, combo lost`;
  statusEl.textContent = state.message;
}

const actions = {
  hover(p) { state.mouse = p; },
  panelClick(side, x, y, viewPoint) {
    sfx.unlock();
    if (state.mode === 'title') { openRealm(0, false); return; }
    if (state.mode !== 'play') return;
    const lie = lieAt(state.lies, x, y);
    if (lie) catchLie(lie, side, performance.now());
    else missClick(viewPoint.x, viewPoint.y, performance.now());
  },
  elsewhere() {
    sfx.unlock();
    if (state.mode === 'title') openRealm(0, false);
    else if (state.mode === 'clear') actions.button('next');
    else if (state.mode === 'over') openRealm(state.level);
  },
  button(id) {
    sfx.unlock();
    const now = performance.now();
    if (id === 'hint') {
      if (state.mode !== 'play' || state.hints <= 0) return;
      const hiding = state.lies.filter((l) => !l.found);
      if (!hiding.length) return;
      state.hints--;
      state.hintLie = hiding[Math.floor(Math.random() * hiding.length)];
      state.hintUntil = now + 4200;
      state.score = Math.max(0, state.score - 60);
      sfx.hint();
      state.message = '💡 the keeper circles a suspicious corner… (−60)';
    } else if (id === 'lens') {
      // clicking the button toggles the lens for players who dislike holding keys
      state.lensHeld = !state.lensHeld;
      if (state.lensHeld) sfx.lens();
    } else if (id === 'restart') {
      if (state.mode === 'title') openRealm(0, false);
      else openRealm(state.level);
    } else if (id === 'next') {
      if (state.mode === 'clear') {
        if (state.level === REALMS.length - 1) openRealm(0, false);
        else openRealm(state.level + 1);
      } else if (state.mode === 'title') openRealm(0, false);
    }
  },
  lens(on) {
    state.lensHeld = on;
    if (on && state.mode === 'play') sfx.lens();
  },
  confirm() {
    sfx.unlock();
    if (state.mode === 'title') openRealm(0, false);
    else if (state.mode === 'clear') actions.button('next');
    else if (state.mode === 'over') openRealm(state.level);
  },
  jump(level) { if (state.mode !== 'title') openRealm(level); },
};
attachInput(canvas, VIEW, actions);

// ---------------------------------------------------------------- rendering

function drawLens(c, t) {
  if (!state.lensOn) return;
  const { x, y } = state.mouse;
  const inLeft = x >= PANEL.leftX && x <= PANEL.leftX + PANEL.w && y >= PANEL.y && y <= PANEL.y + PANEL.h;
  const inRight = x >= PANEL.rightX && x <= PANEL.rightX + PANEL.w && y >= PANEL.y && y <= PANEL.y + PANEL.h;
  if (!inLeft && !inRight) return;
  const other = inLeft ? twinCanvas[1] : twinCanvas[0];
  const panelX = inLeft ? PANEL.leftX : PANEL.rightX;
  const r = TUNING.lensRadius;
  c.save();
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.clip();
  // ghost the other twin at the same panel coordinates: agreements vanish into
  // the painting, lies stand out as double-images that shimmer.
  c.globalAlpha = 0.8 + Math.sin(t * 0.01) * 0.12;
  c.drawImage(other, panelX, PANEL.y);
  c.globalAlpha = 1;
  c.fillStyle = 'rgba(229,107,140,.20)'; c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  c.strokeStyle = '#ffffff'; c.lineWidth = 7; c.stroke();
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  c.strokeStyle = '#146c94'; c.lineWidth = 3.6; c.stroke();
  // handle + label
  c.beginPath(); c.moveTo(x + r * 0.7, y + r * 0.7); c.lineTo(x + r * 0.7 + 34, y + r * 0.7 + 34);
  c.strokeStyle = '#8a5a2b'; c.lineWidth = 11; c.lineCap = 'round'; c.stroke();
  c.font = '800 13px "Trebuchet MS", system-ui, sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const label = 'ECHO LENS';
  const w = c.measureText(label).width + 18;
  c.beginPath(); c.roundRect(x - w / 2, y - r - 30, w, 22, 11);
  c.fillStyle = '#146c94'; c.fill();
  c.fillStyle = '#eaf7ff'; c.fillText(label, x, y - r - 18);
  // crosshair
  c.strokeStyle = 'rgba(20,108,148,.8)'; c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x - 13, y); c.lineTo(x + 13, y); c.moveTo(x, y - 13); c.lineTo(x, y + 13);
  c.stroke();
}

let lastT = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  const realm = REALMS[state.level];

  if (state.mode === 'play') {
    state.timeLeft -= dt;
    const secs = Math.ceil(state.timeLeft);
    if (secs <= 10 && secs > 0 && secs !== state.lastTickSecond) {
      state.lastTickSecond = secs; sfx.tick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0; state.mode = 'over'; sfx.over();
      state.message = '🕯 time — the lantern gutters out';
    }
    // combo cools off if the hunt stalls
    if (state.combo > 1 && now - state.lastFindAt > TUNING.comboWindowMs) state.combo = 1;
  }

  state.lensOn = state.mode === 'play' && state.lensHeld && state.lensLeft > 0;
  if (state.lensOn) state.lensLeft = Math.max(0, state.lensLeft - dt);

  particles.update(dt);

  // repaint both twins (identical drift phase; only lies differ)
  paintPanel(twinCanvas[0].getContext('2d'), realm, state.props, now);
  paintPanel(twinCanvas[1].getContext('2d'), realm, state.twin, now);

  ctx.save();
  if (now < state.shakeUntil) {
    const k = (state.shakeUntil - now) / 260;
    ctx.translate(Math.sin(now * 0.09) * 6 * k, Math.cos(now * 0.11) * 4 * k);
  }
  drawBackdrop(ctx, realm);
  drawTopBar(ctx, state, now);
  drawPanelFrame(ctx, PANEL.leftX, '◐ THE PAINTING', realm.accent);
  drawPanelFrame(ctx, PANEL.rightX, '◑ ITS TWIN', realm.accent);
  ctx.drawImage(twinCanvas[0], PANEL.leftX, PANEL.y);
  ctx.drawImage(twinCanvas[1], PANEL.rightX, PANEL.y);
  drawPanelLabel(ctx, PANEL.leftX, '◐ THE PAINTING');
  drawPanelLabel(ctx, PANEL.rightX, '◑ ITS TWIN');
  drawMarkers(ctx, state, now);
  drawLens(ctx, now);
  particles.draw(ctx);
  drawBottomBar(ctx, state, now);
  drawOverlay(ctx, state, now);
  ctx.restore();

  requestAnimationFrame(frame);
}

// boot: a screenshot pose opens straight into the hunt; otherwise the title page
// already shows the first realm painted behind it.
openRealm(0, false);
const pose = shotPose();
if (pose) {
  openRealm(pose.level, false);
  state.cleared = REALMS.map((_, i) => i < pose.level);
  applyPose(state, pose, performance.now());
  if (pose.lens) state.lensHeld = true;
} else {
  state.mode = 'title';
}
requestAnimationFrame(frame);
