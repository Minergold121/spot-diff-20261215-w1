// config.js — the atlas: four painted realms, their palettes, lie counts and clocks.
// Every realm is a bright procedural painting; the right-hand twin hides mutated props.

export const VIEW = { w: 1280, h: 720 };
export const PANEL = { w: 572, h: 452, y: 118, leftX: 36, rightX: 672 };
export const TUNING = {
  wrongTimePenalty: 5,      // seconds burned by a careless click
  wrongScorePenalty: 40,
  baseFindScore: 120,
  comboWindowMs: 6000,     // chain finds inside this window to raise the multiplier
  hintCharges: 3,
  lensSeconds: 14,         // total Echo Lens charge per realm
  lensRadius: 78,
};

export const REALMS = [
  {
    id: 'market', name: 'Realm I · Dawn Market of Bells', short: 'Dawn Market',
    keeper: 'Keeper Mira rings the first bell', lies: 7, seconds: 150, subtle: 0,
    sky: ['#fff3cf', '#ffd9a0', '#ffb98a'], ground: '#f7c873', accent: '#e4572e',
    blurb: 'Seven lies hide among the stalls before the market wakes.',
  },
  {
    id: 'harbor', name: 'Realm II · Port of Paper Sails', short: 'Paper Sails',
    keeper: 'Keeper Tomo folds the tide into boats', lies: 9, seconds: 170, subtle: 1,
    sky: ['#dff6ff', '#aee7ff', '#7fd0f2'], ground: '#2fa8c9', accent: '#146c94',
    blurb: 'Nine lies drift on the harbour water. Watch the sails.',
  },
  {
    id: 'garden', name: 'Realm III · The Clockwork Garden', short: 'Clockwork Garden',
    keeper: 'Keeper Alba winds the sunflowers at noon', lies: 10, seconds: 185, subtle: 2,
    sky: ['#f2ffe0', '#d8f7b0', '#a8e063'], ground: '#7ec850', accent: '#2e7d32',
    blurb: 'Ten lies tick between the flowerbeds and the fountain.',
  },
  {
    id: 'observatory', name: 'BOSS · Observatory of the Ninth Bell', short: 'Ninth Bell',
    keeper: 'The Ninth Bell tolls for whoever misses one', lies: 12, seconds: 210, subtle: 3,
    sky: ['#f3e8ff', '#d9c2ff', '#b18cff'], ground: '#8e6cc8', accent: '#5e35b1',
    blurb: 'Twelve sly lies under a lavender dusk. The Bell is listening.',
  },
];

export const LIE_KINDS = ['recolor', 'vanish', 'extra', 'resize', 'flip', 'shift', 'pattern'];
export const LIE_LABEL = {
  recolor: 'a colour was swapped', vanish: 'something vanished', extra: 'an impostor appeared',
  resize: 'a size was stretched', flip: 'a shape was mirrored', shift: 'something crept sideways',
  pattern: 'a pattern changed its tune',
};
