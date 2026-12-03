# Free-tier run log — 2026-12-04 (KST)

Provider: Google AI Studio free tier, OpenAI-compatible endpoint `https://generativelanguage.googleapis.com/v1beta/openai`. Key supplied via env at run time, never stored in the repo. Cost: 0.

| Time (KST) | Model | Path | Result | Seconds |
|---|---|---|---|---|
| 06:46:07 | gemini-2.5-flash-lite | demo.js (single critique) | HTTP 404 "no longer available to new users" → offline critic answered (fallback worked, reason not printed) | 0.4 |
| 06:46:23 | gemini-3.5-flash-lite | demo.js (single critique) | critic = gemini-free, 4 challenges, no option / probability in text | 12 |
| 06:4x | gemini-3.5-flash-lite | 4-frame stability (before retry) | neutral frame TIMEOUT (20 s) → verdict insufficient → offline critic | 36.2 |
| 06:48:12 | gemini-3.5-flash-lite | 4-frame stability (per-frame retry, AC12) | 4/4 frames ok · verdict unstable · 16 challenges | 25.1 |
| 06:48:37 | same | same | 4/4 ok · unstable · 16 | 21.7 |
| 06:48:59 | same | same | 4/4 ok · unstable · 16 | 19.8 |

Findings
1. A frame timeout used to sink the whole stability check → fixed with one retry per frame (tests AC12, 37/37 pass).
2. Real model answers never reached the "≥3 of 4 frames" overlap in 3 runs → shown honestly as *unstable* brainstorm; see README limits.
3. Model names on free tiers change: gemini-2.5-flash-lite returned 404 for new users on this date.
