# Simulation GUI

Demo interface for a consumer-lending workflow platform: graphically configure
origination workflows, run version simulations on synthetic applicant data, and
tune risk constants with a live impact preview.

Inspired by Taktile. Built as a client-only React SPA.

## Features

- **Workflow builder** — React Flow canvas with 18 node types (fraud check,
  bureau pull, scorecard, policy rule, 2D matrix, decision table, limit
  calculator, pricing tier, ...). Pre-seeded with canonical workflows for
  Credit Card, Unsecured Loan, and BNPL.
- **Simulation runner** — Pure-TS DAG executor. Deterministic seeded dataset
  (10k applicants). Comparison of up to 4 workflow versions with KPI summary,
  distribution charts (Recharts), per-segment approval heatmap, top-10 reason
  codes, and raw per-applicant output.
- **Risk constants editor** — Three-pane layout with live 1k-applicant
  impact preview (debounced). Named constants sets can be saved.
- **Persistence** — All state (workflows, sims, constants) persists to
  LocalStorage via Zustand's `persist` middleware.

## Stack

- React 18 + TypeScript (strict)
- Vite 5 · Vitest · Tailwind CSS · shadcn/ui primitives
- `@xyflow/react` (React Flow) · Recharts
- Zustand (+ persist) · React Router 7
- `seedrandom` for deterministic RNG

## Getting started

```bash
npm install
npm run dev
```

Open <http://localhost:5173>.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with HMR |
| `npm run build` | Type-check + production bundle into `dist/` |
| `npm run preview` | Serve the production bundle on <http://localhost:4173> |
| `npm run test` | Vitest (engine tests, jsdom environment) |
| `npm run lint` | ESLint across `src/` |
| `npm run format` | Prettier write |

## Folder layout

```
src/
  engine/       pure-TS simulation engine + 18 node executors + tests
  store/        Zustand slices (workflows, simulations, constants, ui)
  seeds/        canonical workflows + default constants
  components/
    canvas/     React Flow canvas + per-type node cards
    panels/     add-a-node + per-type settings editors
    simulation/ run modal + results drawer (KPI / distributions / heatmap / ...)
    layout/     AppShell (sidebar, topbar, product switcher, workflow actions)
    ui/         shadcn-style primitives (Button, Dialog)
  app/          route pages
  lib/          utils (cn, fmt, debounce, category colors)
```

## Windows bash notes

This repo is developed on Windows via git-bash. When running inline shell
commands use Unix-style paths (`/c/Users/…`), not `C:\Users\…`.

## Design references

- `docs/specs/2026-04-20-simulation-gui-design.md` — design spec
- `docs/plans/2026-04-20-simulation-gui-implementation.md` — 22-task plan
