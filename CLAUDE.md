# Simulation GUI — Claude instructions

## Quick facts
- Demo UI for retail lending workflow config, simulation, and risk tuning.
- Client-only React SPA; no backend. All persistence via LocalStorage (Zustand `persist`).
- Spec: `docs/specs/2026-04-20-simulation-gui-design.md`.
- Plan: `docs/plans/2026-04-20-simulation-gui-implementation.md`.
- Branch: `feature/mvp` (parent `master`).

## Code map
- `src/engine/` — pure-TS simulation engine (no React/DOM/store imports). Covered by Vitest.
  - `workflow-types.ts` — NodeType (18), Workflow, WorkflowNode, WorkflowEdge, ExecutionTrace, Product.
  - `execute.ts` — DAG walker with `MAX_STEPS = 200` and handle-based edge routing.
  - `nodes/*.ts` — one executor per NodeType.
  - `metrics.ts` — `aggregate()` (approval, bad rate, avg limit, revenue, gini, reason codes).
  - `seed-data.ts` — deterministic applicant generator (3 presets, seeded RNG via `seedrandom`).
- `src/store/` — Zustand slices: `workflows`, `simulations`, `constants`, `ui`. Persisted via middleware (ui is transient).
- `src/seeds/` — canonical pre-loaded workflows (cc v2/v3, loan v1/v2, bnpl v1) and default constants set. Hydrated into stores on first boot via `seedStoresIfEmpty()` in `main.tsx`.
- `src/components/canvas/` — React Flow canvas + 18 per-type node cards + shared `NodeCard`.
- `src/components/panels/` — right-side sheets: `AddNodePanel` (catalog), `NodeSettingsPanel` (per-type editors).
- `src/components/simulation/` — `RunModal`, `ResultsDrawer` (5 tabs), `run-sim.ts`.
- `src/app/` — route pages mounted under `AppShell` (sidebar + topbar).
- `src/lib/` — small utilities: `utils.ts` (cn, fmt), `debounce.ts`, `category-colors.ts`.

## Conventions
- Path alias: `@/…` → `src/…`.
- No default exports except route pages.
- Keep engine pure: no DOM, no store imports. Engine code must stay testable standalone.
- Prefer small focused files; one responsibility per file.
- Commit after each task step. Conventional commits: `type(scope): subject`.
- Never skip review loops (spec compliance, then code quality) on substantial tasks.

## Commands
- `npm run dev` — Vite dev server on `http://localhost:5173`.
- `npm run build` — tsc + vite production bundle into `dist/`.
- `npm run preview` — serve the production bundle on `http://localhost:4173`.
- `npm run test` — Vitest (jsdom). Engine-focused.
- `npm run lint` — ESLint.
- `npm run format` — Prettier write.

## Non-goals (by design)
- No authentication / authorization — anyone with the URL can edit.
- No real model serving — `ml_model` node uses a hand-coded logistic.
- Heatmap buckets in Per-segment tab are hard-coded — don't generalize unless asked.
- Only the Credit Card constants catalog is complete. Unsecured Loan and BNPL share the same constants view for MVP.
- `@xyflow/react` may emit a deprecation warning for legacy React 18 concurrent features — safe to ignore at this scope.
