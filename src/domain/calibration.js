// Calibration report — pure. Sources (real / replay) are never merged.

export const brier = (p, o) => (p - o) ** 2;

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const median = (xs) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const minutes = (a, b) => (Date.parse(b) - Date.parse(a)) / 60_000;
// probability that the chosen option turns out right, scored against the outcome
const score = (call, happened) => brier(call.probability, call.option === happened ? 1 : 0);

function summarize(ds) {
  const finals = ds.filter((d) => d.final);
  const resolved = finals.filter((d) => d.outcome);
  const bc = mean(resolved.map((d) => score(d.commitment, d.outcome.happened)));
  const bf = mean(resolved.map((d) => score(d.final, d.outcome.happened)));
  const reviews = finals.flatMap((d) => d.critique.challenges);
  return {
    decisions: ds.length,
    finalized: finals.length,
    resolved: resolved.length,
    unresolved: finals.length - resolved.length,
    brierCommitted: bc,
    brierFinal: bf,
    critiqueDelta: bc === null ? null : bc - bf,
    flipRate: finals.length ? finals.filter((d) => d.final.option !== d.commitment.option).length / finals.length : null,
    challengesAccepted: reviews.filter((c) => c.verdict === 'accept').length,
    challengesRejected: reviews.filter((c) => c.verdict === 'reject').length,
    medianMinutes: median(finals.map((d) => minutes(d.createdAt, d.final.at))),
  };
}

export function buildReport(decisions) {
  return {
    real: summarize(decisions.filter((d) => d.source === 'real')),
    replay: summarize(decisions.filter((d) => d.source === 'replay')),
  };
}
