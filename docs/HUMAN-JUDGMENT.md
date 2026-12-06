# Human Judgment by Design — Decide First

The founder decides. The agent can only argue. Two checkpoints make that order physical. Each one **cannot be skipped** — not in code, not in the web app, not in the terminal demo.

## Checkpoint 1 — Commit first (before any AI output exists)
- The founder writes the decision, picks an option, sets a probability (1–99 %) and gives at least one reason. Sealing stamps it with a time and makes it immutable.
- The probability slider starts at **?%** — there is no pre-filled number to anchor on. Switching the option clears it.
- Enforced: `requestCritique` on an unsealed decision throws `COMMITMENT_REQUIRED` and no model is called (unit test AC1). Opening the critique screen before sealing redirects back (browser check E3). Editing a sealed call throws `COMMITMENT_SEALED` (AC2).

![Checkpoint 1 on the live demo](live-2-checkpoint1-commit.png)

## Checkpoint 2 — Accept or reject every challenge
- Each challenge is shown one at a time. The founder must accept or reject it with a reason of at least 8 characters ("ok" is refused — browser check E5c).
- Enforced: `finalize` with any unreviewed challenge throws `UNREVIEWED_CHALLENGES` (unit tests AC3/AC4).
- If the 4-frame stability check finds no challenge shared by ≥3 frames, the screen says the critique is **unstable** and is brainstorm, not evidence — the founder is not told the AI "found" something it only said once.

![Checkpoint 2 on the live demo](live-3-checkpoint2-challenge.png)

## The final call stays human
- The final probability is not pre-filled from the sealed call (E6c). A different option is described, never commanded (E23b).
- If the founder flips, the done screen shows the sealed → final change (E7, E24). Flips are logged and scored.

## How we know whether the AI helped
The report compares the Brier score of the **sealed** call with the **final** call once the outcome is in. If the critique made the founder more confident but not more accurate, the report shows it. Real decisions and practice (replay) questions are always reported apart (AC8, E10).

## Override log
| Measure | Count so far | Where it comes from |
|---|---|---|
| Real decisions by people outside the team | 0 — **not yet measured** | will be exported from the app's report |
| Challenges rejected by the founder | 0 real — **not yet measured** | same |
| Final calls flipped against the sealed call | 0 real — **not yet measured** | same |

These rows stay at 0 until real users have used the app. We do not fill them with our own test runs.
