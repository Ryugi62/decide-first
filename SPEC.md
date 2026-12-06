# SPEC — Decide First

> Status: v0 core (2026-12-04). Built during the AI Agents for Founders Challenge (HETIC) submission period.

## Purpose
Founders increasingly ask an AI "is this a good idea?" before they have committed to their own view, and the AI tends to agree.
Decide First is a judgment ledger that **locks the AI critique until the founder has written down their own call and probability**,
then forces an explicit accept / reject on every AI challenge, and finally scores the founder's calibration against real outcomes.
The AI never decides. It only argues against the founder's committed call.

Business task automated / accelerated (one, named): **preparing and reviewing a weekly product decision** —
gathering the strongest counter-arguments, recording the call, and reviewing it when the outcome is known.

## Success conditions (numbers)
1. Critique is unreachable before a commitment is sealed: 100% of `requestCritique` calls on an unsealed decision fail with `COMMITMENT_REQUIRED` (test).
2. A decision cannot be finalized while any challenge is unreviewed: 100% (test).
3. A sealed commitment is immutable: any edit after sealing fails (test).
4. The critic prompt never contains the founder's probability or chosen option label as "the answer to agree with" — it asks for the strongest case **against** (test).
5. Runtime cost 0: with no API key the app still works end-to-end using the offline critic (test); with a free-tier key, a 429 / timeout is retried once and then falls back to the next provider, finally to the offline critic (test).
6. Calibration report separates **real** outcomes from **replay** (already-resolved public questions) — counts are reported separately, never merged silently (test).
7. Brier score is correct to 1e-9 on hand-computed cases (test).
8. Layering: `src/domain` imports nothing outside `src/domain`; `src/application` imports only `src/domain` (architecture test).

## Ubiquitous language
| Term | Meaning | Code |
|---|---|---|
| Decision | One question the founder must decide, with options and a resolve-by date (short loop: ≤ 7 days) | `Decision` |
| Commitment | The founder's own call: chosen option, probability it turns out right (0.01–0.99), ≥1 reason. Sealed with a timestamp, then immutable | `Commitment`, `sealCommitment` |
| Critique lock | The rule that no AI critique exists before the commitment is sealed | `COMMITMENT_REQUIRED` |
| Challenge | One counter-argument produced by a critic | `Challenge` |
| Review | Founder's accept / reject of a challenge, with a one-line reason (human checkpoint 2) | `reviewChallenge` |
| Final call | Option and probability after reviews; may differ from the commitment | `finalize` |
| Flip | Final option differs from committed option | `isFlip` |
| Outcome | What actually happened (right / wrong for the final call), entered at or after resolve-by | `resolveOutcome` |
| Source | `real` (a founder's own decision) or `replay` (a resolved public question used for demo/calibration practice) | `source` |
| Critic | A port that returns challenges. Adapters: OpenAI-compatible free tier HTTP, offline checklist | `CriticPort` |
| Brier score | (p − o)², lower is better | `brier` |
| Critique delta | mean Brier(committed) − mean Brier(final): > 0 means the critique helped | `critiqueDelta` |

## Given / When / Then
- AC1 Given a new decision, When `requestCritique` is called before `sealCommitment`, Then it throws `COMMITMENT_REQUIRED` and no critic is called.
- AC2 Given a sealed commitment, When the founder tries to change probability / option / reasons, Then it throws `COMMITMENT_SEALED`.
- AC3 Given challenges with one unreviewed, When `finalize` is called, Then it throws `UNREVIEWED_CHALLENGES`.
- AC4 Given a review without a reason, When `reviewChallenge` is called, Then it throws `REASON_REQUIRED`.
- AC5 Given the critic prompt is built, Then it contains the question, options and reasons, does not contain the founder's probability, and asks for the strongest case against the chosen option.
- AC6 Given provider A returns 429 then 429, When critique is requested, Then A is tried twice, provider B is tried, and on B failure the offline critic answers; the decision records which critic answered.
- AC7 Given no providers configured, When critique is requested, Then the offline critic answers (≥3 challenges) with cost 0.
- AC8 Given resolved decisions of source real and replay, When the report is built, Then counts, Brier (committed / final), critique delta and flip rate are reported per source.
- AC10 Given one critic asked under 4 frames (neutral / investor / customer / operator), When a challenge appears in ≥3 frames, Then it is "stable"; if none does, the critique is "unstable" and shown as brainstorm, not evidence; if a frame fails, "insufficient" and the offline critic answers.
- AC11 Given the replay set, Then it has ≥10 resolved public questions with both outcomes, each with a source, each valid as a short-loop decision.
- AC13 Given founders, decisions per week and minutes saved per decision, Then the expected weekly effect is their product; a negative saving is reported, never clamped, and the low / mid / high scenarios are all marked as assumptions with the low one ≤ 0.
- AC9 Given step timestamps, When the report is built, Then minutes per decision (created → finalized) are reported (input to the Time-Saved Report).

## Architecture
`src/domain` ← `src/application` ← `src/adapters` ← `src/infrastructure`. Domain is pure (no I/O, no clock — time is passed in).

## Non-goals
- The AI does not recommend an option or output a probability.
- No model training, no paid API, no account system in v0.
- No claim of measured time savings until measured with real users (Time-Saved Report will separate measured vs estimated).

## UI 수용기준 (UI acceptance criteria)
Toss design principles: one action per screen, plain words, primary button bottom, contrast ≥ 4.5:1, 390px and 1280px captures reviewed. 주 화면: mobile (390).
1. Mobile first — 390px: no horizontal scroll, nothing clipped; 1280px renders the same column; viewport meta on every page, zoom never blocked.
2. One question per screen — the flow is 4 steps (write → seal → challenges one at a time → final), one primary button each.
3. Type — body 16–17px, captions 14px, titles ≥ 26px bold, line height ≥ 1.5, nothing under 12px.
4. Spacing — 4px grid only (checked by `ux_review.py ds`, 0 off-scale), side margin 24px, sections ≥ 24px apart.
5. Bottom CTA — one fixed full-width primary button ≥ 56px; every target ≥ 44px; page bottom padding 240px so nothing hides under it.
6. Number first — the report leads with one big number ("Your miss: before → after"); the verdict line sits under it.
7. Evidence stays quiet — no tables on first view; method notes are one caption line.
8. Microcopy — plain, active; every error says cause + fix in one line and appears directly under the field it is about.
9. Colour — white background, one brand blue (#1b64da for text/buttons, 5.4:1 on white), red #d22030 / green #027a4a for state; all text ≥ 4.5:1; visible 2px blue focus ring.
10. No external dependencies — no web fonts or CDN; loading uses a skeleton; saving shows "✓ Saved".
Behaviour: no anchored default for any % (slider shows "?%" until touched; switching the option clears it); step transitions replace history so one Back returns to the list; challenge reasons ≥ 8 characters; real outcomes before their date show "Waiting".
Verified by `python3 tests/e2e/web_flow.py` (E1–E26) and 3 independent Toss-style UX reviews (0 blockers, average ≥ 85).
