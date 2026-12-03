import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openAiCompatibleCritic } from '../src/adapters/httpCritic.js';
import { createDecision, sealCommitment } from '../src/domain/decision.js';

const d = sealCommitment(
  createDecision({ id: 'd', question: 'Raise prices 20%?', options: ['raise', 'keep'], resolveBy: '2026-12-09', source: 'real', now: '2026-12-04T10:00:00Z' }),
  { option: 'raise', probability: 0.55, reasons: ['competitors charge more'], now: '2026-12-04T10:01:00Z' },
);

test('contract: posts chat completion with prompt (no probability) and parses challenges', async () => {
  let seen;
  const fetch = async (url, init) => {
    seen = { url, body: JSON.parse(init.body), auth: init.headers.Authorization };
    return { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: '- Churn may rise among annual plans\n- Competitors bundle support you lack\n- ok' } }] }) };
  };
  const critic = openAiCompatibleCritic({ name: 'groq', baseUrl: 'https://api.groq.com/openai/v1', model: 'llama-3.1-8b-instant', apiKey: 'k', fetch });
  const out = await critic.critique(d);
  assert.equal(seen.url, 'https://api.groq.com/openai/v1/chat/completions');
  assert.equal(seen.auth, 'Bearer k');
  assert.equal(seen.body.model, 'llama-3.1-8b-instant');
  assert.doesNotMatch(seen.body.messages[0].content, /0\.55/);
  assert.deepEqual(out, ['Churn may rise among annual plans', 'Competitors bundle support you lack']);
});

test('contract: http error surfaces status for retry policy', async () => {
  const fetch = async () => ({ ok: false, status: 429, json: async () => ({}) });
  const critic = openAiCompatibleCritic({ name: 'groq', baseUrl: 'https://x/v1', model: 'm', apiKey: 'k', fetch });
  await assert.rejects(critic.critique(d), (e) => e.status === 429);
});

test('contract: timeout surfaces TIMEOUT code', async () => {
  const fetch = (url, init) => new Promise((_, rej) => init.signal.addEventListener('abort', () => rej(Object.assign(new Error('aborted'), { name: 'AbortError' }))));
  const critic = openAiCompatibleCritic({ name: 'g', baseUrl: 'https://x/v1', model: 'm', apiKey: 'k', fetch, timeoutMs: 10 });
  await assert.rejects(critic.critique(d), (e) => e.code === 'TIMEOUT');
});
