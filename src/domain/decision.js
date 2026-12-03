// Decision lifecycle — pure functions, no clock, no I/O. Every function returns a new object.

export class DomainError extends Error {
  constructor(code, detail = '') {
    super(detail ? `${code}: ${detail}` : code);
    this.code = code;
  }
}

const DAY_MS = 86_400_000;
export const SHORT_LOOP_DAYS = 7;

const freeze = (o) => Object.freeze(o);
const need = (cond, code, detail) => { if (!cond) throw new DomainError(code, detail); };
const hasText = (s) => typeof s === 'string' && s.trim().length > 0;

export function createDecision({ id, question, options, resolveBy, source, now }) {
  need(hasText(id), 'ID_REQUIRED');
  need(hasText(question), 'QUESTION_REQUIRED');
  need(Array.isArray(options) && options.length >= 2 && new Set(options).size === options.length, 'OPTIONS_INVALID', 'need >=2 distinct options');
  need(source === 'real' || source === 'replay', 'SOURCE_INVALID');
  const span = Date.parse(resolveBy) - Date.parse(now);
  need(Number.isFinite(span) && span > 0, 'RESOLVE_BY_INVALID');
  need(span <= (SHORT_LOOP_DAYS + 1) * DAY_MS, 'SHORT_LOOP', `resolve-by must be within ${SHORT_LOOP_DAYS} days`);
  return freeze({
    id, question: question.trim(), options: freeze([...options]), resolveBy, source,
    createdAt: now, commitment: null, critique: null, final: null, outcome: null,
  });
}

function checkCall(d, option, probability) {
  need(d.options.includes(option), 'UNKNOWN_OPTION', String(option));
  need(typeof probability === 'number' && probability >= 0.01 && probability <= 0.99, 'PROBABILITY_RANGE', 'probability must be in [0.01, 0.99]');
}

export function sealCommitment(d, { option, probability, reasons, now }) {
  need(d.commitment === null, 'COMMITMENT_SEALED');
  checkCall(d, option, probability);
  const rs = (reasons || []).filter(hasText).map((r) => r.trim());
  need(rs.length >= 1, 'REASON_REQUIRED');
  return freeze({ ...d, commitment: freeze({ option, probability, reasons: freeze(rs), sealedAt: now }) });
}

export function editCommitment(d) {
  need(d.commitment === null, 'COMMITMENT_SEALED');
  throw new DomainError('NOTHING_TO_EDIT');
}

export function attachCritique(d, { critic, challenges, attempts = [], stability = null, now }) {
  need(d.commitment !== null, 'COMMITMENT_REQUIRED');
  need(d.critique === null, 'CRITIQUE_EXISTS');
  const cs = (challenges || []).filter(hasText);
  need(cs.length >= 1, 'CRITIQUE_EMPTY');
  return freeze({
    ...d,
    critique: freeze({
      critic, at: now, attempts: freeze([...attempts]), stability,
      challenges: freeze(cs.map((text) => freeze({ text: text.trim(), verdict: null, reason: null }))),
    }),
  });
}

export function reviewChallenge(d, { index, verdict, reason }) {
  need(d.critique !== null, 'CRITIQUE_REQUIRED');
  need(d.final === null, 'ALREADY_FINAL');
  need(verdict === 'accept' || verdict === 'reject', 'VERDICT_INVALID');
  need(hasText(reason), 'REASON_REQUIRED');
  const c = d.critique.challenges[index];
  need(c !== undefined, 'NO_SUCH_CHALLENGE');
  const challenges = d.critique.challenges.map((x, i) => (i === index ? freeze({ ...x, verdict, reason: reason.trim() }) : x));
  return freeze({ ...d, critique: freeze({ ...d.critique, challenges: freeze(challenges) }) });
}

export function finalize(d, { option, probability, now }) {
  need(d.critique !== null, 'CRITIQUE_REQUIRED');
  need(d.final === null, 'ALREADY_FINAL');
  const open = d.critique.challenges.filter((c) => c.verdict === null).length;
  need(open === 0, 'UNREVIEWED_CHALLENGES', `${open} left`);
  checkCall(d, option, probability);
  return freeze({ ...d, final: freeze({ option, probability, at: now }) });
}

export function resolveOutcome(d, { happened, now }) {
  need(d.final !== null, 'FINAL_REQUIRED');
  need(d.outcome === null, 'ALREADY_RESOLVED');
  need(d.options.includes(happened), 'UNKNOWN_OPTION', String(happened));
  return freeze({ ...d, outcome: freeze({ happened, at: now }) });
}

export const isFlip = (d) => d.final !== null && d.final.option !== d.commitment.option;
