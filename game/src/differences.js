// differences.js — the lies. A lie mutates exactly one prop in the right-hand twin:
// recolour it, vanish it, mirror it, stretch it, nudge it, retune its pattern, or
// sneak an impostor prop in. Each lie records where to click and how it reads aloud.

import { LIE_KINDS, LIE_LABEL } from './config.js';
import { radiusOf } from './scenes.js';

const SWAP = ['#e4572e', '#2fa8c9', '#ffd23f', '#57a047', '#e56b8c', '#5e35b1', '#ff8c42', '#146c94'];

function differentColour(rng, from) {
  const choices = SWAP.filter((c) => c !== from);
  return rng.pick(choices);
}

/**
 * Clone `props` into the twin and hide `count` lies in it.
 * Returns { twin, lies } where each lie is { x, y, r, kind, label, found, propIndex }.
 * Lies keep their distance from each other so no two markers overlap.
 */
export function hideLies(props, count, rng, subtle = 0) {
  const twin = props.map((p) => ({ ...p }));
  // Candidates: skip the sun/moon anchors (too obvious) and tiny sky props on easy realms.
  const order = rng.shuffle(twin.map((p, i) => i)
    .filter((i) => !['sun', 'moon'].includes(twin[i].kind)));
  const lies = [];
  const kinds = rng.shuffle([...LIE_KINDS, ...LIE_KINDS]);

  for (const minGap of [92, 66, 48]) {
   for (const i of order) {
    if (lies.length >= count) break;
    const p = twin[i];
    if (lies.some((l) => l.propIndex === i)) continue;
    if (lies.some((l) => Math.hypot(l.x - p.x, l.y - p.y) < minGap)) continue;
    const kind = kinds[lies.length % kinds.length];
    const lie = { x: p.x, y: p.y, r: Math.max(24, radiusOf(p) * 0.92), kind, found: false, propIndex: i };

    if (kind === 'recolor') {
      p.color = differentColour(rng, p.color);
      if (rng.chance(0.5)) p.color2 = differentColour(rng, p.color2);
    } else if (kind === 'vanish') {
      p.gone = true;
    } else if (kind === 'extra') {
      // an impostor twin of this prop appears nearby in the right panel only
      const imp = { ...p, x: p.x + rng.pick([-64, 64]), y: p.y + rng.range(-8, 10), impostor: true };
      imp.x = Math.min(536, Math.max(36, imp.x));
      if (lies.some((l) => Math.hypot(l.x - imp.x, l.y - imp.y) < 80)) continue;
      twin.push(imp);
      lie.x = imp.x; lie.y = imp.y; lie.propIndex = twin.length - 1;
    } else if (kind === 'resize') {
      p.s *= rng.pick([0.62, 1.45]);
      lie.r = Math.max(24, radiusOf(p));
    } else if (kind === 'flip') {
      if (['sun', 'star', 'gear', 'flower', 'fountain', 'bell', 'mushroom'].includes(p.kind)) {
        p.color = differentColour(rng, p.color); lie.kind = 'recolor';
      } else p.flip = !p.flip;
    } else if (kind === 'shift') {
      const dx = rng.pick([-1, 1]) * (30 - subtle * 4);
      p.x += dx; lie.x = p.x; lie.r = Math.max(30, radiusOf(p));
    } else if (kind === 'pattern') {
      p.pat = (p.pat + rng.int(1, 2)) % 6;
      p.color2 = differentColour(rng, p.color2);
    }
    lie.label = `${p.kind}: ${LIE_LABEL[lie.kind]}`;
    lies.push(lie);
   }
   if (lies.length >= count) break;
  }
  return { twin, lies };
}

export function lieAt(lies, x, y) {
  // nearest unfound lie whose marker circle contains the click
  let best = null, bestD = Infinity;
  for (const lie of lies) {
    if (lie.found) continue;
    const d = Math.hypot(lie.x - x, lie.y - y);
    if (d <= lie.r + 8 && d < bestD) { best = lie; bestD = d; }
  }
  return best;
}
