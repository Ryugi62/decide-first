# Architecture — Decide First

One business task: **preparing and reviewing a weekly product decision.** The agent never decides; it only argues against a call the founder has already sealed.

```mermaid
flowchart TD
    F([Founder]) -->|question, options, own call, probability, reasons| C1
    C1["Human checkpoint 1 — Commit first<br/>sealCommitment(): sealed, immutable"]
    C1 -->|unlock: COMMITMENT_REQUIRED passes| CR
    subgraph Agent["Critic agent (application layer)"]
      CR["requestStableCritique()<br/>same question under 4 frames:<br/>neutral · investor · customer · operator"]
      CR --> P1["Free-tier model #1<br/>(OpenAI-compatible HTTP)"]
      P1 -->|429 / 5xx / timeout: retry once| P1
      P1 -->|still failing: fallback| P2["Free-tier model #2 (optional)"]
      P2 -->|still failing: fallback| OFF["Offline checklist critic<br/>(no AI call, cost 0)"]
      CR --> ST{"Challenge raised in ≥3 of 4 frames?"}
      ST -->|yes| STABLE["stable → shown as evidence"]
      ST -->|no| UNST["unstable → shown as brainstorm only"]
    end
    STABLE --> C2
    UNST --> C2
    C2["Human checkpoint 2 — Accept / reject every challenge<br/>with a one-line reason (≥8 chars)<br/>finalize() blocked: UNREVIEWED_CHALLENGES"]
    C2 --> FIN["Final call — keep or flip (flips logged)"]
    FIN --> OUT["Outcome entered at resolve-by (≤7 days)"]
    OUT --> REP["Calibration report<br/>Brier committed vs final · flip rate · minutes per decision<br/>real and replay always separate"]
    REP --> F
```

What the critic sees: question, options, the chosen option and the reasons. **Never the founder's probability.** It is told to give the strongest case against and never to recommend or give a probability (prompt rule, tested in AC5).

## Layers (Clean Architecture, enforced by `tests/architecture.test.js`)
| Layer | Files | May import |
|---|---|---|
| domain | `src/domain/decision.js`, `calibration.js`, `criticPrompt.js`, `stability.js` | domain only — no clock, no I/O |
| application | `src/application/requestCritique.js`, `requestStableCritique.js`, `flow.js` | domain |
| adapters | `src/adapters/httpCritic.js` (free-tier HTTP), `offlineCritic.js`, `localStore.js` (browser storage) | application, domain |
| infrastructure | `src/infrastructure/demo.js`, `web/` (static pages, no build step) | everything |

## Where the data lives
In the founder's own browser (`localStorage`). No server, no account. An optional API key entered in Settings stays in that browser and is sent only to the provider the founder chose.

## Failure paths (all covered by unit tests)
| Failure | What happens | Test |
|---|---|---|
| Critique asked before sealing | `COMMITMENT_REQUIRED`, no model is called | AC1 |
| Provider returns 429 / 5xx / timeout | retried once, then the next provider, then the offline critic; the decision records which critic answered | AC6, AC12 |
| One of 4 frames times out | that frame alone is retried once | AC12 |
| 401 (bad key) | not retried, falls back | AC12 |
| No key at all | offline critic answers with ≥3 challenges, cost 0 | AC7 |
