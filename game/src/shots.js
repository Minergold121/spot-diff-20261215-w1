// shots.js — deterministic screenshot poses (?shot=cover|lens|garden|boss).
// Each pose opens a realm mid-hunt: several lies already stamped with markers,
// several still hiding, the LEFT counter honest — exactly what a player sees.

export function shotPose() {
  const q = new URLSearchParams(location.search);
  const name = q.get('shot');
  if (!name) return null;
  const poses = {
    // cover: Dawn Market, 3 of 7 caught, combo running
    cover: { level: 0, found: 3, score: 1840, combo: 3, streak: 3, timeFrac: 0.72, hints: 3,
      message: '✦ caught: stall — a colour was swapped  (+360)' },
    // Echo Lens ghosting the harbour twins over each other
    lens: { level: 1, found: 4, score: 3260, combo: 2, streak: 4, timeFrac: 0.58, hints: 2,
      lens: { side: 'right', x: 300, y: 250 }, message: '◎ Echo Lens: the ghost twin shimmers where it lies' },
    // Clockwork Garden with a hint pulse breathing on a hidden lie
    garden: { level: 2, found: 6, score: 5910, combo: 4, streak: 6, timeFrac: 0.44, hints: 1,
      hint: true, message: '💡 the keeper circles a suspicious corner…' },
    // boss realm, clock bleeding red, 5 of 12 still hiding
    boss: { level: 3, found: 7, score: 9240, combo: 5, streak: 7, timeFrac: 0.09, hints: 1,
      message: '🔔 the Ninth Bell tolls — 5 lies still hide!' },
  };
  return poses[name] ?? null;
}

export function applyPose(state, pose, now) {
  state.mode = 'play';
  state.score = pose.score;
  state.combo = pose.combo;
  state.streak = pose.streak;
  state.bestStreak = pose.streak;
  state.hints = pose.hints;
  state.message = pose.message;
  state.lastFindAt = now;
  state.timeLeft = Math.round(state.realmSeconds * pose.timeFrac);
  // stamp the most spread-out lies first so markers read across both panels
  const sorted = [...state.lies].sort((a, b) => (a.x + a.y * 0.7) - (b.x + b.y * 0.7));
  const step = Math.max(1, Math.floor(sorted.length / Math.max(1, pose.found)));
  let stamped = 0;
  for (let i = 0; i < sorted.length && stamped < pose.found; i += step) {
    sorted[i].found = true; sorted[i].foundAt = now - 900; stamped++;
  }
  for (const lie of sorted) {
    if (stamped >= pose.found) break;
    if (!lie.found) { lie.found = true; lie.foundAt = now - 900; stamped++; }
  }
  if (pose.hint) {
    state.hintLie = state.lies.find((l) => !l.found) ?? null;
    state.hintUntil = now + 60000;
  }
  if (pose.lens) {
    state.lensOn = true;
    state.lensLeft = 9;
    state.mouse = pose.lens.side === 'right'
      ? { x: 672 + pose.lens.x, y: 118 + pose.lens.y }
      : { x: 36 + pose.lens.x, y: 118 + pose.lens.y };
  }
}
