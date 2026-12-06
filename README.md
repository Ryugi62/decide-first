# Decide First — for founders: the AI stays locked until you've made your own call, and a Brier score shows whether it helped

**Critical thinking by design for founders: keeping human creativity and critical thinking at the heart of innovation.**

> *"AI should not think for founders. It should free them to think better."* — challenge brief, AI Agents for Founders Challenge (HETIC 2026)

**The problem:** founders now ask an AI before they decide, and AI assistants tend to agree with the framing they are given ([Sharma et al., 2023, arXiv 2310.13548](https://arxiv.org/abs/2310.13548)). In our own record of 159 competition entries, an AI judge's confident scores separated winners from losers no better than a coin flip (AUC 0.50; 16 entries scored ≥ 85, 0 won — [docs/EVIDENCE.md](docs/EVIDENCE.md)). **Decide First** keeps critical thinking with the founder: two human checkpoints that cannot be skipped (seal your own call, then accept or reject every AI challenge), and time saved is measured per decision rather than assumed. How each judging criterion is answered: [docs/JUDGING-MAP.md](docs/JUDGING-MAP.md).

## Try it now
**Live demo (no account, no key, cost 0): https://ryugi62.github.io/decide-first/** — write a decision, seal your own probability, then see the critique unlock. Data stays in your browser.

| Checkpoint 1 — seal your own call first | Checkpoint 2 — answer every challenge |
|---|---|
| ![Commit screen: option, 70% slider, reason, then "Seal my call and open the AI"](docs/live-2-checkpoint1-commit.png) | ![Challenge 1 of 5: "Does this change your thinking?" with a required one-line reason](docs/live-3-checkpoint2-challenge.png) |

**Status: v1.8 (2026-12-06).** Domain + critic agent + stability check + calibration report + a 10-screen web UI (no build step). 50 unit tests + 37 browser checks, all offline. **Real-user measurements: 0 so far** — the Time-Saved Report and override log are structured but not yet filled; nothing below claims numbers we have not measured.

Submission documents: [Judging map](docs/JUDGING-MAP.md) · [Architecture](docs/ARCHITECTURE.md) · [AI Disclosure](docs/AI-DISCLOSURE.md) · [Human Judgment](docs/HUMAN-JUDGMENT.md) · [Responsible AI](docs/RESPONSIBLE-AI.md) · [Time-Saved Report](docs/TIME-SAVED-REPORT.md) · [Evidence](docs/EVIDENCE.md) · [Prior art](docs/PRIOR-ART.md)

## The problem
When a founder asks an AI "should we launch the paid tier?" before deciding, the AI tends to agree with whatever framing it is given, and the founder's own reasoning never gets written down — so it can never be checked against what actually happened.

## What it does (one business task: preparing and reviewing a weekly product decision)
1. **Commit first** — write the decision, the option you pick, your probability (1–99%) and at least one reason. It is sealed and cannot be edited.
2. **Critique unlocks** — only now does the critic agent run. It sees your option and reasons but **not your probability**, and is instructed to give the strongest case *against* your call — never a recommendation.
3. **Human checkpoint** — you must accept or reject every challenge with a one-line reason before you can finalize.
4. **Final call** — keep or flip your decision. Flips are logged.
5. **Short loop** — decisions must resolve within 7 days, so you see outcomes during the challenge, not in months.
6. **Calibration report** — Brier score of your committed call vs. your final call (did the critique help you?), flip rate, accepted / rejected challenges, minutes per decision. **Real decisions and replayed practice questions are always reported separately.**

## Run it (no account, no key, cost 0)
```bash
python3 -m http.server 8000 --bind 127.0.0.1   # then open http://127.0.0.1:8000/web/ (offline critic by default)
node src/infrastructure/demo.js   # one decision through the whole loop in the terminal
npm test                          # 50 unit tests: lock, immutability, checkpoints, retry/fallback, Brier, layering, documents
python3 tests/e2e/web_flow.py     # 37 browser checks (needs Playwright): lock, % with no default, back button, report
```
In the web app, **Settings** lets you plug in an optional free-tier model; without it the offline checklist critic answers (no AI call, cost 0).
Optional free-tier critic (OpenAI-compatible: Groq, OpenRouter `:free` models, local Ollama):
```bash
# Verified 2026-12-04 on the Google AI Studio free tier (log: docs/free-tier-run-2026-12-04.md)
DF_API_KEY=... DF_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai DF_MODEL=gemini-3.5-flash-lite node src/infrastructure/demo.js
# Same shape for Groq: DF_BASE_URL=https://api.groq.com/openai/v1 DF_MODEL=llama-3.1-8b-instant (not yet run by us)
```
**Stability check:** the same critic is asked under 4 frames (neutral, investor, customer, operator). Only challenges raised in ≥3 frames count as stable; if none is, the critique is labelled *unstable* and shown as brainstorm, never as evidence.

**Replay set:** `data/replay-questions.json` — 10 already-resolved public questions (sources listed) to practice calibration before your own decisions resolve. Always reported as `replay`.

If the provider returns 429 / 5xx / times out it is retried once (also per frame in the stability check), then the next provider, then the offline critic answers. The run records which critic answered.

## How it differs from what exists
| Tool | What it does | What Decide First adds |
|---|---|---|
| [Asking ChatGPT directly](https://chatgpt.com) | Fast answers, agrees with your framing | Your call is sealed first, so you can measure whether the AI made you better or just more confident |
| [Fatebook](https://www.lesswrong.com/posts/yS3d46m23wRKDQobt) | Prediction tracking, Brier scores, calibration chart | AI critique gated behind your sealed call; each challenge must be accepted or rejected |
| [Reckon](https://apps.apple.com/app/id6762766246) | Probabilities with review dates | Critique-vs-commitment delta: did the AI change your call, and was the change right? |
| [Addiem](https://www.producthunt.com/p/addiem) | Founders freeze probability and reasons before outcomes | An adversarial critic that never sees your number and never recommends |
| [Decision Log](https://apps.apple.com/app/id6754412756) | Decision journal with later review | The review is scored (Brier, flips) and short-loop (≤7 days), not free text |
| [Good Judgment Project training](https://aiimpacts.org/evidence-on-good-forecasting-practices-from-the-good-judgment-project/) | Forecasting training, reported 6–11% Brier improvement | Applied to a founder's own weekly decisions, with an AI critic as the sparring partner |
| [Patent US20240177855A1](https://patents.google.com/patent/US20240177855A1/en) | Clinician enters own probabilities, AI probabilities shown alongside | The AI never sees the founder's number, may only argue against it, and each challenge is accepted or rejected and scored |
| [Cognitive forcing (Buçinca et al., 2021)](https://arxiv.org/abs/2102.09692) | Research: making people think before seeing AI advice reduces over-reliance | Built into a founder's weekly decision loop, with the effect measured per founder (committed vs. final Brier) |
| [AI pre-mortem prompt](https://linas.substack.com/p/ai-pre-mortem-claude-skill) | AI imagines how a plan fails | The pre-mortem cannot run until you have committed, and the founder's accept/reject is part of the score |

**What only Decide First does:** the AI critique is physically locked until the founder's probability is sealed, the AI never sees that number, and every challenge's accept/reject is fed into the calibration score — so the report answers "did the AI make me better, or just more sure?"

## Business model (hypothesis — 0 paying customers, not validated)
- **Free** for individual founders: runs in the browser with the offline critic or the founder's own free-tier key. Cost to us per user: 0.
- **Paid payer = incubators and accelerators running founder cohorts.** Price hypothesis: **€9 per founder per month**, billed per cohort (e.g. 20 founders × 3 months = €540), for a cohort view of calibration and flip rates (no decision text shared without consent).
- Validation plan: ask 3 cohort programmes in writing whether they would pay this for one cohort; report the answers as they come, including "no".

## Architecture
Diagram and failure paths: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
`src/domain` (pure rules, no clock / I/O) ← `src/application` (use case: request critique with retry / fallback) ← `src/adapters` (free-tier HTTP critic, offline critic) ← `src/infrastructure` (demo runner). Enforced by `tests/architecture.test.js`.

## Responsible AI
Full list of limits: [docs/RESPONSIBLE-AI.md](docs/RESPONSIBLE-AI.md). Short version:
- The AI never outputs an option or a probability; the prompt forbids it (tested).
- Replay data is labelled `source: replay` and never merged into real-user numbers.
- No paid models at runtime; works fully offline.
- Measured on the free tier (2026-12-04): one critique ≈ 12 s; the 4-frame check takes 20–36 s. In 3 real runs no challenge was shared by ≥3 frames, so every critique was labelled *unstable* (brainstorm).

## Time saved
**Time saved per decision** = minutes a founder spends on the same weekly product decision done by hand (notes + asking a chatbot + a later review meeting) minus minutes spent in Decide First (created → finalized, plus outcome review), measured on the same kind of decision.

Measured human runs so far: 0. Report: [docs/TIME-SAVED-REPORT.md](docs/TIME-SAVED-REPORT.md).

## Build window
Built from scratch during the submission period (first commit 2026-12-04). No pre-existing code from earlier prototypes is reused; no third-party libraries (Node.js built-ins only).

## AI disclosure
Built with AI-assisted coding (Claude Code) — declared per challenge rules. Runtime: free-tier or open-weight models only, or none. Full statement with token estimates: [docs/AI-DISCLOSURE.md](docs/AI-DISCLOSURE.md).

## License
MIT
