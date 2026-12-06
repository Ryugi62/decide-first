# Responsible AI — Decide First

## Why this exists (motivation, not proof)
In the author's own record of 159 competition entries, AI mock-judge scores did not separate winners from the rest (AUC 0.50, 95% interval 0.36–0.63; 16 entries scored ≥ 85 by the AI judge, 0 won). The AI sounded sure; the outcome disagreed. That is one person's data in a different domain (contest scoring, not startup decisions), so we use it only as the reason we built a tool that records the human call before the AI speaks — not as evidence that the tool works.

## Design choices
- The AI never recommends an option and never outputs a probability (prompt rule, unit test AC5).
- The AI never sees the founder's probability, so it cannot simply agree with it.
- A challenge counts as stable only if it appears under ≥3 of 4 frames; otherwise it is labelled brainstorm.
- No paid model at runtime; with no key the app runs fully offline with a fixed checklist critic.
- Data stays in the founder's browser. No account, no server, no analytics.
- Practice (replay) questions are always labelled `replay` and never merged with real decisions.

## Limits
1. **No real-user results yet.** Every count in the Human Judgment override log is 0 until people outside the team use it. Nothing in this repository claims a measured time saving.
2. **Stable challenges are rare.** In 3 real free-tier runs (2026-12-04) no challenge reached the ≥3-of-4-frame overlap, so every critique was labelled unstable. The overlap rule is word-based; model sentences differ per frame. Treat "stable" as uncommon.
3. **The offline critic is a fixed checklist,** not reasoning. It keeps the loop usable at cost 0 but adds no new facts.
4. **Calibration needs volume.** Brier scores mean little under ~10 resolved decisions; the report says "Too early to tell" until then.
5. **This tool cannot predict outcomes either.** It measures whether the founder's call got better after the critique; it does not know the right answer, and the motivating data above shows AI confidence is not accuracy.
6. **Short loop only.** Decisions must resolve within 7 days so outcomes arrive during use. Long-horizon decisions (fundraising, hiring) are out of scope for now.
7. **Free-tier models change.** `gemini-2.5-flash-lite` returned 404 for new users on 2026-12-04; model names in the docs may need updating.
8. **Framing bias remains.** The critic argues against the founder's chosen option, which can over-weight downside. Checkpoint 2 exists so the founder can reject weak challenges with a reason.
9. **The motivating data is exploratory and selection-biased.** The 159-entry comparison was run after results were known and covers only entries we submitted; small-sample intervals are in [Evidence](EVIDENCE.md).

## Privacy and secrets
API keys are entered by the user, stored only in their browser, and never committed. Unit test DOC7 fails if a key pattern appears in the documents.
