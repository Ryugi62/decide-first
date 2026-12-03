import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createDecision } from '../src/domain/decision.js';

const set = JSON.parse(readFileSync(new URL('../data/replay-questions.json', import.meta.url), 'utf8'));

test('replay set: >=10 resolved questions, both outcomes present, every item valid', () => {
  assert.ok(set.questions.length >= 10);
  const outcomes = new Set(set.questions.map((q) => q.happened === q.options[0]));
  assert.equal(outcomes.size, 2, 'needs questions that resolved both ways');
  for (const q of set.questions) {
    assert.ok(q.options.includes(q.happened), q.id);
    assert.ok(q.source && q.source.length > 5, `${q.id} needs a source`);
    createDecision({ id: q.id, question: q.question, options: q.options, resolveBy: q.resolveBy, source: 'replay', now: q.askedAt });
  }
});
