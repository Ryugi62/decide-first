# Judging map — where each criterion is answered

Criteria and weights as published on the challenge page (https://ai-agents-founders-hetic-26.devpost.com/ and /rules, read 2026-11-21).

| Criterion (weight) | Where it is answered | What a judge can check without us |
|---|---|---|
| **Business value & time saved (25%)** — largest weight | [Time-Saved Report](TIME-SAVED-REPORT.md): one named task, the metric definition, manual baseline vs. app, expected-effect formula with a negative low case; README "Business model" | The app logs created → finalized minutes per decision (AC9, unit-tested). Human minutes measured so far: 0, stated as such |
| **Human judgment by design (20%)** | [Human Judgment](HUMAN-JUDGMENT.md): checkpoint 1 (seal your own call) and checkpoint 2 (accept / reject every challenge with a reason), both impossible to skip | Live demo: open `web/challenge.html` before sealing — it sends you back to the commit screen (browser check E3; unit test AC1 `COMMITMENT_REQUIRED`) |
| **Agent design & reliability (20%)** | [Architecture](ARCHITECTURE.md): critic agent, 4-frame stability check, retry → next provider → offline critic | `npm test` (AC6, AC10, AC12); free-tier run log `free-tier-run-2026-12-04.md` |
| **Frugality & accessibility (15%)** | README "Run it": no account, no key, cost 0, runs offline; optional free-tier model only | Live demo works with no key; [AI Disclosure](AI-DISCLOSURE.md) token estimates |
| **User experience (10%)** | 10-screen web UI, one decision end to end; [UI flow](ui-flow.md) | Live demo https://ryugi62.github.io/decide-first/ — type your own decision on the first screen |
| **Documentation & responsible AI (10%)** | [Responsible AI](RESPONSIBLE-AI.md) (limits), [Evidence](EVIDENCE.md) (motivating data and its limits), [Prior art](PRIOR-ART.md) | Unit tests DOC1–DOC10 keep numbers in the documents equal to the code |

## Words from the brief we answer directly
| Quoted from the organiser | Source (checked) | Where we answer it |
|---|---|---|
| "AI should not think for founders. It should free them to think better." | Challenge overview, https://ai-agents-founders-hetic-26.devpost.com/ (read 2026-10-27) | README opening; the AI may never recommend or give a probability (AC5) |
| "…keeping human creativity and critical thinking at the heart of innovation." | Welcome update, https://ai-agents-founders-hetic-26.devpost.com/updates/47466-welcome-to-the-ai-agents-for-founders-challenge (2026-11-04) | README subtitle |
| "Every agent must run on AI models that any participant can use for free: open-weight models or free tiers." | Challenge overview (read 2026-11-21) | Offline critic by default; free-tier critic optional; no paid model at runtime |
| "AI-assisted building … is allowed, but must be declared." | Challenge overview (read 2026-11-21) | [AI Disclosure](AI-DISCLOSURE.md) |

## The problem we chose, and the one we did not
The organiser's own problem is founders' judgment: AI that thinks *for* them. Several entries help founders find and check assumptions with AI (see [Prior art](PRIOR-ART.md), "Other entries"). We deliberately took the other axis — we do not trust the AI's verdict and instead measure whether the founder's own call improved.
