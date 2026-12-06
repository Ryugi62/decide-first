# Time-Saved Report — Decide First

## Task
**Preparing and reviewing a weekly product decision** (e.g. "Launch the paid tier this week?"): gathering the strongest counter-arguments, recording the call, and reviewing it when the outcome is known.

## Definition
**Time saved per decision** = minutes a founder spends on the same weekly product decision done by hand (notes + asking a chatbot + a later review meeting) minus minutes spent in Decide First (created → finalized, plus outcome review), measured on the same kind of decision.

## Before (manual baseline)
| Step | How it is done today | Minutes |
|---|---|---|
| Gather counter-arguments | ask a chatbot or a co-founder | not yet measured |
| Record the call and why | notes doc, often skipped | not yet measured |
| Review after the outcome | re-discussion in the next meeting | not yet measured |

## After (with Decide First)
| Step | What the app does | Minutes |
|---|---|---|
| Commit first | sealed call, ?% slider, reasons | logged by the app (`minutes per decision`, AC9) — not yet measured with real users |
| Critique | 4 framed critiques; measured model latency 20–36 s per 4-frame check, 12 s single (free tier, 2026-12-04) | machine time measured; human time not yet measured |
| Review challenges + final call | accept / reject each with a reason | not yet measured |
| Outcome review | one screen, report updates | not yet measured |

## What is measured so far
- Model latency only (see `docs/free-tier-run-2026-12-04.md`).
- Human minutes: **0 measured runs.** The app already records created → finalized minutes per decision, so each real run fills this table without extra work.

## Where time is expected to be saved (hypothesis, not a claim)
The saving we expect is not in the first decision — writing first takes longer than asking a chatbot. It is in the review: a decision whose reasons and probability were sealed does not need to be reconstructed and re-argued later. Until measured, we report this as a hypothesis.
