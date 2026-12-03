// Use case: get challenges for a sealed commitment.
// Order: each free-tier provider (one retry on 429 / 5xx / timeout) → offline critic (cost 0).
import { attachCritique, DomainError } from '../domain/decision.js';

export const RETRYABLE = (e) => e && (e.status === 429 || e.status >= 500 || e.code === 'TIMEOUT');

export async function requestCritique(d, { critics = [], fallback, clock, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), retries = 1, backoffMs = 1500 }) {
  if (d.commitment === null) throw new DomainError('COMMITMENT_REQUIRED');
  const attempts = [];
  for (const critic of critics) {
    for (let i = 0; i <= retries; i++) {
      try {
        const challenges = await critic.critique(d);
        if (!challenges || challenges.length === 0) throw Object.assign(new Error('empty'), { code: 'EMPTY' });
        attempts.push({ critic: critic.name, ok: true });
        return attachCritique(d, { critic: critic.name, challenges, attempts, now: clock() });
      } catch (e) {
        attempts.push({ critic: critic.name, ok: false, error: e.status || e.code || 'ERR' });
        if (!RETRYABLE(e) || i === retries) break;
        await sleep(backoffMs * (i + 1));
      }
    }
  }
  const challenges = await fallback.critique(d);
  return attachCritique(d, { critic: fallback.name, challenges, attempts, now: clock() });
}
