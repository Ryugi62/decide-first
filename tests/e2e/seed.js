// Seed for screen reviews: one decision at every step. Runs once per browser profile (keeps later clicks).
(() => {
  if (localStorage.getItem('decide-first.seeded')) return;
  const day = 86400000, now = Date.now(), iso = (ms) => new Date(ms).toISOString();
  const by = iso(now + 6 * day).slice(0, 10);
  const base = (id, q, opts) => ({ id, question: q, options: opts, resolveBy: by, source: 'real', createdAt: iso(now - 30 * 60000), commitment: null, critique: null, final: null, outcome: null });
  const sealed = (d, opt, p, r) => ({ ...d, commitment: { option: opt, probability: p, reasons: [r], sealedAt: iso(now - 25 * 60000) } });
  const ch = (texts, verdicts = []) => ({ critic: 'offline', at: iso(now - 24 * 60000), attempts: [], stability: null,
    challenges: texts.map((t, i) => ({ text: t, verdict: verdicts[i] ? verdicts[i][0] : null, reason: verdicts[i] ? verdicts[i][1] : null })) });
  const T = [
    'Premortem: it is next Friday and "Launch" turned out wrong. What is the most likely single reason?',
    'Base rate: how often has a paid launch to a waitlist this size worked for teams like yours? Name one number you could look up today.',
    'Disconfirming evidence: what would you expect to see this week if "6 users asked about pricing" were false?',
    'Opportunity cost: what does launching stop you from doing that waiting would allow?',
    'Reversibility: if launching is wrong, how many days and how much money does it take to undo?',
  ];
  const a = base('s-commit', 'Hire a part-time designer for the onboarding redesign?', ['Hire', 'Not now']);
  const b = { ...sealed(base('s-chal', 'Launch the paid tier to our 40-person waitlist this week?', ['Launch', 'Wait']), 'Launch', 0.7, '6 waitlist users asked about pricing'), critique: ch(T, [['accept', 'We never checked who would actually pay']]) };
  const c = { ...sealed(base('s-final', 'Move the weekly investor update to a monthly one?', ['Monthly', 'Keep weekly']), 'Monthly', 0.65, 'Updates take 2 hours and get few replies'), critique: ch(T.slice(0, 3), [['accept', 'Two investors said they read every one'], ['reject', 'Covered: we send a short note on big news'], ['accept', 'Reply rate is a weak signal of reading']]) };
  const d = { ...c, id: 's-outcome', question: 'Cut the free plan from 3 projects to 1?', options: ['Cut', 'Keep 3'], commitment: { ...c.commitment, option: 'Cut', probability: 0.6 }, final: { option: 'Keep 3', probability: 0.55, at: iso(now - 10 * 60000) } };
  localStorage.setItem('decide-first.v1.decisions', JSON.stringify([a, b, c, d]));
  localStorage.setItem('decide-first.seeded', '1');
})();
