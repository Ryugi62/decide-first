// Stability check: the same critic is asked under 4 frames. A challenge that shows up
// in >= 3 frames is "stable". If none is, the critique is "unstable": shown as brainstorm,
// never as evidence. Pure — similarity is content-word overlap (Jaccard).

export const FRAMES = Object.freeze([
  { id: 'neutral', lens: 'Review as a neutral outsider.' },
  { id: 'investor', lens: 'Review as an investor who will lose money if this goes wrong.' },
  { id: 'customer', lens: 'Review as the customer most affected by this decision.' },
  { id: 'operator', lens: 'Review as the person who must execute this next week.' },
]);

export const STABLE_MIN_FRAMES = 3;
const SIMILAR = 0.4;
const STOP = new Set('a an the and or but if of to in on at for with by from as is are was were be been will would could should may might can this that these those it its after before than then there their they them we our you your i my me not no do does did have has had into over under about up down out more most very just also only'.split(' '));

const words = (t) => new Set(String(t).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/)
  .filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.replace(/(ing|ed|es|s)$/, '')));

export function similarity(a, b) {
  const A = words(a); const B = words(b);
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const w of A) if (B.has(w)) inter++;
  return inter / (A.size + B.size - inter);
}

export function assessStability(sets) {
  const answered = sets.filter((s) => Array.isArray(s) && s.length > 0);
  if (answered.length < FRAMES.length) return { verdict: 'insufficient', framesAnswered: answered.length, stable: [] };
  const stable = [];
  answered.forEach((set) => {
    for (const text of set) {
      if (stable.some((s) => similarity(s.text, text) >= SIMILAR)) continue;
      const frames = answered.filter((other) => other.some((t) => similarity(t, text) >= SIMILAR)).length;
      if (frames >= STABLE_MIN_FRAMES) stable.push({ text, frames });
    }
  });
  return { verdict: stable.length ? 'stable' : 'unstable', framesAnswered: answered.length, stable };
}
