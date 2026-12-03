# UI flow v1 — one task per screen

Entry → list → step screens → back to list. No dead ends: every step screen has a top bar with "← Decisions".

```
index (decisions) ─┬─ new (write the decision) → commit (seal your call) → challenge ×N (accept/reject one) → final (keep or change) → done (come back on date)
                   ├─ practice (pick a solved question) → commit → … → outcome (reveal) → report
                   ├─ outcome (record what happened) → report
                   ├─ report (calibration, real vs replay)
                   └─ settings (optional free-tier key)
```

| 화면 | 과업 수 | 과업 | 대안안(구성도) | 채택 |
|---|---|---|---|---|
| index.html 결정 목록 | 1 | 이어 할 결정 하나 고르기(행마다 다음 단계 하나) | 목록+리포트 같은 화면 → 목록 / report 분리 | 쪼개기: 리포트는 별도 화면, 목록엔 한 줄 링크만 |
| new.html 결정 적기 | 1 | 질문·선택지·결과 날짜 입력 | 질문 → 선택지 → 날짜 3스텝 | 유지: 세 칸이 한 문장(무엇을, 어느 쪽, 언제)이라 한 화면이 더 빠름 |
| commit.html 내 판단 봉인 | 2 | 선택지 고르기 + 확률·이유 적기 | 선택 → 확률·이유 → 봉인 스텝 | 유지: 봉인 전 세 값을 한눈에 보여야 「AI보다 먼저」가 성립, 스크롤 없이 390에 들어감 |
| challenge.html 반박 1개 판정 | 1 | 반박 하나에 받아들임/아니요 + 한 줄 이유 | 반박 전부 한 화면 → 반박 1개씩 스텝(n/N) | 스텝: 한 화면 반박 1개 |
| final.html 최종 판단 | 1 | 유지 또는 변경 + 확률 | 최종 + 완료 한 화면 → final → done | 쪼개기: 완료는 done 화면 |
| done.html 완료 | 1 | 결과 날짜 확인 후 목록으로 | 없음 | 유지: 완료 확인 1행동 |
| outcome.html 결과 기록 | 1 | 실제 결과 고르기(연습은 공개 결과 보기) | 없음 | 유지: 1행동 |
| practice.html 연습 문제 | 1 | 이미 결과가 난 공개 질문 하나 고르기 | 없음 | 유지: 1행동 |
| report.html 보정 리포트 | 1 | 내 판단 vs AI 뒤 판단 비교 읽기(실제·연습 분리) | 없음 | 유지: 읽기 전용 |
| settings.html 무료 키 | 1 | 무료 키 연결 또는 오프라인 유지 | 없음 | 유지: 선택 사항 1폼 |
