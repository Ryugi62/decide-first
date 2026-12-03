import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assessStability, FRAMES } from '../src/domain/stability.js';
import { requestStableCritique } from '../src/application/requestStableCritique.js';
import { createDecision, sealCommitment } from '../src/domain/decision.js';
import { offlineCritic } from '../src/adapters/offlineCritic.js';

test('there are exactly 4 frames', () => {
  assert.equal(FRAMES.length, 4);
});

test('challenge raised in >=3 of 4 frames is stable', () => {
  const sets = [
    ['Churn will rise among annual customers after the price change', 'Support load doubles'],
    ['Annual customers churn after the price change', 'Sales cycle gets longer'],
    ['Price change makes annual customers churn', 'Brand looks greedy'],
    ['Competitors undercut the new price', 'Hiring is slower'],
  ];
  const r = assessStability(sets);
  assert.equal(r.verdict, 'stable');
  assert.equal(r.stable.length, 1);
  assert.match(r.stable[0].text, /churn/i);
  assert.equal(r.stable[0].frames, 3);
});

test('no shared challenge across frames → unstable, no conclusion', () => {
  const sets = [
    ['Churn will rise sharply'],
    ['Hiring will slow down a lot'],
    ['Regulators may object strongly'],
    ['Server costs could triple'],
  ];
  const r = assessStability(sets);
  assert.equal(r.verdict, 'unstable');
  assert.deepEqual(r.stable, []);
});

test('fewer than 4 answered frames → insufficient', () => {
  assert.equal(assessStability([['a long challenge text'], ['another long one']]).verdict, 'insufficient');
});

test('use case asks one critic under all 4 frames and attaches stability', async () => {
  const d = sealCommitment(
    createDecision({ id: 'd', question: 'Raise prices 20%?', options: ['raise', 'keep'], resolveBy: '2026-12-09', source: 'real', now: '2026-12-04T10:00:00Z' }),
    { option: 'raise', probability: 0.55, reasons: ['competitors charge more'], now: '2026-12-04T10:01:00Z' },
  );
  const seenFrames = [];
  const critic = { name: 'fake', critique: async (_d, frame) => { seenFrames.push(frame.id); return ['Annual customers churn after the price change', `${frame.id} specific worry here`]; } };
  const out = await requestStableCritique(d, { critic, fallback: offlineCritic, clock: () => '2026-12-04T10:02:00Z' });
  assert.deepEqual(seenFrames, FRAMES.map((f) => f.id));
  assert.equal(out.critique.stability.verdict, 'stable');
  assert.equal(out.critique.challenges.length >= 1, true);
});
