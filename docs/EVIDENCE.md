# Evidence — why Decide First seals the founder's call before the AI speaks

## 1. Our own data: AI judge confidence vs. real outcomes (159 entries)
The author enters many competitions and, for each entry, kept the score an AI mock judge gave before submission. On 2026-12-02 we matched those scores against the real results of 159 entries (16 won, 14 passed a round, 127 were rejected, 2 selected; 157 usable).

| Score given before the result | Entries (won / not) | Mean score, won vs. not | AUC (95% interval) |
|---|---|---|---|
| AI mock judge (knew whose work it was) | 10 / 75 | 74.9 vs. 74.5 | **AUC 0.50** (0.36–0.63) |
| Blind AI judges (anonymised entry) | 10 / 51 | 77.9 vs. 72.8 | 0.68 (0.49–0.84) |

- AUC 0.50 means the AI's score separated winners from losers no better than a coin flip.
- 16 entries scored ≥ 85 by the AI mock judge; **0 of them won.**
- On the same 57 entries (9 won), blind scoring beat the non-blind mock score (0.67 vs. 0.43).

What we take from it: an AI that is told the framing tends to sound sure, and sounding sure is not accuracy. This matches published work on sycophancy ([Sharma et al., 2023, arXiv 2310.13548](https://arxiv.org/abs/2310.13548)) and on over-reliance on AI advice ([Buçinca et al., CSCW 2021, arXiv 2102.09692](https://arxiv.org/abs/2102.09692)).

What we do **not** take from it: this is one person's contest data, not startup decisions. It motivates the design; it is not evidence that Decide First works.

## Limits of this evidence
- **Selection bias.** Results exist only for entries we chose to submit, and only for contests that published results. Entries we dropped are invisible, so the AUC describes the submitted set, not all ideas.
- **Small samples.** 0 wins among 16 high-scored entries is a small sample: with n = 16 a true win rate up to 17% is still compatible (95% upper bound, rule of three). The 0 of 3 "stable" critiques in our free-tier runs (Responsible AI, limit 2) is smaller still: a true rate up to 63% is compatible. Wide intervals are shown next to every AUC above for the same reason.
- **Exploratory, not confirmatory.** The comparison was run after the results were known and was not pre-registered. Treat it as exploratory. No threshold in the app (the ≥3-of-4-frame rule, the 7-day loop, the "Too early to tell" cut at ~10 decisions) was changed after seeing these numbers; they were written in SPEC.md before the first real run.
- The raw per-entry table stays private (it names third-party contests and judges). The aggregate numbers above are the full extent of what we claim.
