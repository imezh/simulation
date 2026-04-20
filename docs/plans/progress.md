# simulation-gui — Progress Checkpoint

**Saved:** 2026-04-20 (при /compact)
**Working dir:** `C:\Users\DB\simulation-gui` (bash: `/c/Users/DB/simulation-gui`)
**Branch:** `feature/mvp` (parent: `master`)
**Workflow:** executing `docs/plans/2026-04-20-simulation-gui-implementation.md` via superpowers:subagent-driven-development

## Statut задач (22 total)

| # | Task | Status |
|---|---|---|
| 1 | Vite + React + TS scaffold | ✅ DONE |
| 2 | Tailwind + shadcn + design tokens | ✅ DONE |
| 3 | App shell (sidebar + topbar + routes) | ✅ DONE |
| 4 | Synthetic applicant dataset generator | ✅ DONE |
| 5 | Workflow schema + DAG executor (18 nodes) | ✅ DONE (+ fix commit for zero-falsy + loose ==) |
| 6 | Metrics aggregation | 🟡 IN PROGRESS — implementer subagent `af7df287ce22f8f32` disconnected with API error. Need to redispatch. |
| 7 | Zustand stores (LocalStorage persist) | ⏳ pending |
| 8 | Pre-seeded canonical workflows (cc v2/v3, loan v1/v2, bnpl v1) | ⏳ pending |
| 9 | React Flow canvas + 18 custom node components | ⏳ pending |
| 10 | Edge labels + dynamic breadcrumb | ⏳ pending |
| 11 | Product switcher | ⏳ pending |
| 12 | Add-a-node panel + catalog | ⏳ pending |
| 13 | Node settings editors (per-type) | ⏳ pending |
| 14 | Fork + delete workflow actions | ⏳ pending |
| 15 | Run simulation modal | ⏳ pending |
| 16 | Results drawer + KPI Summary tab | ⏳ pending |
| 17 | Distributions / Per-segment / Reason codes / Raw tabs | ⏳ pending |
| 18 | Risk constants editor + impact preview | ⏳ pending |
| 19 | Simulations history + named constant sets | ⏳ pending |
| 20 | Experiments stub + Data page | ⏳ pending |
| 21 | CLAUDE.md + README + prettier + lint pass | ⏳ pending |
| 22 | Production build verification | ⏳ pending |

## TodoWrite task IDs (mapping)

- #10 Task 1 (completed)
- #9 Task 2 (completed)
- #8 Task 3 (completed)
- #7 Task 4 (completed)
- #11 Task 5 (completed)
- #12 Task 6 (in_progress) ← resume here
- #13 Task 7
- #14 Task 8
- #15 Task 9
- #16 Task 10
- #17 Task 11
- #18 Task 12
- #19 Task 13
- #20 Task 14
- #21 Task 15
- #22 Task 16
- #23 Task 17
- #24 Task 18
- #25 Task 19
- #26 Task 20
- #27 Task 21
- #28 Task 22

## Как продолжить

1. Проверь git-состояние: `cd /c/Users/DB/simulation-gui && git log --oneline feature/mvp`. Последний коммит должен быть `b2c0835 fix(engine): preserve 0 in assigned_limit/apr, use loose eq for ==/!=`.
2. Запусти тесты: `cd /c/Users/DB/simulation-gui && npm run test`. Должно быть 8/8 pass.
3. **Re-dispatch Task 6 implementer** — используй полный промт из плана, секция «Task 6: Metrics aggregation». Target model: `executor` (Sonnet). Он должен:
   - Написать `src/engine/metrics.test.ts` с 5 тестами (aggregate: approval_rate, bad_rate на approved-когорте, handles empty approved; gini: ≈0 на uninformative, >0.5 на ranked).
   - Убедиться что тесты падают (модуль не существует).
   - Написать `src/engine/metrics.ts` с `aggregate()` и `gini()` (см. план Task 6).
   - Запустить тесты → 13/13 pass (prev 8 + 5 new).
   - `npm run build` exit 0.
   - Commit: `feat(engine): aggregate metrics + gini`.
4. Spec-review + code-quality-review Task 6 (two-stage). Apply минорные фиксы inline если нужны.
5. Mark Task 6 (#12) completed в TodoWrite, move to Task 7 (#13).

## Workflow pattern (напоминание)

Для каждой задачи:
1. `TaskUpdate` → in_progress
2. `Agent` (subagent_type=executor для impl tasks) с полным текстом плана
3. `Agent` (general-purpose) для spec-compliance review — быстрый check
4. `Agent` (code-reviewer) для code-quality review
5. Если minor фиксы рекомендованы — применить inline, мелкий commit.
6. `TaskUpdate` → completed
7. Кратко отчитаться пользователю

## Контекст проекта

- **Demo level** (вариант A из брейншторма): красивый UI + mocks бэкенда, LocalStorage persist, client-only.
- **Main focus:** workflow builder (A) + risk-constants tuning (C secondary).
- **Audience:** bank risk team — dense terminology, но **Taktile-style light UI** (не Bloomberg).
- **Stack:** React 18 + TS strict + Vite 5 + React Flow (xyflow) + Tailwind + shadcn/ui + Zustand + Recharts + Vitest.
- **Products:** Credit Card + Unsecured Loan + BNPL (все три с product switcher).
- **Design tokens:** canvas `#F7F8FB`, primary `#5B4FE0`, 5 pastel category colors, Inter + JetBrains Mono.
- **Engine:** pure TS — no React/DOM/store imports. Under `src/engine/`.

## Важные детали из reviews прошлых тасков

- Task 5 fix коммит: заменил `|| undefined` на `Number.isFinite(...)` для `assigned_limit/apr` (чтобы 0 не сбрасывался в undefined), и `===`/`!==` на `==`/`!=` в `decision_table.ts` и `policy_rule.ts` (for loose equality tolerance к mixed string/number из JSON config).
- React Router installed at v7 (unpinned), works with Vite 5 OK.
- `@types/react@19` resolved (not 18) — OK, forward-compatible.
- Google Fonts loaded via `@import` in globals.css — render-blocking, acceptable for demo.
- Build size after Task 5: 270KB JS / 86KB gzip.
