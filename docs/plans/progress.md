# simulation-gui — Progress Checkpoint

**Saved:** 2026-04-20
**Working dir:** `C:\Users\DB\simulation-gui`
**Branch:** `feature/mvp`
**Workflow:** executing `docs/plans/2026-04-20-simulation-gui-implementation.md` via superpowers:subagent-driven-development

## Статус задач (22 total)

| # | Task | Status |
|---|---|---|
| 1 | Vite + React + TS scaffold | ✅ DONE |
| 2 | Tailwind + shadcn + design tokens | ✅ DONE |
| 3 | App shell (sidebar + topbar + routes) | ✅ DONE |
| 4 | Synthetic applicant dataset generator | ✅ DONE |
| 5 | Workflow schema + DAG executor (18 nodes) | ✅ DONE |
| 6 | Metrics aggregation | ✅ DONE |
| 7 | Zustand stores (LocalStorage persist) | ✅ DONE |
| 8 | Pre-seeded canonical workflows (cc v2/v3, loan v1/v2, bnpl v1) | ✅ DONE (+ E-band & bnpl zero-limit fixes) |
| 9 | React Flow canvas + 18 custom node components | ✅ DONE (+ useMemo perf fix) |
| 10 | Edge labels + dynamic breadcrumb | ✅ DONE |
| 11 | Product switcher | ✅ DONE |
| 12 | Add-a-node panel + catalog | ✅ DONE (+ stale-closure & deep-clone fixes) |
| 13 | Node settings editors (per-type) | ✅ DONE (+ scorecard key-collision guard) |
| 14 | Fork + delete workflow actions | ✅ DONE |
| 15 | Run simulation modal | ✅ DONE |
| 16 | Results drawer + KPI Summary tab | 🟡 IN PROGRESS |
| 17 | Distributions / Per-segment / Reason codes / Raw tabs | ⏳ pending |
| 18 | Risk constants editor + impact preview | ⏳ pending |
| 19 | Simulations history + named constant sets | ⏳ pending |
| 20 | Experiments stub + Data page | ⏳ pending |
| 21 | CLAUDE.md + README + prettier + lint pass | ⏳ pending |
| 22 | Production build verification | ⏳ pending |

## Последний коммит
`440a577 feat(sim): run modal with dataset + seed + multi-version select`

## Как продолжить
1. Читать Task 16 из plan (строки 3198+).
2. Цели: bottom drawer (~70vh) с KPI Summary табом — сравнительная таблица по каждому workflow run.
3. Zustand `useSimulationStore.latestRunId` + `runs` даёт последний RunResult с `workflowRuns[].metrics`.
4. `useUIStore.resultsDrawerOpen` уже flippается при Run.
5. Workflow pattern: dispatch executor → spec+quality review parallel → inline fixes.
