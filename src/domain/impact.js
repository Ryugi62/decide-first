// Expected effect (AC13): founders × decisions per week × minutes saved per decision.
// All inputs are assumptions until real runs fill the Time-Saved Report. Negative savings are reported, never clamped.

export function expectedMinutesSavedPerWeek({ founders, decisionsPerWeek, minutesSavedPerDecision }) {
  return founders * decisionsPerWeek * minutesSavedPerDecision;
}

// One incubator cohort of 20 founders (the paid-payer hypothesis in README).
const SCENARIOS = [
  { name: 'low', founders: 20, decisionsPerWeek: 1, minutesSavedPerDecision: -5 },
  { name: 'mid', founders: 20, decisionsPerWeek: 2, minutesSavedPerDecision: 5 },
  { name: 'high', founders: 20, decisionsPerWeek: 3, minutesSavedPerDecision: 15 },
];

export function impactScenarios() {
  return SCENARIOS.map((s) => ({ ...s, minutesPerWeek: expectedMinutesSavedPerWeek(s), assumption: true }));
}
