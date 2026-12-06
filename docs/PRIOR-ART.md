# Prior art — what already exists, searched before we claim anything new

Searched 2026-12-06. Four kinds of source: patents, research, products, and other entries in this challenge. Anything found is named below and in the README comparison table. "Not found" is only written where a search string is recorded.

## Pieces of "what only Decide First does"
| # | Piece | Closest prior art found | What is left for us |
|---|---|---|---|
| P1 | Founder's probability is sealed **before** the AI is shown | Patent US20240177855A1 (clinician enters own predicted probabilities, AI probabilities shown alongside); Buçinca et al. 2021 cognitive forcing (decision withheld until the person engages) | Not new on its own. We apply it to founders' weekly decisions and lock the critique physically (AC1) |
| P2 | The AI never sees that probability and may only argue **against** the chosen option, never recommend | Not found in the patents below; AI pre-mortem prompts argue against a plan but see everything | The hidden-number rule plus a tested "no recommendation, no probability" prompt (AC5) |
| P3 | Each AI challenge must be accepted or rejected with a reason, and that is scored | Not found (search strings below) | Accept/reject is a human checkpoint (AC3–AC4) and feeds the report |
| P4 | Calibration of committed vs. final call (did the critique help?) by Brier score | Patents US11941239B2 (collaborative forecasting with Brier scoring and calibration), US7880741B2 (proper scoring rules for user estimates); Fatebook, Good Judgment Project | Brier itself is standard. Our report splits committed vs. final call to measure the critique's effect |
| P5 | Same question asked under 4 frames; only challenges raised in ≥3 count | Not found as a founder tool; framing effects are well studied | The stability label (stable / unstable brainstorm) shown to the founder (AC10) |

## Patents
| Patent | What it covers | Relation |
|---|---|---|
| [US20240177855A1](https://patents.google.com/patent/US20240177855A1/en) | AI-assisted diagnosis decision support; the care provider enters own predicted probabilities, AI predictions shown alongside | Closest to P1. Different domain; does not hide the human number from the AI or require accept/reject per challenge |
| [US11941239B2](https://patents.google.com/patent/US11941239B2/en) | Collaborative forecasting; Brier score per user; calibration of expressed probabilities from past forecasts | Closest to P4 |
| [US7880741B2](https://patents.google.com/patent/US7880741B2/en) | User interface for expressing forecast estimates with proper scoring rules | P4 background |
| [US20020107824A1](https://patents.google.com/patent/US20020107824) | Decision-making system that names anchoring / primacy effects | Background for why the human goes first |
| [CN113614757A](https://patents.google.com/patent/CN113614757A/zh) | Human-machine hybrid forecasting, Brier-weighted | P4 background |

Search strings (Google Patents, 2026-12-06):
1. `decision support user enters own prediction before AI recommendation is displayed anchoring`
2. `forecasting calibration Brier score user commits probability before receiving machine critique`

Neither returned a patent describing the full sequence P1 + P2 + P3 (commit, hidden-number adversarial critique, scored accept/reject). This is a two-query search, not a legal freedom-to-operate opinion.

## Research
- [Sharma et al., "Towards Understanding Sycophancy in Language Models", arXiv 2310.13548](https://arxiv.org/abs/2310.13548) — assistants tend to agree with the user's stated view. Reason for P2.
- [Buçinca, Malaya, Gajos, "To Trust or to Think", CSCW 2021, arXiv 2102.09692](https://arxiv.org/abs/2102.09692) — cognitive forcing functions reduce over-reliance on AI, but people disliked them. Reason for P1, and a known UX cost we accept.
- [Good Judgment Project practices](https://aiimpacts.org/evidence-on-good-forecasting-practices-from-the-good-judgment-project/) — calibration training improves Brier scores. Reason for P4.

## Products
Fatebook, Reckon, Addiem, Decision Log, asking ChatGPT directly, and AI pre-mortem prompts — compared row by row in the README ("How it differs").

## Other entries in this challenge
A public team-finding post describes an assumption-checking assistant for founders ([FounderLens forum post](https://ai-agents-founders-hetic-26.devpost.com/forum_topics/45855-looking-for-1-3-student-teammates-founderlens-ai-hetic-2026)). That direction finds assumptions and lets the human approve them. Decide First takes the other axis: it does not trust the AI's verdict at all and measures whether the founder's own call got better.
