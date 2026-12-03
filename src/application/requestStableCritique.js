// Use case: ask one critic under 4 frames, keep only challenges that survive >= 3 frames.
// Unstable → all distinct challenges are kept but marked as brainstorm (the founder still reviews each).
// Insufficient (a frame failed) → offline critic answers, marked insufficient.
import { attachCritique, DomainError } from '../domain/decision.js';
import { assessStability, FRAMES, similarity } from '../domain/stability.js';

export async function requestStableCritique(d, { critic, fallback, clock }) {
  if (d.commitment === null) throw new DomainError('COMMITMENT_REQUIRED');
  const sets = [];
  const attempts = [];
  for (const frame of FRAMES) {
    try {
      const out = await critic.critique(d, frame);
      sets.push(out || []);
      attempts.push({ critic: critic.name, frame: frame.id, ok: Boolean(out && out.length) });
    } catch (e) {
      sets.push([]);
      attempts.push({ critic: critic.name, frame: frame.id, ok: false, error: e.status || e.code || 'ERR' });
    }
  }
  const stability = assessStability(sets);
  if (stability.verdict === 'insufficient') {
    const challenges = await fallback.critique(d);
    return attachCritique(d, { critic: fallback.name, challenges, attempts, stability, now: clock() });
  }
  const challenges = stability.verdict === 'stable'
    ? stability.stable.map((s) => s.text)
    : sets.flat().filter((t, i, all) => all.findIndex((u) => similarity(u, t) >= 0.4) === i);
  return attachCritique(d, { critic: critic.name, challenges, attempts, stability, now: clock() });
}
