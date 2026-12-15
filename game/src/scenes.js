// scenes.js — the painted realms. Each realm is a list of props (kind, place, size,
// colours, pattern) laid over a bright backdrop. Both twin panels paint the same prop
// list; the right panel paints a mutated copy, so a "lie" is exactly one prop changed.

import { PANEL } from './config.js';

const TAU = Math.PI * 2;
function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); }
function ell(c, x, y, rx, ry, fill, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = fill; c.fill(); }
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath();
  c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function rrect(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
}

// ---------------------------------------------------------------- prop painters
// Each painter draws one prop centred on (0,0) at unit scale; paintProp applies the
// prop's position, size and mirror. `p.color` / `p.color2` / `p.pat` are the fields
// a lie can rewrite, so every painter must actually show all three where it has them.

const PAINTERS = {
  sun(c, p) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + p.pat * 0.2;
      tri(c, Math.cos(a) * 20, Math.sin(a) * 20, Math.cos(a + 0.22) * 34, Math.sin(a + 0.22) * 34,
        Math.cos(a - 0.22) * 34, Math.sin(a - 0.22) * 34, p.color2);
    }
    circ(c, 0, 0, 21, p.color); circ(c, -7, -3, 3, '#7a4a12'); circ(c, 7, -3, 3, '#7a4a12');
    c.beginPath(); c.arc(0, 3, 9, 0.15 * Math.PI, 0.85 * Math.PI);
    c.strokeStyle = '#7a4a12'; c.lineWidth = 2.5; c.stroke();
  },
  moon(c, p) {
    circ(c, 0, 0, 22, p.color); circ(c, 11, -7, 18, p.color2);
    circ(c, -9, 6, 3.4, 'rgba(120,90,40,.35)'); circ(c, -14, -8, 2.6, 'rgba(120,90,40,.35)');
    if (p.pat % 2) { circ(c, -6, -2, 2.4, '#7a5a12'); }
  },
  cloud(c, p) {
    ell(c, 0, 4, 30, 13, p.color); ell(c, -16, 0, 18, 12, p.color);
    ell(c, 14, -3, 20, 14, p.color); ell(c, 2, 10, 26, 9, p.color2);
    if (p.pat % 3 === 0) { circ(c, -8, 2, 2.2, '#5b7a99'); circ(c, 8, 2, 2.2, '#5b7a99'); }
  },
  lantern(c, p) {
    line(c, 0, -30, 0, -16, '#6b4a2a', 2);
    ell(c, 0, 0, 15, 19, p.color);
    for (const dx of [-9, 0, 9]) {
      c.beginPath(); c.ellipse(dx * 0.55, 0, 6, 18, 0, 0, TAU);
      c.strokeStyle = p.color2; c.lineWidth = 1.8; c.stroke();
    }
    rect(c, -8, -21, 16, 5, '#8a5a2b'); rect(c, -8, 16, 16, 5, '#8a5a2b');
    if (p.pat % 2) { line(c, 0, 21, 0, 30, p.color2, 3); circ(c, 0, 32, 3.4, p.color2); }
    circ(c, 0, 0, 5, 'rgba(255,255,220,.85)');
  },
  balloon(c, p) {
    ell(c, 0, -8, 17, 21, p.color);
    if (p.pat % 3 === 0) { ell(c, 0, -8, 7, 21, p.color2); }
    if (p.pat % 3 === 1) { circ(c, -6, -14, 4, p.color2); circ(c, 7, -2, 4, p.color2); circ(c, -3, 4, 3.4, p.color2); }
    if (p.pat % 3 === 2) { rect(c, -17, -12, 34, 6, p.color2); }
    tri(c, -4, 12, 4, 12, 0, 18, p.color2);
    c.beginPath(); c.moveTo(0, 18); c.quadraticCurveTo(7, 28, 0, 40);
    c.strokeStyle = '#6b4a2a'; c.lineWidth = 1.6; c.stroke();
    ell(c, -6, -16, 4.5, 8, 'rgba(255,255,255,.55)', -0.4);
  },
  kite(c, p) {
    tri(c, 0, -26, 18, 0, 0, 30, p.color); tri(c, 0, -26, -18, 0, 0, 30, p.color2);
    line(c, 0, -26, 0, 30, 'rgba(90,60,20,.5)', 1.6); line(c, -18, 0, 18, 0, 'rgba(90,60,20,.5)', 1.6);
    circ(c, 0, 0, 3.4, '#fff7e0');
    for (let i = 0; i < 3; i++) {
      const y = 36 + i * 11, dx = (i % 2 ? 6 : -6);
      tri(c, dx - 6, y, dx + 6, y, dx, y + 8, i % 2 ? p.color : p.color2);
    }
  },
  gull(c, p) {
    ell(c, 0, 2, 17, 8, p.color); circ(c, 15, -4, 7, p.color);
    tri(c, 21, -5, 31, -2, 21, 0, p.color2);
    circ(c, 17, -6, 1.9, '#223'); 
    c.beginPath(); c.moveTo(-4, -2); c.quadraticCurveTo(-16, -20 - p.pat * 2, -30, -14);
    c.quadraticCurveTo(-16, -8, -2, 3); c.fillStyle = p.color2; c.fill();
    tri(c, -16, 2, -27, -3, -25, 7, p.color2);
    ell(c, 2, 5, 11, 4.4, 'rgba(160,190,215,.6)');
  },
  flag(c, p) {
    line(c, -14, -24, -14, 26, '#7a5a34', 3);
    c.beginPath(); c.moveTo(-14, -24);
    c.quadraticCurveTo(4, -28 + p.pat * 2, 20, -20);
    c.quadraticCurveTo(4, -12, -14, -9); c.closePath(); c.fillStyle = p.color; c.fill();
    if (p.pat % 2) circ(c, 0, -17, 4.4, p.color2); else rect(c, -14, -19, 30, 4, p.color2);
    circ(c, -14, -26, 3.6, p.color2);
  },
  stall(c, p) {
    rect(c, -34, 2, 68, 34, '#a9713f'); rect(c, -34, 2, 68, 7, '#c98d52');
    for (let i = 0; i < 5; i++) rect(c, -30 + i * 13, 14, 9, 18, i % 2 ? p.color2 : '#e8b877');
    line(c, -36, 4, -36, -30, '#7a4a22', 4); line(c, 36, 4, 36, -30, '#7a4a22', 4);
    for (let i = 0; i < 6; i++) {
      const x = -42 + i * 14;
      tri(c, x, -30, x + 14, -30, x + 7, -16, i % 2 ? p.color : '#fff6e3');
      rect(c, x, -34, 14, 5, i % 2 ? p.color : '#fff6e3');
    }
    if (p.pat % 2) { circ(c, 0, -24, 5, p.color2); }
    for (let i = 0; i < 4; i++) circ(c, -24 + i * 16, -2, 6, [p.color, p.color2, '#ffd23f', '#7ec850'][i % 4]);
  },
  crate(c, p) {
    rect(c, -19, -15, 38, 32, p.color);
    rect(c, -19, -15, 38, 6, p.color2); rect(c, -19, 11, 38, 6, p.color2);
    line(c, -19, -15, 19, 17, p.color2, 3); line(c, 19, -15, -19, 17, p.color2, 3);
    if (p.pat % 2) { circ(c, 0, 1, 5.5, '#fff3cf'); }
  },
  barrel(c, p) {
    ell(c, 0, -19, 15, 5.5, p.color2);
    c.beginPath(); c.moveTo(-15, -19); c.quadraticCurveTo(-20, 0, -14, 20);
    c.lineTo(14, 20); c.quadraticCurveTo(20, 0, 15, -19); c.closePath();
    c.fillStyle = p.color; c.fill();
    for (const y of [-9, 3, 14]) { c.beginPath(); c.ellipse(0, y, 17.5, 4.6, 0, 0.08 * Math.PI, 0.92 * Math.PI); c.strokeStyle = p.color2; c.lineWidth = 3; c.stroke(); }
    if (p.pat % 2) circ(c, 0, -19, 4, '#fff3cf');
  },
  fruitpile(c, p) {
    const cols = [p.color, p.color2, p.color, '#ffd23f', p.color2, p.color];
    const pos = [[-16, 10], [0, 12], [16, 10], [-8, -2], [8, -2], [0, -13]];
    pos.forEach(([x, y], i) => { circ(c, x, y, 10.5, cols[i]); ell(c, x - 3, y - 4, 3, 2, 'rgba(255,255,255,.6)', -0.5); });
    ell(c, 2, -24, 7, 3.4, '#4e9b3a', -0.5);
    if (p.pat % 2) tri(c, -24, 20, 24, 20, 16, 30, '#a9713f'), tri(c, -24, 20, -16, 30, 16, 30, '#8a5a2b');
  },
  sign(c, p) {
    line(c, 0, -6, 0, 30, '#7a4a22', 5);
    rrect(c, -26, -28, 52, 24, 5, p.color);
    rrect(c, -22, -24, 44, 16, 4, '#fff6e3');
    if (p.pat % 3 === 0) { circ(c, 0, -16, 6, p.color2); }
    if (p.pat % 3 === 1) { tri(c, -8, -9, 8, -9, 0, -23, p.color2); }
    if (p.pat % 3 === 2) { rect(c, -13, -19, 26, 3.4, p.color2); rect(c, -9, -13, 18, 3.4, p.color2); }
  },
  cat(c, p) {
    ell(c, 0, 12, 17, 12, p.color); circ(c, 13, -2, 11, p.color);
    tri(c, 5, -10, 8, -21, 13, -11, p.color); tri(c, 15, -11, 21, -20, 22, -8, p.color);
    tri(c, 7.4, -12, 8.6, -17.6, 11.4, -12, p.color2); tri(c, 17, -12, 20, -16.6, 20.6, -10, p.color2);
    circ(c, 10, -3, 1.9, '#223'); circ(c, 18, -3, 1.9, '#223');
    tri(c, 13, 1, 16, 1, 14.5, 3.6, '#e56b8c');
    c.beginPath(); c.moveTo(-15, 16); c.quadraticCurveTo(-30, 10, -27, -6 - p.pat * 3);
    c.strokeStyle = p.color; c.lineWidth = 6; c.lineCap = 'round'; c.stroke();
    if (p.pat % 2) { rect(c, -8, 6, 4, 13, p.color2); rect(c, 2, 6, 4, 13, p.color2); }
    ell(c, 6, 22, 8, 4, p.color2);
  },
  boat(c, p) {
    tri(c, -34, 8, 34, 8, 22, 26, p.color); tri(c, -34, 8, -22, 26, 22, 26, p.color2);
    rect(c, -36, 2, 72, 8, '#8a5a2b');
    line(c, 0, 2, 0, -44, '#6b4a2a', 3.4);
    tri(c, 3, -42, 3, -4, 27, -4, p.color2);
    tri(c, -3, -38, -3, -4, -22, -4, '#fff6e3');
    if (p.pat % 2) circ(c, 12, -18, 5.4, p.color); else rect(c, 5, -24, 16, 5, p.color);
    tri(c, 0, -44, 15, -40, 0, -35, p.color);
    circ(c, -14, 15, 3.6, '#fff3cf'); circ(c, 2, 16, 3.6, '#fff3cf'); circ(c, 16, 14, 3.6, '#fff3cf');
  },
  lighthouse(c, p) {
    tri(c, -16, 34, 16, 34, 10, -34, '#fff6e3'); tri(c, -16, 34, -10, -34, 10, -34, '#f3e2c2');
    rect(c, -13.4, 8, 26.8, 11, p.color); rect(c, -11.6, -16, 23.2, 10, p.color);
    rrect(c, -11, -46, 22, 13, 3, p.color2); circ(c, 0, -39.5, 5.4, '#fff3a0');
    tri(c, -14, -46, 14, -46, 0, -58, p.color);
    rrect(c, -4.5, 18, 9, 16, 4, p.color2);
    if (p.pat % 2) { circ(c, 0, -2, 3.6, p.color2); }
  },
  buoy(c, p) {
    tri(c, -13, 16, 13, 16, 7, -16, p.color); tri(c, -13, 16, -7, -16, 7, -16, p.color2);
    rect(c, -10.4, -2, 20.8, 7, '#fff6e3');
    circ(c, 0, -21, 5, p.color2); line(c, 0, -16, 0, -12, '#6b4a2a', 3);
    if (p.pat % 2) circ(c, 0, 9, 3.4, '#fff3cf');
  },
  fish(c, p) {
    ell(c, 0, 0, 21, 10, p.color);
    tri(c, -18, 0, -32, -11 - p.pat * 2, -32, 11, p.color2);
    tri(c, -2, -8, 8, -19, 12, -7, p.color2);
    circ(c, 12, -2, 2.6, '#223'); circ(c, 12.8, -2.8, 0.9, '#fff');
    if (p.pat % 2) { rect(c, -4, -9, 5, 18, p.color2); rect(c, 5, -8, 4, 16, p.color2); }
    else { circ(c, -6, 1, 3.4, p.color2); circ(c, 3, -3, 2.8, p.color2); }
  },
  house(c, p) {
    rect(c, -26, -4, 52, 38, '#fff1d6'); rect(c, -26, -4, 52, 38, 'rgba(0,0,0,0)');
    tri(c, -32, -4, 32, -4, 0, -32, p.color);
    if (p.pat % 2) rect(c, 14, -30, 9, 16, '#b08968');
    rrect(c, -7, 8, 14, 26, 6, p.color2); circ(c, 3.6, 21, 1.8, '#ffd23f');
    rrect(c, -21, 4, 12, 12, 2, '#aee7ff'); rrect(c, 10, 4, 12, 12, 2, '#aee7ff');
    line(c, -15, 4, -15, 16, '#fff', 2); line(c, 16, 4, 16, 16, '#fff', 2);
    circ(c, 0, -14, 5, '#fff6e3'); circ(c, 0, -14, 3, p.color2);
  },
  tree(c, p) {
    rect(c, -5, 6, 10, 30, '#8a5a2b');
    circ(c, 0, -18, 27, p.color); circ(c, -21, -4, 19, p.color); circ(c, 21, -4, 19, p.color);
    circ(c, -10, -26, 15, p.color2); circ(c, 13, -22, 13, p.color2);
    const fruit = [[-16, -12], [8, -30], [20, -6], [-4, -6], [14, -16]];
    fruit.forEach(([x, y], i) => { if ((i + p.pat) % 2 === 0) circ(c, x, y, 4, '#ff5964'); });
  },
  sunflower(c, p) {
    line(c, 0, 34, 0, -8, '#3e7d2e', 4.4);
    ell(c, -11, 16, 11, 5, '#57a047', -0.6); ell(c, 11, 24, 11, 5, '#57a047', 0.6);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + p.pat * 0.31;
      ell(c, Math.cos(a) * 17, -18 + Math.sin(a) * 17, 10, 5, p.color, a);
    }
    circ(c, 0, -18, 12.5, p.color2);
    circ(c, -4, -20, 1.8, '#3a2a12'); circ(c, 4, -20, 1.8, '#3a2a12');
    c.beginPath(); c.arc(0, -15, 5.4, 0.15 * Math.PI, 0.85 * Math.PI);
    c.strokeStyle = '#3a2a12'; c.lineWidth = 2; c.stroke();
  },
  flower(c, p) {
    line(c, 0, 26, 0, 2, '#3e7d2e', 3.4);
    ell(c, -8, 16, 8, 4, '#57a047', -0.6);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + p.pat * 0.5;
      ell(c, Math.cos(a) * 10, -8 + Math.sin(a) * 10, 8.4, 5.4, p.color, a);
    }
    circ(c, 0, -8, 6, p.color2);
  },
  mushroom(c, p) {
    rrect(c, -8, -2, 16, 24, 7, '#fff1d6');
    c.beginPath(); c.arc(0, -2, 25, Math.PI, 0); c.closePath(); c.fillStyle = p.color; c.fill();
    circ(c, -12, -14, 4.6, '#fff6e3'); circ(c, 7, -19, 5.4, '#fff6e3'); circ(c, 15, -8, 3.6, '#fff6e3');
    if (p.pat % 2) circ(c, -2, -9, 3.2, p.color2);
    ell(c, 0, 23, 17, 4, 'rgba(60,110,40,.35)');
  },
  fountain(c, p) {
    ell(c, 0, 22, 36, 10, p.color2); ell(c, 0, 19, 32, 8, '#aee7ff');
    rect(c, -5, -16, 10, 36, p.color2); ell(c, 0, -14, 17, 5.6, p.color2); ell(c, 0, -16, 14, 4.4, '#aee7ff');
    circ(c, 0, -26, 6, p.color);
    for (const dx of [-22, -11, 11, 22]) {
      c.beginPath(); c.moveTo(0, -24);
      c.quadraticCurveTo(dx * 0.7, -34 - (p.pat % 2) * 4, dx, 16);
      c.strokeStyle = 'rgba(90,190,235,.85)'; c.lineWidth = 2.6; c.stroke();
    }
    circ(c, -14, 18, 2.4, '#fff'); circ(c, 12, 20, 2, '#fff');
  },
  bee(c, p) {
    ell(c, 0, 2, 15, 11, p.color);
    rect(c, -8, -8, 5.4, 20, p.color2); rect(c, 3, -9, 5.4, 22, p.color2);
    ell(c, -3, -13, 11, 6, 'rgba(220,245,255,.85)', -0.5);
    ell(c, 8, -12, 9, 5, 'rgba(220,245,255,.7)', 0.4);
    circ(c, 12, -1, 2.2, '#223');
    if (p.pat % 2) tri(c, -14, 2, -22, 0, -14, 6, p.color2);
  },
  butterfly(c, p) {
    ell(c, -14, -9, 14, 10, p.color, -0.55); ell(c, 14, -9, 14, 10, p.color, 0.55);
    ell(c, -11, 9, 11, 8, p.color2, 0.5); ell(c, 11, 9, 11, 8, p.color2, -0.5);
    circ(c, -15, -10, 3.6, '#fff6e3'); circ(c, 15, -10, 3.6, '#fff6e3');
    if (p.pat % 2) { circ(c, -11, 9, 2.8, '#fff6e3'); circ(c, 11, 9, 2.8, '#fff6e3'); }
    ell(c, 0, 0, 4, 15, '#4a3560'); circ(c, 0, -16, 4.6, '#4a3560');
    line(c, 0, -19, -9, -27, '#4a3560', 1.8); line(c, 0, -19, 9, -27, '#4a3560', 1.8);
    circ(c, -9, -27, 2.2, p.color); circ(c, 9, -27, 2.2, p.color);
  },
  wateringcan(c, p) {
    rrect(c, -17, -6, 34, 28, 5, p.color);
    tri(c, -17, 2, -34, -14, -28, -18, p.color2); ell(c, -31, -16, 6, 4, p.color2, -0.7);
    c.beginPath(); c.arc(20, 6, 11, -1.2, 1.2); c.strokeStyle = p.color2; c.lineWidth = 4.4; c.stroke();
    c.beginPath(); c.arc(0, -6, 13, Math.PI, 0); c.strokeStyle = p.color2; c.lineWidth = 4; c.stroke();
    if (p.pat % 2) circ(c, 0, 8, 5.4, '#fff6e3'); else rect(c, -12, 4, 24, 5, '#fff6e3');
    for (const [x, y] of [[-38, -4], [-34, 4], [-40, 6]]) circ(c, x, y, 2.2, '#7fd0f2');
  },
  dome(c, p) {
    rect(c, -30, 6, 60, 30, '#f3e9ff');
    c.beginPath(); c.arc(0, 8, 31, Math.PI, 0); c.closePath(); c.fillStyle = p.color; c.fill();
    rect(c, -3, -30, 6, 12, p.color2); circ(c, 0, -33, 5, p.color2);
    rrect(c, 8, -20, 26, 9, 4, p.color2); // telescope slit
    for (const x of [-19, 0, 19]) { rrect(c, x - 5, 14, 10, 15, 5, '#ffe9a8'); }
    if (p.pat % 2) circ(c, -14, -8, 3.6, '#fff6e3');
  },
  telescope(c, p) {
    c.save(); c.rotate(-0.62);
    rrect(c, -34, -8, 62, 16, 7, p.color);
    rect(c, 16, -9.6, 12, 19.2, p.color2); rect(c, -38, -5, 8, 10, p.color2);
    if (p.pat % 2) rect(c, -12, -8, 7, 16, '#fff6e3');
    c.restore();
    line(c, 0, 6, -17, 34, '#5a4632', 4.4); line(c, 0, 6, 17, 34, '#5a4632', 4.4);
    line(c, 0, 6, 0, 34, '#5a4632', 4); circ(c, 0, 4, 5.4, p.color2);
  },
  owl(c, p) {
    ell(c, 0, 4, 17, 21, p.color);
    ell(c, 0, 11, 11, 13, '#fff1d6');
    tri(c, -14, -13, -9, -24, -3, -15, p.color); tri(c, 14, -13, 9, -24, 3, -15, p.color);
    circ(c, -7, -6, 6.4, '#fff'); circ(c, 7, -6, 6.4, '#fff');
    circ(c, -7, -6, 3, '#223'); circ(c, 7, -6, 3, '#223');
    tri(c, -3.4, 0, 3.4, 0, 0, 5, '#f29b38');
    ell(c, -17, 6, 6, 13, p.color2, 0.35); ell(c, 17, 6, 6, 13, p.color2, -0.35);
    if (p.pat % 2) { circ(c, -5, 12, 2.2, p.color2); circ(c, 5, 16, 2.2, p.color2); }
    line(c, -6, 24, -6, 29, '#f29b38', 3); line(c, 6, 24, 6, 29, '#f29b38', 3);
  },
  star(c, p) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 9 : 21, a = -Math.PI / 2 + (i / 10) * TAU + p.pat * 0.2;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath(); c.fillStyle = p.color; c.fill();
    circ(c, 0, 0, 4.6, p.color2);
  },
  gear(c, p) {
    for (let i = 0; i < 8; i++) {
      c.save(); c.rotate((i / 8) * TAU + p.pat * 0.2);
      rrect(c, -5, -26, 10, 13, 3, p.color); c.restore();
    }
    circ(c, 0, 0, 18, p.color); circ(c, 0, 0, 8.4, p.color2); circ(c, 0, 0, 3.6, '#fff6e3');
  },
  bell(c, p) {
    c.beginPath(); c.moveTo(-17, 14); c.quadraticCurveTo(-16, -14, 0, -19);
    c.quadraticCurveTo(16, -14, 17, 14); c.closePath(); c.fillStyle = p.color; c.fill();
    rrect(c, -20, 12, 40, 7, 3.4, p.color2);
    circ(c, 0, 25, 5.4, p.color2); circ(c, 0, -23, 5, p.color2);
    ell(c, -7, -4, 4, 10, 'rgba(255,255,255,.55)', 0.25);
    if (p.pat % 2) rect(c, -15, 2, 30, 4.4, p.color2);
  },
  banner(c, p) {
    line(c, -30, -24, 30, -24, '#6b4a2a', 3);
    for (let i = 0; i < 5; i++) {
      const x = -28 + i * 13.4;
      tri(c, x, -24, x + 12, -24, x + 6, -4 - (p.pat % 2) * 4, i % 2 ? p.color2 : p.color);
    }
    circ(c, -30, -24, 3.4, p.color2); circ(c, 30, -24, 3.4, p.color2);
  },
};

export function paintProp(c, p, t = 0) {
  const fn = PAINTERS[p.kind];
  if (!fn) return;
  c.save();
  const bob = p.drift ? Math.sin(t * 0.0016 + p.seed) * 5 : 0;
  c.translate(p.x, p.y + bob);
  c.scale((p.flip ? -1 : 1) * p.s, p.s);
  fn(c, p);
  c.restore();
}

export const PROP_RADIUS = {
  stall: 46, boat: 44, house: 40, lighthouse: 42, dome: 42, tree: 40, fountain: 42,
  telescope: 40, sunflower: 34, cat: 30, owl: 30, kite: 34, balloon: 30, lantern: 30,
};
export const radiusOf = (p) => (PROP_RADIUS[p.kind] ?? 26) * p.s;

// ---------------------------------------------------------------- backdrops

function skyGradient(c, realm) {
  const g = c.createLinearGradient(0, 0, 0, PANEL.h);
  g.addColorStop(0, realm.sky[0]); g.addColorStop(0.55, realm.sky[1]); g.addColorStop(1, realm.sky[2]);
  rect(c, 0, 0, PANEL.w, PANEL.h, g);
}

const BACKDROPS = {
  market(c, realm, rng) {
    skyGradient(c, realm);
    // distant rooftops
    for (let i = 0; i < 7; i++) {
      const x = i * 86 - 10, h = 62 + ((i * 37) % 40);
      rect(c, x, 196 - h, 78, h, i % 2 ? '#f2b880' : '#eaa06a');
      tri(c, x - 4, 196 - h, x + 82, 196 - h, x + 39, 196 - h - 30, i % 2 ? '#c95f38' : '#b44a2e');
      for (let wnd = 0; wnd < 3; wnd++) rrect(c, x + 10 + wnd * 24, 206 - h, 12, 15, 3, '#fff3cf');
    }
    rect(c, 0, 330, PANEL.w, PANEL.h - 330, realm.ground);
    for (let i = 0; i < 26; i++) ell(c, (i * 67) % PANEL.w, 352 + ((i * 43) % 86), 26, 6, 'rgba(190,120,50,.28)');
    // bunting strings across the top
    for (const [y0, sag] of [[26, 34], [64, 26]]) {
      c.beginPath(); c.moveTo(-6, y0); c.quadraticCurveTo(PANEL.w / 2, y0 + sag * 2, PANEL.w + 6, y0);
      c.strokeStyle = 'rgba(120,70,30,.55)'; c.lineWidth = 2; c.stroke();
    }
  },
  harbor(c, realm) {
    skyGradient(c, realm);
    for (let i = 0; i < 6; i++) { // far shore houses
      const x = i * 98 + 6, h = 40 + ((i * 29) % 26);
      rect(c, x, 188 - h, 62, h, ['#ffe3b3', '#ffd1dc', '#d3f2ff'][i % 3]);
      tri(c, x - 4, 188 - h, x + 66, 188 - h, x + 31, 188 - h - 24, '#c95f38');
    }
    rect(c, 0, 188, PANEL.w, 14, '#e8c98f');
    const sea = c.createLinearGradient(0, 202, 0, PANEL.h);
    sea.addColorStop(0, '#54c2e0'); sea.addColorStop(1, '#1d86b3');
    rect(c, 0, 202, PANEL.w, PANEL.h - 202, sea);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.4; c.lineCap = 'round';
    for (let i = 0; i < 34; i++) {
      const x = (i * 83) % PANEL.w, y = 222 + ((i * 47) % 210), w = 16 + (i % 4) * 7;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 5, x + w, y); c.stroke();
    }
    rect(c, 0, PANEL.h - 46, PANEL.w, 46, '#c98d52'); // dock planks
    for (let i = 0; i < 10; i++) rect(c, i * 60, PANEL.h - 46, 4, 46, 'rgba(110,66,28,.5)');
    rect(c, 0, PANEL.h - 50, PANEL.w, 6, '#a9713f');
  },
  garden(c, realm) {
    skyGradient(c, realm);
    ell(c, 90, 210, 190, 74, '#9ede6e'); ell(c, 470, 216, 210, 82, '#8bd45c');
    rect(c, 0, 268, PANEL.w, PANEL.h - 268, realm.ground);
    for (let i = 0; i < 40; i++) ell(c, (i * 71) % PANEL.w, 292 + ((i * 53) % 140), 30, 7, 'rgba(46,125,50,.22)');
    // winding stone path
    for (let i = 0; i < 7; i++) {
      const y = 300 + i * 22, x = PANEL.w / 2 + Math.sin(i * 1.1) * 44;
      ell(c, x, y, 34 - i, 9, '#f0e2c4'); ell(c, x, y - 2, 28 - i, 6.4, '#faf0d8');
    }
    // picket fence
    for (let x = 6; x < PANEL.w; x += 30) {
      rect(c, x, 238, 9, 44, '#fff6e3'); tri(c, x, 238, x + 9, 238, x + 4.5, 228, '#fff6e3');
    }
    rect(c, 0, 250, PANEL.w, 6, '#f3e2c2'); rect(c, 0, 268, PANEL.w, 6, '#f3e2c2');
  },
  observatory(c, realm) {
    skyGradient(c, realm);
    for (let i = 0; i < 70; i++) {
      const x = (i * 97) % PANEL.w, y = (i * 61) % 250;
      circ(c, x, y, 1.6 + (i % 3), 'rgba(255,255,255,.9)');
    }
    ell(c, 100, 268, 230, 92, '#a883d9'); ell(c, 480, 276, 240, 96, '#9a72cf');
    rect(c, 0, 330, PANEL.w, PANEL.h - 330, realm.ground);
    for (let i = 0; i < 24; i++) ell(c, (i * 79) % PANEL.w, 356 + ((i * 41) % 80), 30, 7, 'rgba(70,40,130,.25)');
    for (let i = 0; i < 9; i++) { // terrace lamps glow dots
      circ(c, 34 + i * 64, 338, 4, '#ffe9a8');
      line(c, 34 + i * 64, 342, 34 + i * 64, 358, '#5e35b1', 3);
    }
  },
};

// ---------------------------------------------------------------- prop layouts
// Hand-placed anchor slots per realm (busy, layered, overlapping rows) with seeded
// colour/pattern choices, so every seed repaints the realm but the lies stay fair.

const PALETTES = {
  warm: ['#e4572e', '#f2a03d', '#ffd23f', '#e56b8c', '#c95f38', '#ff8c42'],
  cool: ['#2fa8c9', '#146c94', '#54c2e0', '#7fd0f2', '#3e7d9b', '#ffd23f'],
  leaf: ['#57a047', '#2e7d32', '#a8e063', '#ffd23f', '#e56b8c', '#ff8c42'],
  dusk: ['#8e6cc8', '#5e35b1', '#b18cff', '#ffd23f', '#e56b8c', '#7fd0f2'],
};

function slot(rng, kind, x, y, s, palette, opts = {}) {
  return {
    kind, x: x + rng.range(-4, 4), y: y + rng.range(-3, 3), s: s * rng.range(0.94, 1.06),
    color: rng.pick(palette), color2: rng.pick(palette),
    flip: rng.chance(0.3), pat: rng.int(0, 5), seed: rng.range(0, 9),
    drift: !!opts.drift, lie: null,
  };
}

const LAYOUTS = {
  market(rng) {
    const P = PALETTES.warm, props = [];
    props.push(slot(rng, 'sun', 496, 66, 1.15, ['#ffd23f'], {}));
    props[0].color2 = '#ff9f1c';
    props.push(slot(rng, 'cloud', 110, 58, 1.0, ['#ffffff'], {}));
    props.push(slot(rng, 'cloud', 330, 42, 0.8, ['#ffffff'], {}));
    props.push(slot(rng, 'kite', 214, 96, 0.95, P, { drift: true }));
    props.push(slot(rng, 'balloon', 430, 118, 0.9, P, { drift: true }));
    props.push(slot(rng, 'banner', 120, 118, 1.0, P));
    props.push(slot(rng, 'banner', 452, 140, 0.9, P));
    for (const x of [70, 196, 322, 452]) props.push(slot(rng, 'lantern', x, 150 + (x % 3) * 8, 0.95, P));
    for (const x of [86, 216, 346, 476]) props.push(slot(rng, 'stall', x, 258, 1.34, P));
    for (const x of [130, 262, 392]) props.push(slot(rng, 'lantern', x, 206, 0.9, P));
    props.push(slot(rng, 'banner', 286, 128, 1.05, P));
    props.push(slot(rng, 'sign', 150, 330, 1.0, P));
    props.push(slot(rng, 'sign', 414, 334, 0.95, P));
    for (const x of [52, 168, 284, 400, 510]) props.push(slot(rng, 'fruitpile', x, 350, 1.18, P));
    for (const x of [108, 240, 368, 486]) props.push(slot(rng, 'crate', x, 404, 1.05, ['#c98d52', '#a9713f', '#e0aa6e']));
    for (const x of [36, 196, 322, 442]) props.push(slot(rng, 'barrel', x, 410, 1.0, ['#a9713f', '#8a5a2b', '#c98d52']));
    props.push(slot(rng, 'cat', 262, 412, 1.2, ['#f2a03d', '#8d99ae', '#5a4632', '#fff1d6']));
    props.push(slot(rng, 'cat', 520, 330, 0.85, ['#8d99ae', '#f2a03d', '#fff1d6']));
    props.push(slot(rng, 'flag', 300, 168, 1.0, P));
    props.push(slot(rng, 'lantern', 536, 210, 0.85, P));
    props.push(slot(rng, 'balloon', 40, 170, 0.8, P, { drift: true }));
    return props;
  },
  harbor(rng) {
    const P = PALETTES.cool, W = PALETTES.warm, props = [];
    props.push(slot(rng, 'sun', 66, 60, 1.1, ['#ffd23f'])); props[0].color2 = '#ff9f1c';
    props.push(slot(rng, 'cloud', 220, 52, 1.0, ['#ffffff']));
    props.push(slot(rng, 'cloud', 430, 70, 0.85, ['#ffffff']));
    props.push(slot(rng, 'lighthouse', 514, 168, 1.25, ['#e4572e', '#146c94']));
    for (const [x, y] of [[140, 92], [310, 76], [420, 118], [230, 128]]) {
      props.push(slot(rng, 'gull', x, y, 0.95, ['#ffffff'], { drift: true }));
      props[props.length - 1].color2 = rng.pick(P);
    }
    props.push(slot(rng, 'flag', 96, 150, 1.0, W));
    props.push(slot(rng, 'house', 150, 168, 0.9, W));
    props.push(slot(rng, 'house', 330, 172, 0.8, W));
    for (const [x, y, s] of [[110, 268, 1.15], [286, 292, 1.3], [448, 262, 1.0], [196, 344, 0.95], [392, 352, 1.1]]) {
      props.push(slot(rng, 'boat', x, y, s, [...P, ...W]));
    }
    for (const [x, y] of [[52, 330], [238, 250], [500, 330], [330, 392]]) {
      props.push(slot(rng, 'buoy', x, y, 0.95, ['#e4572e', '#ffd23f', '#2fa8c9']));
    }
    for (const [x, y] of [[168, 392], [452, 398], [70, 252]]) {
      props.push(slot(rng, 'fish', x, y, 0.95, [...P, '#ff8c42', '#e56b8c']));
    }
    for (const x of [70, 210, 350, 492]) props.push(slot(rng, 'crate', x, 424, 1.0, ['#c98d52', '#a9713f']));
    for (const x of [140, 282, 424]) props.push(slot(rng, 'barrel', x, 420, 0.95, ['#a9713f', '#146c94', '#c95f38']));
    props.push(slot(rng, 'cat', 246, 428, 0.9, ['#8d99ae', '#f2a03d']));
    props.push(slot(rng, 'lantern', 540, 404, 0.85, W));
    return props;
  },
  garden(rng) {
    const P = PALETTES.leaf, F = ['#e56b8c', '#ffd23f', '#ff8c42', '#b18cff', '#ff5964', '#54c2e0'];
    const props = [];
    props.push(slot(rng, 'sun', 506, 62, 1.1, ['#ffd23f'])); props[0].color2 = '#ff9f1c';
    props.push(slot(rng, 'cloud', 130, 56, 1.0, ['#ffffff']));
    props.push(slot(rng, 'cloud', 340, 44, 0.8, ['#ffffff']));
    props.push(slot(rng, 'tree', 66, 196, 1.25, P));
    props.push(slot(rng, 'tree', 500, 200, 1.15, P));
    props.push(slot(rng, 'tree', 206, 178, 0.9, P));
    props.push(slot(rng, 'fountain', 286, 300, 1.2, ['#54c2e0', '#8d99ae']));
    for (const x of [130, 396, 452]) props.push(slot(rng, 'sunflower', x, 300, 1.05, ['#ffd23f', '#ff9f1c']));
    for (const [x, y] of [[60, 330], [120, 368], [180, 330], [392, 368], [452, 332], [512, 372], [240, 392], [336, 396]]) {
      props.push(slot(rng, 'flower', x, y, 1.0, F));
    }
    for (const [x, y] of [[96, 420], [470, 424], [200, 428]]) {
      props.push(slot(rng, 'mushroom', x, y, 1.0, ['#ff5964', '#e4572e', '#b18cff']));
    }
    for (const [x, y] of [[170, 130], [380, 110], [300, 160]]) {
      props.push(slot(rng, 'butterfly', x, y, 0.95, F, { drift: true }));
    }
    for (const [x, y] of [[110, 240], [430, 244], [250, 226]]) {
      props.push(slot(rng, 'bee', x, y, 0.9, ['#ffd23f'], { drift: true }));
      props[props.length - 1].color2 = '#4a3560';
    }
    props.push(slot(rng, 'wateringcan', 356, 428, 1.0, ['#2fa8c9', '#e4572e', '#57a047']));
    props.push(slot(rng, 'cat', 150, 428, 0.95, ['#f2a03d', '#fff1d6', '#8d99ae']));
    props.push(slot(rng, 'kite', 452, 130, 0.85, F, { drift: true }));
    props.push(slot(rng, 'sign', 36, 392, 0.9, P));
    return props;
  },
  observatory(rng) {
    const P = PALETTES.dusk, props = [];
    props.push(slot(rng, 'moon', 500, 66, 1.25, ['#fff3a0']));
    props[0].color2 = '#c9a8ff';
    for (const [x, y, s] of [[80, 60, 0.8], [190, 110, 0.65], [300, 52, 0.9], [400, 130, 0.6], [130, 170, 0.55], [452, 196, 0.55]]) {
      props.push(slot(rng, 'star', x, y, s, ['#ffd23f', '#fff3a0', '#e56b8c']));
    }
    props.push(slot(rng, 'cloud', 240, 84, 0.9, ['#f6ecff']));
    props.push(slot(rng, 'dome', 124, 262, 1.62, P));
    props.push(slot(rng, 'dome', 444, 272, 1.38, P));
    props.push(slot(rng, 'telescope', 282, 326, 1.4, P));
    props.push(slot(rng, 'bell', 286, 192, 1.55, ['#ffd23f', '#f2a03d']));
    props.push(slot(rng, 'gear', 196, 128, 0.85, ['#c9a227', '#b18cff']));
    props.push(slot(rng, 'gear', 382, 118, 0.75, ['#8d99ae', '#ffd23f']));
    props.push(slot(rng, 'banner', 110, 150, 1.0, P));
    props.push(slot(rng, 'banner', 462, 150, 0.95, P));
    for (const x of [52, 206, 366, 520]) props.push(slot(rng, 'lantern', x, 356, 1.12, P));
    for (const [x, y] of [[84, 392], [206, 404], [392, 404], [500, 392]]) {
      props.push(slot(rng, 'gear', x, y, 0.9, ['#c9a227', '#8d99ae', '#b18cff']));
    }
    props.push(slot(rng, 'owl', 196, 296, 1.18, ['#8a5a2b', '#5e35b1', '#146c94']));
    props.push(slot(rng, 'owl', 486, 330, 0.85, ['#5e35b1', '#8a5a2b']));
    props.push(slot(rng, 'cat', 322, 418, 1.05, ['#4a3560', '#8d99ae']));
    props.push(slot(rng, 'flag', 356, 238, 0.95, P));
    props.push(slot(rng, 'balloon', 60, 150, 0.8, P, { drift: true }));
    props.push(slot(rng, 'sign', 150, 420, 0.9, P));
    return props;
  },
};

export function buildRealm(realm, rng) {
  return LAYOUTS[realm.id](rng);
}

export function paintBackdrop(c, realm, rng) {
  BACKDROPS[realm.id](c, realm, rng);
}

export function paintPanel(c, realm, props, t) {
  c.save();
  c.beginPath(); c.rect(0, 0, PANEL.w, PANEL.h); c.clip();
  paintBackdrop(c, realm);
  // painter's order: high props (sky) first, low props (foreground) last
  for (const p of [...props].sort((a, b) => a.y - b.y)) {
    if (!p.gone) paintProp(c, p, t);
  }
  c.restore();
}
