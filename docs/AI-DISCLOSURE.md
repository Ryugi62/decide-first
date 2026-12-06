# AI Disclosure Statement — Decide First

Required by the challenge rules. Everything AI did in building and running this project is listed here.

## At runtime (what judges and users run)
| Model | Provider / plan | Role | When it runs | Tokens per run (estimate) |
|---|---|---|---|---|
| none (offline checklist critic) | — | default critic, fixed checklist, no reasoning | when no key is set | 0 |
| `gemini-3.5-flash-lite` | Google AI Studio, **free tier** (OpenAI-compatible endpoint) | critic: strongest case against the founder's sealed call | optional, only after checkpoint 1 | single critique ≈ 145 input + ≤ 400 output ≈ **≤ 545 tokens**; 4-frame check ≈ 4 × (≈ 157 input + ≤ 400 output) ≈ **≤ 2,230 tokens per decision** |
| any OpenAI-compatible free model (e.g. Groq `llama-3.1-8b-instant`, OpenRouter `:free`, local Ollama) | founder's own free key or local model | same critic role | optional | same shape; **not yet run by us** |

How the estimate was made: the real prompt for a sample decision is 571 characters (single) and 601–633 characters per frame (4 frames), ≈ 4 characters per token; output is capped at `max_tokens: 400`. Rate limits are set by the provider's free tier; in our 6 logged calls on 2026-12-04 we saw no 429 (log: `docs/free-tier-run-2026-12-04.md`). Paid models: **none**, ever. The repository contains no API key.

What the model is not allowed to do: recommend an option, output a probability, or praise the founder. It never sees the founder's probability.

## While building
| Tool | Plan | Used for | Human decision kept |
|---|---|---|---|
| Claude Code (Anthropic) | the author's existing subscription — no cost to users or judges | AI-assisted coding, test writing, documentation drafts | the team chose the problem, the rules (lock, checkpoints, stability threshold), and reviewed every change through tests |
| Claude subagents (independent reviewers) | same | UX reviews of screen captures, red-team critique of the plan | findings accepted or rejected by the team, with reasons |

All code was written during the submission period (first commit 2026-12-04). No third-party libraries; Node.js built-ins only.
