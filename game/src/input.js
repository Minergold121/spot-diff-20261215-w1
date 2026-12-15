// input.js — mouse and keyboard, translated into atlas actions. Clicks land in
// panel coordinates (either twin), buttons report their id, keys map to verbs:
// H hint, hold L (or right mouse) Echo Lens, R repaint, N next realm, Enter start.

import { PANEL } from './config.js';
import { BUTTONS } from './hud.js';

export function attachInput(canvas, view, actions) {
  const toView = (e) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (view.w / r.width),
      y: (e.clientY - r.top) * (view.h / r.height),
    };
  };

  canvas.addEventListener('pointermove', (e) => actions.hover(toView(e)));
  canvas.addEventListener('pointerdown', (e) => {
    const p = toView(e);
    if (e.button === 2) { actions.lens(true); return; }
    const btn = BUTTONS.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= 622 && p.y <= 668);
    if (btn) { actions.button(btn.id); return; }
    for (const [side, px] of [['left', PANEL.leftX], ['right', PANEL.rightX]]) {
      if (p.x >= px && p.x <= px + PANEL.w && p.y >= PANEL.y && p.y <= PANEL.y + PANEL.h) {
        actions.panelClick(side, p.x - px, p.y - PANEL.y, p);
        return;
      }
    }
    actions.elsewhere(p);
  });
  canvas.addEventListener('pointerup', (e) => { if (e.button === 2) actions.lens(false); });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  const held = new Set();
  addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (held.has(k)) return;
    held.add(k);
    if (k === 'l' || k === 'shift') actions.lens(true);
    else if (k === 'h') actions.button('hint');
    else if (k === 'r') actions.button('restart');
    else if (k === 'n') actions.button('next');
    else if (k === 'enter' || k === ' ') actions.confirm();
    else if (k >= '1' && k <= '4') actions.jump(Number(k) - 1);
  });
  addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    held.delete(k);
    if (k === 'l' || k === 'shift') actions.lens(false);
  });
}
