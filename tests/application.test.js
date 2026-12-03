import { test } from 'node:test';
import assert from 'node:assert/strict';
import { requestCritique } from '../src/application/requestCritique.js';
import { createDecision, sealCommitment } from '../src/domain/decision.js';
import { offlineCritic } from '../src/adapters/offlineCritic.js';

const sealed = () => sealCommitment(
  createDecision({ id: 'd', question: 'Hire a second engineer now?', options: ['hire', 'wait'], resolveBy: '2026-12-09', source: 'real', now: '2026-12-04T10:00:00Z' }),
  { option: 'hire', probability: 0.65, reasons: ['backlog doubled'], now: '2026-12-04T10:01:00Z' },
);
const clock = () => '2026-12-04T10:02:00Z';
const err = (status) => Object.assign(new Error(`http ${status}`), { status });

test('AC1 no critic is called before commitment', async () => {
  let calls = 0;
  const spy = { name: 'spy', critique: async () => { calls++; return ['x']; } };
  const d = createDecision({ id: 'd', question: 'q', options: ['a', 'b'], resolveBy: '2026-12-09', source: 'real', now: '2026-12-04T10:00:00Z' });
  await assert.rejects(requestCritique(d, { critics: [spy], fallback: offlineCritic, clock }), /COMMITMENT_REQUIRED/);
  assert.equal(calls, 0);
});

test('AC6 429 retried once, then next provider, then offline fallback', async () => {
  const log = [];
  const a = { name: 'A', critique: async () => { log.push('A'); throw err(429); } };
  const b = { name: 'B', critique: async () => { log.push('B'); throw err(503); } };
  const d = await requestCritique(sealed(), { critics: [a, b], fallback: offlineCritic, clock, sleep: async () => {} });
  assert.deepEqual(log, ['A', 'A', 'B', 'B']);
  assert.equal(d.critique.critic, 'offline');
  assert.ok(d.critique.challenges.length >= 3);
  assert.deepEqual(d.critique.attempts.map((x) => x.critic), ['A', 'A', 'B', 'B']);
});

test('non-retryable error (401) skips straight to next provider', async () => {
  const log = [];
  const a = { name: 'A', critique: async () => { log.push('A'); throw err(401); } };
  const b = { name: 'B', critique: async () => { log.push('B'); return ['c1', 'c2', 'c3']; } };
  const d = await requestCritique(sealed(), { critics: [a, b], fallback: offlineCritic, clock, sleep: async () => {} });
  assert.deepEqual(log, ['A', 'B']);
  assert.equal(d.critique.critic, 'B');
});

test('provider returning empty challenges counts as failure', async () => {
  const a = { name: 'A', critique: async () => [] };
  const d = await requestCritique(sealed(), { critics: [a], fallback: offlineCritic, clock, sleep: async () => {} });
  assert.equal(d.critique.critic, 'offline');
});

test('AC7 no providers → offline critic, cost 0', async () => {
  const d = await requestCritique(sealed(), { critics: [], fallback: offlineCritic, clock });
  assert.equal(d.critique.critic, 'offline');
  assert.ok(d.critique.challenges.length >= 3);
  assert.ok(d.critique.challenges.every((c) => c.text.includes('hire')));
});
