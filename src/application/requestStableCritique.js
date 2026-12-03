// Use case: ask one critic under 4 frames, keep only challenges that survive >= 3 frames.
// Unstable → all distinct challenges are kept but marked as brainstorm (the founder still reviews each).
// Each frame gets one retry on 429 / 5xx / timeout (same rule as requestCritique).
// Insufficient (a frame still failed) → offline critic answers, marked insufficient.
import { attachCritique, DomainError } from '../domain/decision.js';
import { assessStability, FRAMES, similarity } from '../domain/stability.js';
import { RETRYABLE } from './requestCritique.js';

export async function requestStableCritique(d, { critic, fallback, clock, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), retries = 1, backoffMs = 1500 }) {
  if (d.commitment === null) throw new DomainError('COMMITMENT_REQUIRED');
  const sets = [];
  const attempts = [];
  for (const frame of FRAMES) {
    let answer = [];
    for (let i = 0; i <= retries; i++) {
      try {
        const out = await critic.critique(d, frame);
        answer = out || [];
        attempts.push({ critic: critic.name, frame: frame.id, ok: Boolean(out && out.length) });
        break;
      } catch (e) {
        attempts.push({ critic: critic.name, frame: frame.id, ok: false, error: e.status || e.code || 'ERR' });
        if (!RETRYABLE(e) || i === retries) break;
        await sleep(backoffMs * (i + 1));
      }
    }
    sets.push(answer);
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
