import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createDecision, sealCommitment, editCommitment, attachCritique, reviewChallenge,
  finalize, resolveOutcome, isFlip,
} from '../src/domain/decision.js';
import { brier, buildReport } from '../src/domain/calibration.js';
import { buildCriticPrompt } from '../src/domain/criticPrompt.js';

const T0 = '2026-12-04T10:00:00Z';
const base = () => createDecision({
  id: 'd1', question: 'Ship the paid plan this week?', options: ['ship', 'wait'],
  resolveBy: '2026-12-10', source: 'real', now: T0,
});
const sealed = () => sealCommitment(base(), {
  option: 'ship', probability: 0.7, reasons: ['3 users asked to pay'], now: '2026-12-04T10:05:00Z',
});

test('resolve-by beyond 7 days is rejected (short loop)', () => {
  assert.throws(() => createDecision({ id: 'x', question: 'q', options: ['a', 'b'], resolveBy: '2026-12-20', source: 'real', now: T0 }), /SHORT_LOOP/);
});

test('AC2 sealed commitment is immutable', () => {
  assert.throws(() => editCommitment(sealed(), { probability: 0.9 }), /COMMITMENT_SEALED/);
  assert.throws(() => sealCommitment(sealed(), { option: 'wait', probability: 0.5, reasons: ['x'], now: T0 }), /COMMITMENT_SEALED/);
});

test('commitment needs probability in [0.01,0.99], known option, >=1 reason', () => {
  assert.throws(() => sealCommitment(base(), { option: 'ship', probability: 1, reasons: ['r'], now: T0 }), /PROBABILITY_RANGE/);
  assert.throws(() => sealCommitment(base(), { option: 'other', probability: 0.5, reasons: ['r'], now: T0 }), /UNKNOWN_OPTION/);
  assert.throws(() => sealCommitment(base(), { option: 'ship', probability: 0.5, reasons: [], now: T0 }), /REASON_REQUIRED/);
});

test('AC1 critique cannot attach before commitment', () => {
  assert.throws(() => attachCritique(base(), { critic: 'offline', challenges: ['c'], now: T0 }), /COMMITMENT_REQUIRED/);
});

test('AC3/AC4 every challenge needs a reviewed verdict with reason before finalize', () => {
  let d = attachCritique(sealed(), { critic: 'offline', challenges: ['a', 'b'], now: '2026-12-04T10:06:00Z' });
  assert.throws(() => reviewChallenge(d, { index: 0, verdict: 'accept', reason: ' ' }), /REASON_REQUIRED/);
  d = reviewChallenge(d, { index: 0, verdict: 'accept', reason: 'fair, churn risk' });
  assert.throws(() => finalize(d, { option: 'wait', probability: 0.6, now: T0 }), /UNREVIEWED_CHALLENGES/);
  d = reviewChallenge(d, { index: 1, verdict: 'reject', reason: 'already measured' });
  d = finalize(d, { option: 'wait', probability: 0.6, now: '2026-12-04T10:20:00Z' });
  assert.equal(isFlip(d), true);
});

test('finalize requires a critique first', () => {
  assert.throws(() => finalize(sealed(), { option: 'ship', probability: 0.7, now: T0 }), /CRITIQUE_REQUIRED/);
});

test('domain objects are not mutated', () => {
  const s = sealed();
  const before = JSON.stringify(s);
  attachCritique(s, { critic: 'offline', challenges: ['a'], now: T0 });
  assert.equal(JSON.stringify(s), before);
});

test('AC7 brier exact', () => {
  assert.ok(Math.abs(brier(0.7, 1) - 0.09) < 1e-9);
  assert.ok(Math.abs(brier(0.7, 0) - 0.49) < 1e-9);
});

function full({ id, source, commit, fin, right }) {
  let d = createDecision({ id, question: 'q', options: ['a', 'b'], resolveBy: '2026-12-10', source, now: '2026-12-04T10:00:00Z' });
  d = sealCommitment(d, { option: commit[0], probability: commit[1], reasons: ['r'], now: '2026-12-04T10:02:00Z' });
  d = attachCritique(d, { critic: 'offline', challenges: ['c'], now: '2026-12-04T10:03:00Z' });
  d = reviewChallenge(d, { index: 0, verdict: 'reject', reason: 'r' });
  d = finalize(d, { option: fin[0], probability: fin[1], now: '2026-12-04T10:12:00Z' });
  return resolveOutcome(d, { happened: right, now: '2026-12-10T09:00:00Z' });
}

test('AC8/AC9 report separates real and replay; Brier on committed vs final; flips; minutes', () => {
  // happened = which option turned out right
  const ds = [
    full({ id: 'r1', source: 'real', commit: ['a', 0.8], fin: ['a', 0.6], right: 'b' }),
    full({ id: 'p1', source: 'replay', commit: ['a', 0.9], fin: ['b', 0.7], right: 'b' }),
    full({ id: 'p2', source: 'replay', commit: ['b', 0.6], fin: ['b', 0.6], right: 'b' }),
  ];
  const rep = buildReport(ds);
  assert.equal(rep.real.resolved, 1);
  assert.equal(rep.replay.resolved, 2);
  // r1: committed p(a right)=0.8, a wrong → o=0 → 0.64 ; final 0.6 → 0.36
  assert.ok(Math.abs(rep.real.brierCommitted - 0.64) < 1e-9);
  assert.ok(Math.abs(rep.real.brierFinal - 0.36) < 1e-9);
  assert.ok(Math.abs(rep.real.critiqueDelta - 0.28) < 1e-9);
  // p1 committed a 0.9 wrong → 0.81 ; final b 0.7 right → 0.09 ; p2 0.16 / 0.16
  assert.ok(Math.abs(rep.replay.brierCommitted - (0.81 + 0.16) / 2) < 1e-9);
  assert.ok(Math.abs(rep.replay.brierFinal - (0.09 + 0.16) / 2) < 1e-9);
  assert.equal(rep.replay.flipRate, 0.5);
  assert.equal(rep.real.medianMinutes, 12);
});

test('report never merges sources and counts unresolved', () => {
  const open = finalize(reviewChallenge(attachCritique(sealed(), { critic: 'offline', challenges: ['c'], now: T0 }), { index: 0, verdict: 'accept', reason: 'r' }), { option: 'ship', probability: 0.7, now: T0 });
  const rep = buildReport([open]);
  assert.equal(rep.real.resolved, 0);
  assert.equal(rep.real.unresolved, 1);
  assert.equal(rep.real.brierCommitted, null);
  assert.equal(rep.all, undefined);
});

test('AC5 critic prompt argues against and hides probability', () => {
  const p = buildCriticPrompt(sealed());
  assert.match(p, /Ship the paid plan this week\?/);
  assert.match(p, /3 users asked to pay/);
  assert.match(p, /strongest case against/i);
  assert.doesNotMatch(p, /0\.7|70\s*%/);
  assert.match(p, /do not (recommend|give a probability)/i);
});
