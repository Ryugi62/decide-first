# Decide First — the AI stays locked until you've made your own call

> *"AI should not think for founders. It should free them to think better."* — challenge brief, AI Agents for Founders Challenge (HETIC 2026)

**Status: v1.5 (2026-12-04).** Domain + critic agent + stability check + calibration report + a 10-screen web UI (no build step, data stays in your browser). 35 unit tests + 37 browser end-to-end checks, all offline. Real-user measurements and the Time-Saved Report are not done yet — nothing below claims numbers we have not measured.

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
npm test                          # 37 tests: lock, immutability, checkpoints, retry/fallback, Brier, layering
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
| [Fatebook](https://fatebook.io) | Prediction tracking, Brier scores | AI critique gated behind your sealed call; each challenge must be accepted / rejected |
| [Reckon](https://apps.apple.com/app/id6762766246) | Probabilities with review dates | Critique-vs-commitment delta: did the AI change your call, and was the change right? |
| [Addiem](https://www.producthunt.com/p/addiem) | Founders freeze probability and reasons before outcomes | Adversarial critic that never sees your number and never recommends |
| Asking ChatGPT directly | Fast answers | Your judgment is recorded first, so you can measure whether the AI made you better or just more confident |

## Architecture
`src/domain` (pure rules, no clock / I/O) ← `src/application` (use case: request critique with retry / fallback) ← `src/adapters` (free-tier HTTP critic, offline critic) ← `src/infrastructure` (demo runner). Enforced by `tests/architecture.test.js`.

## Responsible AI (v0.2)
- The AI never outputs an option or a probability; the prompt forbids it (tested).
- Replay data is labelled `source: replay` and never merged into real-user numbers.
- No paid models at runtime; works fully offline.
- Limits: the offline critic is a fixed checklist, not reasoning; calibration needs ≥10 resolved decisions before the numbers mean much.
- Measured on the free tier (2026-12-04, 4 runs): one critique ≈ 12 s; the 4-frame check takes 20–36 s. Before per-frame retry, 1 of 4 frames timed out and the whole check fell back to the offline critic; after it, 12/12 frames answered in 3 runs.
- In those 3 real runs no challenge was shared by ≥3 frames, so every critique was labelled *unstable* (brainstorm). The overlap rule is word-based and model sentences differ per frame — treat "stable" as rare, not as the normal case.

## Build window
Built from scratch during the submission period (first commit 2026-12-04). No pre-existing code from earlier prototypes is reused; no third-party libraries (Node.js built-ins only).

## AI disclosure
Built with AI-assisted coding (Claude Code) — declared per challenge rules. Runtime: free-tier or open-weight models only, or none.

## License
MIT
