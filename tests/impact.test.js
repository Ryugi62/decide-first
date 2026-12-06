// AC13: expected effect = founders × decisions per week × minutes saved per decision, lower bound shown (may be ≤ 0).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { expectedMinutesSavedPerWeek, impactScenarios } from '../src/domain/impact.js';

test('AC13: weekly minutes = founders × decisions/week × minutes saved per decision', () => {
  assert.equal(expectedMinutesSavedPerWeek({ founders: 20, decisionsPerWeek: 2, minutesSavedPerDecision: 5 }), 200);
});

test('AC13: a negative saving is reported, not hidden or clamped', () => {
  assert.equal(expectedMinutesSavedPerWeek({ founders: 20, decisionsPerWeek: 1, minutesSavedPerDecision: -5 }), -100);
});

test('AC13: scenarios are low / mid / high and the low one is ≤ 0', () => {
  const s = impactScenarios();
  assert.deepEqual(s.map((x) => x.name), ['low', 'mid', 'high']);
  assert.ok(s[0].minutesPerWeek <= 0, 'low scenario must not hide a zero or negative saving');
  assert.ok(s.every((x) => x.assumption === true), 'all inputs are assumptions until measured');
});
