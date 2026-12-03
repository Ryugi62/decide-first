// UI flow rules — pure. Which step a decision is at, where the next screen is, replay timeline.
import { createDecision } from '../domain/decision.js';

export function openChallengeIndex(d) {
  if (!d.critique) return -1;
  return d.critique.challenges.findIndex((c) => c.verdict === null);
}

export function stepOf(d) {
  if (d.commitment === null) return 'commit';
  if (d.critique === null) return 'critique';
  if (openChallengeIndex(d) >= 0) return 'challenge';
  if (d.final === null) return 'final';
  if (d.outcome === null) return 'outcome';
  return 'resolved';
}

export function nextHref(d) {
  const id = encodeURIComponent(d.id);
  switch (stepOf(d)) {
    case 'commit': return `commit.html?id=${id}`;
    case 'critique': return `challenge.html?id=${id}`;
    case 'challenge': return `challenge.html?id=${id}&i=${openChallengeIndex(d)}`;
    case 'final': return `final.html?id=${id}`;
    case 'outcome': return `outcome.html?id=${id}`;
    default: return 'report.html';
  }
}

export function summaryLine(d) {
  switch (stepOf(d)) {
    case 'commit': return 'AI locked until you write it';
    case 'critique': return 'Call sealed — open the critique';
    case 'challenge': {
      const left = d.critique.challenges.filter((c) => c.verdict === null).length;
      return `${left} challenge${left === 1 ? '' : 's'} to review`;
    }
    case 'final': return 'Challenges done — decide now';
    case 'outcome': return d.source === 'replay' ? 'Reveal what happened' : 'Record what happened';
    default: return d.outcome.happened === d.final.option ? 'Resolved — your final call was right' : 'Resolved — your final call was wrong';
  }
}

// A replay decision lives on the original timeline (askedAt) but keeps real elapsed time,
// so minutes-per-decision stays a real measurement.
export function startReplay(q, { id, realNow }) {
  const askedAt = new Date(Date.parse(q.askedAt)).toISOString();
  const d = createDecision({ id, question: q.question, options: q.options, resolveBy: q.resolveBy, source: 'replay', now: askedAt });
  return Object.freeze({ ...d, replay: Object.freeze({ questionId: q.id, askedAt, startedReal: realNow, happened: q.happened, citation: q.source }) });
}

export function replayNow(d, realNow) {
  return new Date(Date.parse(d.replay.askedAt) + (realNow - d.replay.startedReal)).toISOString();
}
