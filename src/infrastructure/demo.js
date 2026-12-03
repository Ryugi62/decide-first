#!/usr/bin/env node
// End-to-end run of one decision through the whole loop, printed step by step.
// No key → offline critic (cost 0). Optional free tier: set DF_BASE_URL, DF_MODEL, DF_API_KEY.
import { createDecision, sealCommitment, reviewChallenge, finalize, resolveOutcome, isFlip } from '../domain/decision.js';
import { buildReport } from '../domain/calibration.js';
import { requestCritique } from '../application/requestCritique.js';
import { offlineCritic } from '../adapters/offlineCritic.js';
import { openAiCompatibleCritic } from '../adapters/httpCritic.js';

const critics = process.env.DF_API_KEY
  ? [openAiCompatibleCritic({ name: process.env.DF_NAME || 'free-tier', baseUrl: process.env.DF_BASE_URL, model: process.env.DF_MODEL, apiKey: process.env.DF_API_KEY })]
  : [];
const clock = () => new Date().toISOString();
const now = new Date();
const inDays = (n) => new Date(now.getTime() + n * 86_400_000).toISOString().slice(0, 10);

let d = createDecision({ id: 'demo-1', question: 'Launch the paid tier to the 40-user waitlist this week?', options: ['launch', 'wait'], resolveBy: inDays(7), source: 'replay', now: clock() });
console.log('1. Decision      :', d.question, `(resolve by ${d.resolveBy}, source=${d.source})`);
try { await requestCritique(d, { critics, fallback: offlineCritic, clock }); } catch (e) { console.log('2. Critique lock :', e.code, '— AI stays closed until you commit'); }
d = sealCommitment(d, { option: 'launch', probability: 0.7, reasons: ['6 waitlist users asked about pricing'], now: clock() });
console.log('3. Commitment    :', d.commitment.option, d.commitment.probability, 'sealed', d.commitment.sealedAt);
d = await requestCritique(d, { critics, fallback: offlineCritic, clock });
console.log(`4. Critique (${d.critique.critic}):`);
d.critique.challenges.forEach((c, i) => console.log(`   [${i}]`, c.text));
d.critique.challenges.forEach((_, i) => { d = reviewChallenge(d, { index: i, verdict: i === 2 ? 'accept' : 'reject', reason: i === 2 ? 'never checked who actually would pay' : 'already considered' }); });
console.log('5. Reviews       :', d.critique.challenges.map((c) => c.verdict).join(', '));
d = finalize(d, { option: 'wait', probability: 0.6, now: clock() });
console.log('6. Final call    :', d.final.option, d.final.probability, 'flip =', isFlip(d));
d = resolveOutcome(d, { happened: 'wait', now: clock() });
console.log('7. Outcome       :', d.outcome.happened, '(replay — illustrative, not a real founder outcome)');
console.log('8. Report        :', JSON.stringify(buildReport([d]), null, 1));
