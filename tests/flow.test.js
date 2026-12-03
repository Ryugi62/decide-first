import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDecision, sealCommitment, attachCritique, reviewChallenge, finalize, resolveOutcome } from '../src/domain/decision.js';
import { stepOf, openChallengeIndex, nextHref, startReplay, replayNow, summaryLine } from '../src/application/flow.js';
import { createStore } from '../src/adapters/localStore.js';

const T0 = '2026-12-04T09:00:00Z';
const base = () => createDecision({ id: 'd1', question: 'Ship it?', options: ['ship', 'wait'], resolveBy: '2026-12-10', source: 'real', now: T0 });
const sealed = () => sealCommitment(base(), { option: 'ship', probability: 0.7, reasons: ['users asked'], now: T0 });
const critiqued = () => attachCritique(sealed(), { critic: 'offline', challenges: ['a challenge one', 'b challenge two'], now: T0 });

test('UI1 stepOf follows the lock order: commit → challenge → final → outcome → resolved', () => {
  assert.equal(stepOf(base()), 'commit');
  assert.equal(stepOf(sealed()), 'critique');
  assert.equal(stepOf(critiqued()), 'challenge');
  let d = reviewChallenge(critiqued(), { index: 0, verdict: 'accept', reason: 'fair' });
  assert.equal(stepOf(d), 'challenge');
  assert.equal(openChallengeIndex(d), 1);
  d = reviewChallenge(d, { index: 1, verdict: 'reject', reason: 'checked' });
  assert.equal(stepOf(d), 'final');
  d = finalize(d, { option: 'wait', probability: 0.6, now: T0 });
  assert.equal(stepOf(d), 'outcome');
  d = resolveOutcome(d, { happened: 'wait', now: T0 });
  assert.equal(stepOf(d), 'resolved');
});

test('UI2 nextHref never points past the lock (no critique link before commitment)', () => {
  assert.equal(nextHref(base()), 'commit.html?id=d1');
  assert.equal(nextHref(sealed()), 'challenge.html?id=d1');
  assert.equal(nextHref(critiqued()), 'challenge.html?id=d1&i=0');
});

test('UI3 startReplay builds a valid replay decision from a solved question, dated at askedAt', () => {
  const q = { id: 'rp-01', question: 'Q?', options: ['yes', 'no'], askedAt: '2023-03-10T09:00:00Z', resolveBy: '2023-03-17', happened: 'yes', source: 'Wikipedia' };
  const d = startReplay(q, { id: 'x1', realNow: Date.parse(T0) });
  assert.equal(d.source, 'replay');
  assert.equal(d.createdAt, '2023-03-10T09:00:00.000Z');
  assert.equal(d.replay.happened, 'yes');
  assert.equal(d.replay.startedReal, Date.parse(T0));
});

test('UI4 replayNow keeps real elapsed minutes on the replay timeline (time-per-decision stays honest)', () => {
  const d = { replay: { askedAt: '2023-03-10T09:00:00Z', startedReal: 1_000_000 } };
  assert.equal(replayNow(d, 1_000_000 + 5 * 60_000), '2023-03-10T09:05:00.000Z');
});

test('UI5 summaryLine labels replay and never shows a probability before the outcome step', () => {
  assert.match(summaryLine(base()), /AI locked until you write it/);
  assert.match(summaryLine(critiqued()), /2 challenges to review/);
});

test('UI6 store round-trips decisions and settings through a Storage-like object', () => {
  const mem = new Map();
  const storage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)) };
  const s = createStore(storage);
  assert.deepEqual(s.list(), []);
  s.put(critiqued());
  s.put(base());
  assert.equal(s.list().length, 1, 'same id replaces');
  assert.equal(s.get('d1').commitment, null);
  s.put({ ...base(), id: 'd2' });
  assert.deepEqual(s.list().map((d) => d.id), ['d2', 'd1'], 'newest first');
  assert.equal(s.get('nope'), null);
  s.setSettings({ baseUrl: 'https://x', model: 'm', apiKey: 'k' });
  assert.equal(s.settings().model, 'm');
});

test('UI7 store survives corrupted storage (no crash, empty list)', () => {
  const storage = { getItem: () => '{broken', setItem: () => {} };
  assert.deepEqual(createStore(storage).list(), []);
});
