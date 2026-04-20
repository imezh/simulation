# Simulation GUI Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a client-only React demo that lets a bank risk team visually configure consumer-credit workflows, run simulations across workflow versions, and tune risk constants with live impact preview — Taktile-inspired.

**Architecture:** Single-page React + TypeScript app with Vite. State in Zustand (LocalStorage persist). Pure-TS simulation engine runs workflow DAGs against embedded synthetic applicant datasets. React Flow for canvas. shadcn/ui + Tailwind for UI primitives. No backend.

**Tech Stack:** React 18, TypeScript (strict), Vite 5, React Flow (`@xyflow/react`), Tailwind CSS, shadcn/ui, Zustand, Recharts, Vitest, ESLint, Prettier.

**Spec:** `docs/specs/2026-04-20-simulation-gui-design.md`

**Working directory:** `C:\Users\DB\simulation-gui`. All paths in this plan are relative to that directory.

**Windows note:** bash is the shell (use Unix syntax). `node` + `npm` confirmed available (`v22.19.0` / `v11.6.0`).

**Commit convention:** `type(scope): subject` (e.g., `feat(engine): add DAG executor`, `chore(setup): configure tailwind`). Each completed step that produces code commits.

---

## Chunk 1: Project bootstrap

### Task 1: Vite + React + TypeScript scaffold

**Files:**
- Create: `package.json`, `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/styles/globals.css`, `.gitignore`, `.prettierrc`, `.eslintrc.cjs`.

- [ ] **Step 1: Initialize npm + install deps**

```bash
cd /c/Users/DB/simulation-gui
npm init -y
npm install --save react@^18 react-dom@^18
npm install --save-dev typescript@^5 @types/react @types/react-dom @types/node \
  vite@^5 @vitejs/plugin-react \
  eslint@^8 @typescript-eslint/parser @typescript-eslint/eslint-plugin \
  eslint-plugin-react-hooks eslint-plugin-react-refresh \
  prettier prettier-plugin-tailwindcss
```

- [ ] **Step 2: Write `.gitignore`**

```
node_modules/
dist/
.DS_Store
*.local
.env
.env.*
.vite/
coverage/
```

- [ ] **Step 3: Write `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": { "@/*": ["src/*"] }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 4: Write `tsconfig.node.json`**

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 5: Write `vite.config.ts`**

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  server: { port: 5173, strictPort: true },
});
```

- [ ] **Step 6: Write `index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=1280" />
    <title>Simulation GUI</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 7: Write minimal `src/main.tsx` and `src/App.tsx`**

`src/main.tsx`:
```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/globals.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

`src/App.tsx`:
```tsx
export default function App() {
  return <div className="p-6 text-slate-900">Simulation GUI — bootstrap ok</div>;
}
```

- [ ] **Step 8: Add npm scripts to `package.json`**

Replace `scripts` with:
```json
"scripts": {
  "dev": "vite",
  "build": "tsc -b && vite build",
  "preview": "vite preview",
  "lint": "eslint src --ext ts,tsx",
  "format": "prettier --write \"src/**/*.{ts,tsx,css}\"",
  "test": "vitest run",
  "test:watch": "vitest"
}
```

- [ ] **Step 9: Run dev server to verify bootstrap**

```bash
npm run dev
```
Expected: `Local: http://localhost:5173/` appears. Open manually in browser, confirm text «Simulation GUI — bootstrap ok» visible. Ctrl+C to stop.

- [ ] **Step 10: Commit**

```bash
git add -A && git commit -m "chore(setup): scaffold Vite + React + TS project"
```

---

### Task 2: Tailwind + shadcn/ui + design tokens

**Files:**
- Create: `postcss.config.js`, `tailwind.config.ts`, `components.json`, `src/lib/utils.ts`.
- Modify: `src/styles/globals.css`.

- [ ] **Step 1: Install Tailwind and shadcn dependencies**

```bash
npm install --save-dev tailwindcss@^3 postcss autoprefixer @tailwindcss/forms
npm install class-variance-authority clsx tailwind-merge tailwindcss-animate \
  lucide-react @radix-ui/react-slot
npx tailwindcss init -p
```

- [ ] **Step 2: Rewrite `tailwind.config.ts` with design tokens**

```ts
import type { Config } from 'tailwindcss';

export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    container: { center: true, padding: '1rem' },
    extend: {
      colors: {
        canvas: '#F7F8FB',
        surface: '#FFFFFF',
        grid: '#E2E4EB',
        border: { DEFAULT: '#E4E7EE', strong: '#CDD3DC' },
        text: { primary: '#0F172A', secondary: '#64748B', tertiary: '#94A3B8' },
        primary: { DEFAULT: '#5B4FE0', hover: '#4B3FD1', ring: '#E4E0FB' },
        positive: '#0E9F6E',
        negative: '#E11D48',
        warning: '#F59E0B',
        pastel: {
          flow: '#EDE9FE',
          compute: '#FCE7F3',
          integration: '#DBEAFE',
          model: '#D1FAE5',
          output: '#FEF3C7',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        '2xs': ['11px', '16px'],
        xs: ['12px', '16px'],
        sm: ['13px', '18px'],
        base: ['14px', '20px'],
        md: ['16px', '24px'],
        lg: ['20px', '28px'],
        xl: ['24px', '32px'],
      },
      boxShadow: {
        card: '0 1px 3px rgb(0 0 0 / 0.04), 0 1px 2px rgb(0 0 0 / 0.06)',
        node: '0 2px 6px rgb(15 23 42 / 0.06), 0 1px 2px rgb(15 23 42 / 0.04)',
        'node-selected': '0 0 0 2px #5B4FE0, 0 4px 16px rgb(91 79 224 / 0.2)',
      },
      borderRadius: { sm: '6px', md: '8px', lg: '10px', xl: '12px' },
    },
  },
  plugins: [require('@tailwindcss/forms'), require('tailwindcss-animate')],
} satisfies Config;
```

- [ ] **Step 3: Rewrite `src/styles/globals.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

html,
body,
#root {
  height: 100%;
  background-color: theme('colors.canvas');
  color: theme('colors.text.primary');
  font-family: theme('fontFamily.sans');
  font-size: 14px;
}

*::selection {
  background: theme('colors.primary.ring');
}

/* dotted grid for React Flow background */
.dotted-grid {
  background-image: radial-gradient(circle, theme('colors.grid') 1px, transparent 1px);
  background-size: 16px 16px;
}
```

- [ ] **Step 4: Write `src/lib/utils.ts`**

```ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export const fmt = {
  pct: (n: number, digits = 1) => `${(n * 100).toFixed(digits)}%`,
  pp: (n: number, digits = 1) => `${n >= 0 ? '+' : ''}${(n * 100).toFixed(digits)}pp`,
  money: (n: number) => `$${Math.round(n).toLocaleString('en-US')}`,
  int: (n: number) => n.toLocaleString('en-US'),
  num: (n: number, digits = 2) => n.toFixed(digits),
};
```

- [ ] **Step 5: Write `components.json` (shadcn config)**

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "default",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.ts",
    "css": "src/styles/globals.css",
    "baseColor": "slate",
    "cssVariables": false,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui"
  }
}
```

- [ ] **Step 6: Update `src/App.tsx` to verify Tailwind works**

```tsx
export default function App() {
  return (
    <div className="min-h-screen bg-canvas p-8">
      <h1 className="text-xl font-semibold text-text-primary">Simulation GUI</h1>
      <p className="mt-2 text-sm text-text-secondary">
        Tailwind + design tokens OK. Primary color: <span className="text-primary">indigo</span>.
        Mono numbers: <span className="font-mono">123,456.78</span>.
      </p>
    </div>
  );
}
```

- [ ] **Step 7: Run dev server and verify**

```bash
npm run dev
```
Open in browser, confirm: Inter font applied, canvas background pale, primary color visible on «indigo», JetBrains Mono on the number. Ctrl+C.

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "chore(setup): tailwind + design tokens + shadcn config"
```

---

### Task 3: App shell (sidebar + topbar + routes)

**Files:**
- Install: `react-router-dom`.
- Create: `src/components/layout/AppShell.tsx`, `src/components/layout/Sidebar.tsx`, `src/components/layout/TopBar.tsx`, `src/app/routes.tsx`, placeholder route pages `src/app/workflows/WorkflowsPage.tsx`, `src/app/simulations/SimulationsPage.tsx`, `src/app/constants/ConstantsPage.tsx`, `src/app/experiments/ExperimentsPage.tsx`, `src/app/data/DataPage.tsx`.
- Modify: `src/App.tsx`.

- [ ] **Step 1: Install react-router-dom**

```bash
npm install react-router-dom
```

- [ ] **Step 2: Write `src/components/layout/Sidebar.tsx`**

```tsx
import { NavLink } from 'react-router-dom';
import { GitBranch, PlayCircle, SlidersHorizontal, FlaskConical, Database } from 'lucide-react';
import { cn } from '@/lib/utils';

const items = [
  { to: '/workflows', label: 'Workflows', icon: GitBranch },
  { to: '/simulations', label: 'Simulations', icon: PlayCircle },
  { to: '/constants', label: 'Risk constants', icon: SlidersHorizontal },
  { to: '/experiments', label: 'Experiments', icon: FlaskConical },
  { to: '/data', label: 'Data', icon: Database },
];

export function Sidebar() {
  return (
    <nav className="flex h-full w-14 flex-col items-center border-r border-border bg-surface py-3">
      <div className="mb-4 flex h-8 w-8 items-center justify-center rounded-md bg-primary text-white">
        <span className="font-mono text-xs font-semibold">SG</span>
      </div>
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          title={label}
          className={({ isActive }) =>
            cn(
              'mt-1 flex h-10 w-10 items-center justify-center rounded-md transition',
              isActive
                ? 'bg-primary/10 text-primary'
                : 'text-text-tertiary hover:bg-slate-100 hover:text-text-primary',
            )
          }
        >
          <Icon size={18} />
        </NavLink>
      ))}
    </nav>
  );
}
```

- [ ] **Step 3: Write `src/components/layout/TopBar.tsx`**

```tsx
import { ChevronRight, Search, History, Share2, Play } from 'lucide-react';

export function TopBar() {
  return (
    <header className="flex h-12 items-center justify-between border-b border-border bg-surface px-4">
      <div className="flex items-center gap-2 text-sm text-text-secondary">
        <span>B2C</span>
        <ChevronRight size={14} />
        <span>Credit Card</span>
        <ChevronRight size={14} />
        <span className="font-medium text-text-primary">Origination v3</span>
        <span className="ml-3 flex items-center gap-1.5 text-xs text-text-tertiary">
          <span className="h-1.5 w-1.5 rounded-full bg-warning" />
          Saved a few seconds ago
        </span>
      </div>
      <div className="flex items-center gap-1">
        <button className="rounded-md p-1.5 text-text-tertiary hover:bg-slate-100" title="Search">
          <Search size={16} />
        </button>
        <button className="rounded-md p-1.5 text-text-tertiary hover:bg-slate-100" title="Share">
          <Share2 size={16} />
        </button>
        <button className="rounded-md p-1.5 text-text-tertiary hover:bg-slate-100" title="History">
          <History size={16} />
        </button>
        <div className="mx-2 h-5 w-px bg-border" />
        <button className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-primary-hover">
          <Play size={13} />
          Run simulation
        </button>
      </div>
    </header>
  );
}
```

- [ ] **Step 4: Write `src/components/layout/AppShell.tsx`**

```tsx
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

export function AppShell() {
  return (
    <div className="flex h-screen bg-canvas">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main className="min-h-0 flex-1 overflow-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Write placeholder route pages**

Each page is minimal — just a title, so shell + routing wiring is verifiable. Template (adjust the name/heading for each):

`src/app/workflows/WorkflowsPage.tsx`:
```tsx
export default function WorkflowsPage() {
  return (
    <div className="p-6">
      <h1 className="text-lg font-semibold">Workflows</h1>
      <p className="mt-1 text-sm text-text-secondary">Placeholder — list of flows.</p>
    </div>
  );
}
```

Create the same shape for `SimulationsPage.tsx`, `ConstantsPage.tsx`, `ExperimentsPage.tsx`, `DataPage.tsx` with corresponding titles.

- [ ] **Step 6: Write `src/app/routes.tsx`**

```tsx
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import WorkflowsPage from './workflows/WorkflowsPage';
import SimulationsPage from './simulations/SimulationsPage';
import ConstantsPage from './constants/ConstantsPage';
import ExperimentsPage from './experiments/ExperimentsPage';
import DataPage from './data/DataPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <Navigate to="/workflows" replace /> },
      { path: 'workflows', element: <WorkflowsPage /> },
      { path: 'workflows/:workflowId', element: <WorkflowsPage /> },
      { path: 'simulations', element: <SimulationsPage /> },
      { path: 'constants', element: <ConstantsPage /> },
      { path: 'experiments', element: <ExperimentsPage /> },
      { path: 'data', element: <DataPage /> },
    ],
  },
]);
```

- [ ] **Step 7: Update `src/App.tsx`**

```tsx
import { RouterProvider } from 'react-router-dom';
import { router } from './app/routes';

export default function App() {
  return <RouterProvider router={router} />;
}
```

- [ ] **Step 8: Run dev server and click through all 5 nav items**

```bash
npm run dev
```
Expected: each nav icon highlights when active, each page shows correct heading, sidebar/topbar stay fixed.

- [ ] **Step 9: Commit**

```bash
git add -A && git commit -m "feat(layout): app shell with sidebar, topbar, and routing"
```

---

## Chunk 2: Simulation engine and synthetic data

### Task 4: Synthetic applicant dataset generator

**Files:**
- Install: `vitest`, `@vitest/ui`, `seedrandom`, `@types/seedrandom`.
- Create: `src/engine/types.ts`, `src/engine/seed-data.ts`, `src/engine/seed-data.test.ts`, `vitest.config.ts`.

- [ ] **Step 1: Install test deps**

```bash
npm install --save-dev vitest @vitest/ui jsdom @testing-library/react @testing-library/jest-dom
npm install seedrandom
npm install --save-dev @types/seedrandom
```

- [ ] **Step 2: Write `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  test: { environment: 'jsdom', globals: true },
});
```

- [ ] **Step 3: Write `src/engine/types.ts` (applicant + core types)**

```ts
export type Employment = 'full' | 'part' | 'self' | 'unemployed';
export type Housing = 'own' | 'rent' | 'other';

export type Applicant = {
  id: string;
  age: number;
  income_monthly: number;
  employment: Employment;
  housing: Housing;
  tenure_years: number;
  fico: number;
  dti: number;
  utilization: number;
  inquiries_6m: number;
  trade_lines: number;
  delinquencies_24m: number;
  bankruptcy_flag: boolean;
  true_pd_12m: number;
  true_default_12m: boolean;
};

export type DatasetPreset = 'historical_q4' | 'stress_macro' | 'current_sample';

export type Dataset = {
  preset: DatasetPreset;
  label: string;
  applicants: Applicant[];
  seed: number;
};
```

- [ ] **Step 4: Write the failing test `src/engine/seed-data.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { generateDataset } from './seed-data';

describe('generateDataset', () => {
  it('returns deterministic records for the same seed', () => {
    const a = generateDataset('historical_q4', 100, 42);
    const b = generateDataset('historical_q4', 100, 42);
    expect(a.applicants).toEqual(b.applicants);
  });

  it('respects the requested size', () => {
    const d = generateDataset('historical_q4', 500, 1);
    expect(d.applicants).toHaveLength(500);
  });

  it('produces realistic field ranges', () => {
    const d = generateDataset('historical_q4', 2000, 7);
    for (const a of d.applicants) {
      expect(a.fico).toBeGreaterThanOrEqual(300);
      expect(a.fico).toBeLessThanOrEqual(850);
      expect(a.age).toBeGreaterThanOrEqual(18);
      expect(a.dti).toBeGreaterThanOrEqual(0);
      expect(a.true_pd_12m).toBeGreaterThanOrEqual(0);
      expect(a.true_pd_12m).toBeLessThanOrEqual(1);
    }
  });

  it('stress preset has higher base PD than historical', () => {
    const hist = generateDataset('historical_q4', 5000, 10);
    const stress = generateDataset('stress_macro', 5000, 10);
    const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    const pdHist = avg(hist.applicants.map((a) => a.true_pd_12m));
    const pdStress = avg(stress.applicants.map((a) => a.true_pd_12m));
    expect(pdStress).toBeGreaterThan(pdHist);
  });

  it('correlates FICO with default rate (higher FICO → lower default)', () => {
    const d = generateDataset('historical_q4', 10000, 3);
    const low = d.applicants.filter((a) => a.fico < 600);
    const high = d.applicants.filter((a) => a.fico > 750);
    const rate = (xs: Applicant[]) => xs.filter((x) => x.true_default_12m).length / xs.length;
    expect(rate(low)).toBeGreaterThan(rate(high));
  });
});

import type { Applicant } from './types';
```

- [ ] **Step 5: Verify the test fails**

```bash
npm run test -- seed-data
```
Expected: error `generateDataset is not defined` (module missing).

- [ ] **Step 6: Implement `src/engine/seed-data.ts`**

```ts
import seedrandom from 'seedrandom';
import type { Applicant, Dataset, DatasetPreset, Employment, Housing } from './types';

type Rng = () => number;

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
const normal = (rng: Rng) => {
  const u = 1 - rng();
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};
const pick = <T>(rng: Rng, xs: readonly T[]): T => xs[Math.floor(rng() * xs.length)];

const PRESET_META: Record<DatasetPreset, { label: string; ficoShift: number; pdMult: number }> = {
  historical_q4: { label: 'Historical 2024 Q4', ficoShift: 0, pdMult: 1 },
  stress_macro: { label: 'Stress +3% macro', ficoShift: -15, pdMult: 1.8 },
  current_sample: { label: 'Current traffic sample', ficoShift: 5, pdMult: 0.9 },
};

function makeApplicant(rng: Rng, idx: number, ficoShift: number, pdMult: number): Applicant {
  const age = clamp(Math.round(25 + normal(rng) * 12), 18, 75);
  const employment = pick<Employment>(rng, ['full', 'full', 'full', 'part', 'self', 'unemployed']);
  const housing = pick<Housing>(rng, ['own', 'rent', 'rent', 'other']);
  const baseIncome = employment === 'unemployed' ? 800 : 2500 + Math.abs(normal(rng)) * 2800;
  const income_monthly = clamp(Math.round(baseIncome), 800, 20000);
  const tenure_years = clamp(Math.round(Math.abs(normal(rng)) * 6), 0, 40);
  const fico = clamp(Math.round(680 + normal(rng) * 70 + ficoShift), 300, 850);
  const dti = clamp(0.2 + Math.abs(normal(rng)) * 0.18, 0, 2);
  const utilization = clamp(0.3 + normal(rng) * 0.25, 0, 1.5);
  const inquiries_6m = clamp(Math.round(Math.abs(normal(rng)) * 2), 0, 12);
  const trade_lines = clamp(Math.round(5 + normal(rng) * 3), 0, 30);
  const delinquencies_24m = rng() < 0.08 ? Math.ceil(rng() * 3) : 0;
  const bankruptcy_flag = rng() < 0.012;

  const z =
    0.013 * (720 - fico) +
    1.7 * dti +
    0.6 * delinquencies_24m +
    (bankruptcy_flag ? 1.4 : 0) +
    0.08 * inquiries_6m -
    0.02 * tenure_years;
  const rawPd = 1 / (1 + Math.exp(-z - 3.2));
  const true_pd_12m = clamp(rawPd * pdMult, 0.001, 0.99);
  const true_default_12m = rng() < true_pd_12m;

  return {
    id: `A-${idx.toString().padStart(6, '0')}`,
    age,
    income_monthly,
    employment,
    housing,
    tenure_years,
    fico,
    dti,
    utilization,
    inquiries_6m,
    trade_lines,
    delinquencies_24m,
    bankruptcy_flag,
    true_pd_12m,
    true_default_12m,
  };
}

export function generateDataset(preset: DatasetPreset, size: number, seed: number): Dataset {
  const meta = PRESET_META[preset];
  const rng = seedrandom(`${preset}:${seed}`);
  const applicants = Array.from({ length: size }, (_, i) => makeApplicant(rng, i, meta.ficoShift, meta.pdMult));
  return { preset, label: meta.label, applicants, seed };
}

export const DATASET_PRESETS: readonly DatasetPreset[] = ['historical_q4', 'stress_macro', 'current_sample'];
```

- [ ] **Step 7: Run tests until green**

```bash
npm run test -- seed-data
```
Expected: all 5 tests pass. Fix if correlation test fails — adjust z-weights.

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat(engine): synthetic applicant dataset generator with 3 presets"
```

---

### Task 5: Workflow schema + DAG executor

**Files:**
- Create: `src/engine/workflow-types.ts`, `src/engine/execute.ts`, `src/engine/nodes/index.ts`, `src/engine/nodes/*.ts` (one per node type), `src/engine/execute.test.ts`.

- [ ] **Step 1: Write `src/engine/workflow-types.ts`**

```ts
export type NodeCategory = 'flow' | 'compute' | 'integration' | 'model' | 'output';

export type NodeType =
  | 'start' | 'end'
  | 'split' | 'branch'
  | 'assignment' | 'rule' | 'decision_table' | 'scorecard' | 'matrix_2d'
  | 'bureau_pull' | 'fraud_check' | 'internal_data' | 'alt_data'
  | 'ml_model' | 'policy_rule'
  | 'decision' | 'limit_calc' | 'pricing_tier';

export type WorkflowNode = {
  id: string;
  type: NodeType;
  position: { x: number; y: number };
  data: {
    label: string;
    config: Record<string, unknown>;
  };
};

export type WorkflowEdge = {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  label?: string;
};

export type Product = 'credit_card' | 'unsecured_loan' | 'bnpl';

export type Workflow = {
  id: string;
  product: Product;
  name: string;
  version: number;
  parentVersionId?: string;
  status: 'draft' | 'live' | 'archived';
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  constantsSetId?: string;
  createdAt: string;
  updatedAt: string;
  author: string;
};

export type DecisionOutcome = 'approve' | 'decline' | 'refer';

export type ExecutionTrace = {
  applicantId: string;
  nodePath: string[];
  vars: Record<string, unknown>;
  decision: DecisionOutcome;
  reason_code?: string;
  assigned_limit?: number;
  assigned_apr?: number;
};

export type NodeExecutor = (ctx: ExecContext, node: WorkflowNode) => NodeResult;

export type ExecContext = {
  applicant: Record<string, unknown>;
  vars: Record<string, unknown>;
  constants: Record<string, unknown>;
};

export type NodeResult = { nextHandle?: string; vars?: Record<string, unknown>; terminate?: ExecutionTrace };
```

- [ ] **Step 2: Write per-node executors (stubs for MVP)**

Create `src/engine/nodes/start.ts`, `end.ts`, `split.ts`, `assignment.ts`, `rule.ts`, `decision_table.ts`, `scorecard.ts`, `matrix_2d.ts`, `bureau_pull.ts`, `fraud_check.ts`, `internal_data.ts`, `alt_data.ts`, `ml_model.ts`, `policy_rule.ts`, `decision.ts`, `limit_calc.ts`, `pricing_tier.ts`, `branch.ts`.

Each file exports a default `NodeExecutor`. Share shape:

`src/engine/nodes/split.ts`:
```ts
import type { NodeExecutor } from '../workflow-types';

type SplitConfig = { expression: string };

const split: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as SplitConfig;
  const allVars = { ...ctx.applicant, ...ctx.vars, ...ctx.constants };
  const fn = new Function(...Object.keys(allVars), `return (${cfg.expression});`);
  const pass = !!fn(...Object.values(allVars));
  return { nextHandle: pass ? 'yes' : 'no' };
};

export default split;
```

`src/engine/nodes/scorecard.ts`:
```ts
import type { NodeExecutor } from '../workflow-types';

type ScorecardConfig = {
  weights: Record<string, number>;
  intercept: number;
  pdo?: number;
  base_score?: number;
  output_var: string;
};

const scorecard: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as ScorecardConfig;
  const vars = { ...ctx.applicant, ...ctx.vars };
  let linear = cfg.intercept;
  for (const [factor, weight] of Object.entries(cfg.weights)) {
    linear += weight * Number(vars[factor] ?? 0);
  }
  const pd = 1 / (1 + Math.exp(-linear));
  const pdo = cfg.pdo ?? 20;
  const base = cfg.base_score ?? 600;
  const score = Math.round(base + (pdo / Math.log(2)) * Math.log((1 - pd) / pd));
  return { vars: { [cfg.output_var]: score, [`${cfg.output_var}_pd`]: pd } };
};

export default scorecard;
```

`src/engine/nodes/bureau_pull.ts`:
```ts
import type { NodeExecutor } from '../workflow-types';

type BureauConfig = { provider: 'experian' | 'equifax' | 'transunion'; hard: boolean };

const bureau_pull: NodeExecutor = (ctx) => {
  // For demo we pass bureau fields from applicant as-is (pretend they were pulled now)
  const a = ctx.applicant;
  return {
    vars: {
      bureau_fico: a.fico,
      bureau_dti: a.dti,
      bureau_util: a.utilization,
      bureau_inquiries: a.inquiries_6m,
      bureau_trade_lines: a.trade_lines,
      bureau_delinquencies: a.delinquencies_24m,
      bureau_bankruptcy: a.bankruptcy_flag,
    },
  };
};

export default bureau_pull;
```

`src/engine/nodes/fraud_check.ts`:
```ts
import type { NodeExecutor } from '../workflow-types';

const fraud_check: NodeExecutor = (ctx) => {
  const a = ctx.applicant as { id: string; inquiries_6m: number };
  // deterministic pseudo-random from id
  const h = Array.from(a.id).reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 0);
  const base = (h % 100) / 100;
  const score = Math.min(1, base * 0.7 + a.inquiries_6m * 0.04);
  return { vars: { fraud_score: score } };
};

export default fraud_check;
```

`src/engine/nodes/policy_rule.ts`:
```ts
import type { NodeExecutor } from '../workflow-types';

type PolicyConfig = {
  rules: { var: string; op: '>=' | '<=' | '==' | '!=' | '>' | '<'; value: number | boolean }[];
  output_var: string;
};

const cmp = (a: unknown, op: string, b: unknown) => {
  switch (op) {
    case '>=': return Number(a) >= Number(b);
    case '<=': return Number(a) <= Number(b);
    case '>': return Number(a) > Number(b);
    case '<': return Number(a) < Number(b);
    case '==': return a === b;
    case '!=': return a !== b;
    default: return false;
  }
};

const policy_rule: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as PolicyConfig;
  const vars = { ...ctx.applicant, ...ctx.vars, ...ctx.constants };
  const pass = cfg.rules.every((r) => cmp(vars[r.var], r.op, r.value));
  return { vars: { [cfg.output_var]: pass } };
};

export default policy_rule;
```

`src/engine/nodes/matrix_2d.ts`:
```ts
import type { NodeExecutor } from '../workflow-types';

type Matrix2DConfig = {
  x_var: string;
  y_var: string;
  x_bins: number[];       // ascending thresholds
  y_bins: number[];
  values: number[][];     // rows × cols
  output_var: string;
};

const binIdx = (value: number, thresholds: number[]) => {
  for (let i = 0; i < thresholds.length; i++) if (value <= thresholds[i]) return i;
  return thresholds.length;
};

const matrix_2d: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as Matrix2DConfig;
  const vars = { ...ctx.applicant, ...ctx.vars };
  const row = binIdx(Number(vars[cfg.x_var]), cfg.x_bins);
  const col = binIdx(Number(vars[cfg.y_var]), cfg.y_bins);
  const value = cfg.values[row]?.[col] ?? 0;
  return { vars: { [cfg.output_var]: value } };
};

export default matrix_2d;
```

`src/engine/nodes/assignment.ts`:
```ts
import type { NodeExecutor } from '../workflow-types';

type AssignmentConfig = { assignments: { var: string; expression: string }[] };

const assignment: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as AssignmentConfig;
  const all = { ...ctx.applicant, ...ctx.vars, ...ctx.constants };
  const names = Object.keys(all);
  const values = Object.values(all);
  const out: Record<string, unknown> = {};
  for (const a of cfg.assignments) {
    const fn = new Function(...names, `return (${a.expression});`);
    out[a.var] = fn(...values);
    all[a.var] = out[a.var];
    names.push(a.var);
    values.push(out[a.var]);
  }
  return { vars: out };
};

export default assignment;
```

`src/engine/nodes/decision_table.ts`:
```ts
import type { NodeExecutor } from '../workflow-types';

type Row = { conditions: { var: string; op: string; value: number | string }[]; result: Record<string, unknown> };
type DTConfig = { rows: Row[]; default_result?: Record<string, unknown> };

const cmp = (a: unknown, op: string, b: unknown) => {
  switch (op) {
    case '>=': return Number(a) >= Number(b);
    case '<=': return Number(a) <= Number(b);
    case '>': return Number(a) > Number(b);
    case '<': return Number(a) < Number(b);
    case '==': return a === b;
    default: return false;
  }
};

const decision_table: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as DTConfig;
  const vars = { ...ctx.applicant, ...ctx.vars, ...ctx.constants };
  for (const row of cfg.rows) {
    if (row.conditions.every((c) => cmp(vars[c.var], c.op, c.value))) {
      return { vars: row.result };
    }
  }
  return { vars: cfg.default_result ?? {} };
};

export default decision_table;
```

`src/engine/nodes/rule.ts`:
```ts
import type { NodeExecutor } from '../workflow-types';

type RuleConfig = { when: string; then: Record<string, unknown>; else?: Record<string, unknown> };

const rule: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as RuleConfig;
  const all = { ...ctx.applicant, ...ctx.vars, ...ctx.constants };
  const fn = new Function(...Object.keys(all), `return (${cfg.when});`);
  const pass = !!fn(...Object.values(all));
  return { vars: pass ? cfg.then : (cfg.else ?? {}) };
};

export default rule;
```

`src/engine/nodes/branch.ts`:
```ts
import type { NodeExecutor } from '../workflow-types';

type BranchConfig = { var: string; bands: { label: string; min?: number; max?: number }[] };

const branch: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as BranchConfig;
  const vars = { ...ctx.applicant, ...ctx.vars };
  const v = Number(vars[cfg.var]);
  const hit = cfg.bands.find(
    (b) => (b.min === undefined || v >= b.min) && (b.max === undefined || v < b.max),
  );
  return { nextHandle: hit?.label ?? 'default' };
};

export default branch;
```

`src/engine/nodes/ml_model.ts`:
```ts
import type { NodeExecutor } from '../workflow-types';

type MLConfig = { model_id: string; output_var: string };

const ml_model: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as MLConfig;
  const a = ctx.applicant as { fico: number; dti: number; utilization: number; inquiries_6m: number };
  const z = -0.02 * (a.fico - 700) + 1.2 * a.dti + 0.8 * a.utilization + 0.05 * a.inquiries_6m - 1.1;
  const pd = 1 / (1 + Math.exp(-z));
  return { vars: { [cfg.output_var]: pd } };
};

export default ml_model;
```

`src/engine/nodes/internal_data.ts`:
```ts
import type { NodeExecutor } from '../workflow-types';

const internal_data: NodeExecutor = (ctx) => {
  const a = ctx.applicant as { tenure_years: number; trade_lines: number };
  return {
    vars: {
      internal_existing_customer: a.tenure_years > 2,
      internal_behaviour_score: Math.max(0, 100 - a.trade_lines * 3),
    },
  };
};

export default internal_data;
```

`src/engine/nodes/alt_data.ts`:
```ts
import type { NodeExecutor } from '../workflow-types';

const alt_data: NodeExecutor = (ctx) => {
  const a = ctx.applicant as { income_monthly: number };
  return { vars: { alt_bank_txn_avg: a.income_monthly * 0.9 } };
};

export default alt_data;
```

`src/engine/nodes/decision.ts`:
```ts
import type { NodeExecutor } from '../workflow-types';

type DecisionConfig = { outcome: 'approve' | 'decline' | 'refer'; reason_code?: string };

const decision: NodeExecutor = (_ctx, node) => {
  const cfg = node.data.config as DecisionConfig;
  return {
    terminate: {
      applicantId: '',
      nodePath: [],
      vars: {},
      decision: cfg.outcome,
      reason_code: cfg.reason_code,
    },
  };
};

export default decision;
```

`src/engine/nodes/limit_calc.ts`:
```ts
import type { NodeExecutor } from '../workflow-types';

type LimitConfig = { expression: string; output_var: string; max_cap_var?: string };

const limit_calc: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as LimitConfig;
  const all = { ...ctx.applicant, ...ctx.vars, ...ctx.constants };
  const fn = new Function(...Object.keys(all), `return (${cfg.expression});`);
  let value = Number(fn(...Object.values(all)));
  if (cfg.max_cap_var && typeof all[cfg.max_cap_var] === 'number') {
    value = Math.min(value, Number(all[cfg.max_cap_var]));
  }
  return { vars: { [cfg.output_var]: Math.max(0, Math.round(value)) } };
};

export default limit_calc;
```

`src/engine/nodes/pricing_tier.ts`:
```ts
import type { NodeExecutor } from '../workflow-types';

type Tier = { band: string; min_apr: number; max_apr: number };
type PricingConfig = { band_var: string; tiers: Tier[]; output_var: string };

const pricing_tier: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as PricingConfig;
  const vars = { ...ctx.applicant, ...ctx.vars };
  const band = String(vars[cfg.band_var] ?? '');
  const tier = cfg.tiers.find((t) => t.band === band);
  const apr = tier ? (tier.min_apr + tier.max_apr) / 2 : 0;
  return { vars: { [cfg.output_var]: apr } };
};

export default pricing_tier;
```

`src/engine/nodes/start.ts` and `end.ts`:
```ts
// start.ts
import type { NodeExecutor } from '../workflow-types';
const start: NodeExecutor = () => ({});
export default start;
```
```ts
// end.ts — reuses decision logic if terminated
import type { NodeExecutor } from '../workflow-types';
const end: NodeExecutor = () => ({});
export default end;
```

`src/engine/nodes/index.ts`:
```ts
import type { NodeType, NodeExecutor } from '../workflow-types';
import start from './start';
import end from './end';
import split from './split';
import branch from './branch';
import assignment from './assignment';
import rule from './rule';
import decision_table from './decision_table';
import scorecard from './scorecard';
import matrix_2d from './matrix_2d';
import bureau_pull from './bureau_pull';
import fraud_check from './fraud_check';
import internal_data from './internal_data';
import alt_data from './alt_data';
import ml_model from './ml_model';
import policy_rule from './policy_rule';
import decision from './decision';
import limit_calc from './limit_calc';
import pricing_tier from './pricing_tier';

export const EXECUTORS: Record<NodeType, NodeExecutor> = {
  start, end, split, branch, assignment, rule, decision_table, scorecard, matrix_2d,
  bureau_pull, fraud_check, internal_data, alt_data, ml_model, policy_rule,
  decision, limit_calc, pricing_tier,
};
```

- [ ] **Step 3: Write the failing test `src/engine/execute.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { executeWorkflow } from './execute';
import type { Workflow } from './workflow-types';

const tinyWorkflow: Workflow = {
  id: 'w1',
  product: 'credit_card',
  name: 'Tiny',
  version: 1,
  status: 'draft',
  createdAt: '', updatedAt: '', author: 'x',
  nodes: [
    { id: 'n_start', type: 'start', position: { x: 0, y: 0 }, data: { label: 'Start', config: {} } },
    {
      id: 'n_split',
      type: 'split',
      position: { x: 0, y: 100 },
      data: { label: 'Split', config: { expression: 'fico >= 650' } },
    },
    {
      id: 'n_approve',
      type: 'decision',
      position: { x: 0, y: 200 },
      data: { label: 'Approve', config: { outcome: 'approve' } },
    },
    {
      id: 'n_decline',
      type: 'decision',
      position: { x: 100, y: 200 },
      data: { label: 'Decline', config: { outcome: 'decline', reason_code: 'LOW_FICO' } },
    },
  ],
  edges: [
    { id: 'e1', source: 'n_start', target: 'n_split' },
    { id: 'e2', source: 'n_split', target: 'n_approve', sourceHandle: 'yes' },
    { id: 'e3', source: 'n_split', target: 'n_decline', sourceHandle: 'no' },
  ],
};

describe('executeWorkflow', () => {
  it('approves high-FICO applicant', () => {
    const trace = executeWorkflow(tinyWorkflow, { id: 'A', fico: 720 }, {});
    expect(trace.decision).toBe('approve');
    expect(trace.nodePath).toEqual(['n_start', 'n_split', 'n_approve']);
  });

  it('declines low-FICO applicant with reason', () => {
    const trace = executeWorkflow(tinyWorkflow, { id: 'B', fico: 580 }, {});
    expect(trace.decision).toBe('decline');
    expect(trace.reason_code).toBe('LOW_FICO');
  });

  it('throws when no outgoing edge is found', () => {
    const brokenWf: Workflow = { ...tinyWorkflow, edges: [{ id: 'e1', source: 'n_start', target: 'n_split' }] };
    expect(() => executeWorkflow(brokenWf, { id: 'C', fico: 700 }, {})).toThrow();
  });
});
```

- [ ] **Step 4: Verify test fails**

```bash
npm run test -- execute
```
Expected: `executeWorkflow is not defined`.

- [ ] **Step 5: Implement `src/engine/execute.ts`**

```ts
import { EXECUTORS } from './nodes';
import type { ExecContext, ExecutionTrace, Workflow, WorkflowNode } from './workflow-types';

const MAX_STEPS = 200;

function findStart(wf: Workflow): WorkflowNode {
  const s = wf.nodes.find((n) => n.type === 'start');
  if (!s) throw new Error('workflow has no start node');
  return s;
}

function nextNode(wf: Workflow, currentId: string, handle?: string): WorkflowNode | null {
  const candidates = wf.edges.filter((e) => e.source === currentId);
  if (candidates.length === 0) return null;
  const matched =
    handle !== undefined
      ? candidates.find((e) => e.sourceHandle === handle)
      : candidates.find((e) => !e.sourceHandle) ?? candidates[0];
  if (!matched) throw new Error(`no edge from ${currentId} matches handle=${handle}`);
  const target = wf.nodes.find((n) => n.id === matched.target);
  if (!target) throw new Error(`edge target ${matched.target} not found`);
  return target;
}

export function executeWorkflow(
  wf: Workflow,
  applicant: Record<string, unknown>,
  constants: Record<string, unknown>,
): ExecutionTrace {
  const ctx: ExecContext = { applicant, vars: {}, constants };
  let current: WorkflowNode | null = findStart(wf);
  const path: string[] = [];
  let lastHandle: string | undefined;

  for (let i = 0; i < MAX_STEPS; i++) {
    if (!current) throw new Error('execution ended without a decision');
    path.push(current.id);
    const exec = EXECUTORS[current.type];
    if (!exec) throw new Error(`no executor for node type ${current.type}`);
    const result = exec(ctx, current);
    if (result.vars) Object.assign(ctx.vars, result.vars);
    if (result.terminate) {
      return {
        applicantId: String(applicant.id ?? ''),
        nodePath: path,
        vars: { ...ctx.vars },
        decision: result.terminate.decision,
        reason_code: result.terminate.reason_code,
        assigned_limit: Number(ctx.vars.credit_limit ?? ctx.vars.approved_amount) || undefined,
        assigned_apr: Number(ctx.vars.apr ?? ctx.vars.assigned_apr) || undefined,
      };
    }
    lastHandle = result.nextHandle;
    current = nextNode(wf, current.id, lastHandle);
  }
  throw new Error(`workflow exceeded ${MAX_STEPS} steps`);
}
```

- [ ] **Step 6: Run tests until green**

```bash
npm run test -- execute
```
Expected: all tests pass.

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat(engine): DAG executor + 18 node type executors"
```

---

### Task 6: Metrics aggregation

**Files:**
- Create: `src/engine/metrics.ts`, `src/engine/metrics.test.ts`.

- [ ] **Step 1: Write failing test `src/engine/metrics.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { aggregate, gini } from './metrics';
import type { ExecutionTrace } from './workflow-types';
import type { Applicant } from './types';

const mkApp = (over: Partial<Applicant>): Applicant => ({
  id: 'x', age: 30, income_monthly: 4000, employment: 'full', housing: 'rent',
  tenure_years: 3, fico: 700, dti: 0.3, utilization: 0.4, inquiries_6m: 1,
  trade_lines: 5, delinquencies_24m: 0, bankruptcy_flag: false,
  true_pd_12m: 0.05, true_default_12m: false, ...over,
});

const mkTrace = (over: Partial<ExecutionTrace>): ExecutionTrace => ({
  applicantId: 'x', nodePath: [], vars: {}, decision: 'approve', ...over,
});

describe('aggregate', () => {
  it('computes approval rate', () => {
    const apps = [mkApp({ id: '1' }), mkApp({ id: '2' }), mkApp({ id: '3' })];
    const traces = [
      mkTrace({ applicantId: '1', decision: 'approve' }),
      mkTrace({ applicantId: '2', decision: 'decline' }),
      mkTrace({ applicantId: '3', decision: 'approve' }),
    ];
    const m = aggregate(apps, traces);
    expect(m.approval_rate).toBeCloseTo(2 / 3, 5);
  });

  it('computes bad rate on approved applicants only', () => {
    const apps = [
      mkApp({ id: '1', true_default_12m: true }),
      mkApp({ id: '2', true_default_12m: false }),
      mkApp({ id: '3', true_default_12m: true }),
    ];
    const traces = [
      mkTrace({ applicantId: '1', decision: 'approve' }),
      mkTrace({ applicantId: '2', decision: 'approve' }),
      mkTrace({ applicantId: '3', decision: 'decline' }),
    ];
    const m = aggregate(apps, traces);
    expect(m.bad_rate).toBeCloseTo(0.5, 5);
  });

  it('handles empty approved cohort without NaN', () => {
    const apps = [mkApp({ id: '1' })];
    const traces = [mkTrace({ applicantId: '1', decision: 'decline' })];
    const m = aggregate(apps, traces);
    expect(m.bad_rate).toBe(0);
    expect(m.avg_limit).toBe(0);
  });
});

describe('gini', () => {
  it('is near 0 for uninformative score', () => {
    const g = gini(
      Array.from({ length: 200 }, (_, i) => ({ score: i % 2 === 0 ? 0.5 : 0.5, default: i < 100 })),
    );
    expect(Math.abs(g)).toBeLessThan(0.05);
  });
  it('is positive when score ranks defaults correctly', () => {
    const rows = Array.from({ length: 200 }, (_, i) => ({
      score: 1 - i / 200,         // low i = high score, high i = low score
      default: i >= 100,          // higher i defaults
    }));
    const g = gini(rows);
    expect(g).toBeGreaterThan(0.5);
  });
});
```

- [ ] **Step 2: Verify test fails**

```bash
npm run test -- metrics
```

- [ ] **Step 3: Implement `src/engine/metrics.ts`**

```ts
import type { Applicant } from './types';
import type { ExecutionTrace } from './workflow-types';

export type AggregateMetrics = {
  total: number;
  approved: number;
  approval_rate: number;
  bad_rate: number;
  avg_limit: number;
  avg_apr: number;
  auto_decision_rate: number;
  risk_adjusted_revenue: number;
  gini: number;
  reason_codes: Record<string, number>;
};

export function aggregate(applicants: Applicant[], traces: ExecutionTrace[]): AggregateMetrics {
  const byId = new Map(applicants.map((a) => [a.id, a] as const));
  const approved = traces.filter((t) => t.decision === 'approve');
  const declined = traces.filter((t) => t.decision === 'decline');
  const total = traces.length || 1;

  const approvedDefaults = approved.reduce(
    (s, t) => s + (byId.get(t.applicantId)?.true_default_12m ? 1 : 0),
    0,
  );

  const avg = (xs: number[]) => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);
  const limits = approved.map((t) => t.assigned_limit ?? 0).filter((x) => x > 0);
  const aprs = approved.map((t) => t.assigned_apr ?? 0).filter((x) => x > 0);

  const revenue = approved.reduce((s, t) => {
    const a = byId.get(t.applicantId);
    if (!a) return s;
    const limit = t.assigned_limit ?? 0;
    const apr = t.assigned_apr ?? 0;
    const revenueIfOk = limit * 0.3 * (apr / 100); // rough: 30% utilization × APR
    const lossIfDefault = limit * 0.6;              // LGD-ish
    return s + revenueIfOk * (1 - a.true_pd_12m) - lossIfDefault * a.true_pd_12m;
  }, 0);

  const reasonCodes: Record<string, number> = {};
  for (const t of declined) {
    const code = t.reason_code ?? 'UNSPECIFIED';
    reasonCodes[code] = (reasonCodes[code] ?? 0) + 1;
  }

  const giniRows = traces
    .map((t) => {
      const a = byId.get(t.applicantId);
      if (!a) return null;
      const score = a.fico / 850;
      return { score, default: a.true_default_12m };
    })
    .filter((x): x is { score: number; default: boolean } => x !== null);

  return {
    total: traces.length,
    approved: approved.length,
    approval_rate: approved.length / total,
    bad_rate: approved.length === 0 ? 0 : approvedDefaults / approved.length,
    avg_limit: avg(limits),
    avg_apr: avg(aprs),
    auto_decision_rate: traces.filter((t) => t.decision !== 'refer').length / total,
    risk_adjusted_revenue: approved.length === 0 ? 0 : revenue / approved.length,
    gini: gini(giniRows),
    reason_codes: reasonCodes,
  };
}

export function gini(rows: { score: number; default: boolean }[]): number {
  const positives = rows.filter((r) => r.default).length;
  const negatives = rows.length - positives;
  if (positives === 0 || negatives === 0) return 0;
  const sorted = [...rows].sort((a, b) => b.score - a.score); // higher score first
  let cumPos = 0;
  let cumNeg = 0;
  let area = 0;
  for (const r of sorted) {
    const prevCumNeg = cumNeg;
    if (r.default) cumPos += 1;
    else cumNeg += 1;
    area += ((cumNeg + prevCumNeg) / 2) * (r.default ? 1 : 0);
  }
  const auc = 1 - area / (positives * negatives);
  return 2 * auc - 1;
}
```

- [ ] **Step 4: Run tests until green**

```bash
npm run test -- metrics
```

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat(engine): aggregate metrics + gini"
```

---

## Chunk 3: Zustand stores + seeds

### Task 7: Zustand stores with LocalStorage persist

**Files:**
- Install: `zustand`.
- Create: `src/store/index.ts`, `src/store/workflows.ts`, `src/store/simulations.ts`, `src/store/constants.ts`, `src/store/ui.ts`.

- [ ] **Step 1: Install zustand**

```bash
npm install zustand
```

- [ ] **Step 2: Write `src/store/workflows.ts`**

```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Workflow, WorkflowNode, WorkflowEdge, Product } from '@/engine/workflow-types';

type State = {
  workflows: Record<string, Workflow>;
  activeWorkflowId: string | null;
};

type Actions = {
  setActive: (id: string | null) => void;
  upsertWorkflow: (wf: Workflow) => void;
  deleteWorkflow: (id: string) => void;
  updateNodes: (id: string, nodes: WorkflowNode[]) => void;
  updateEdges: (id: string, edges: WorkflowEdge[]) => void;
  updateNodeConfig: (wfId: string, nodeId: string, config: Record<string, unknown>) => void;
  forkWorkflow: (id: string) => string | null;
  listByProduct: (product: Product) => Workflow[];
};

export const useWorkflowStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      workflows: {},
      activeWorkflowId: null,
      setActive: (id) => set({ activeWorkflowId: id }),
      upsertWorkflow: (wf) =>
        set((s) => ({ workflows: { ...s.workflows, [wf.id]: { ...wf, updatedAt: new Date().toISOString() } } })),
      deleteWorkflow: (id) =>
        set((s) => {
          const { [id]: _, ...rest } = s.workflows;
          return { workflows: rest };
        }),
      updateNodes: (id, nodes) =>
        set((s) => {
          const wf = s.workflows[id];
          if (!wf) return {};
          return { workflows: { ...s.workflows, [id]: { ...wf, nodes, updatedAt: new Date().toISOString() } } };
        }),
      updateEdges: (id, edges) =>
        set((s) => {
          const wf = s.workflows[id];
          if (!wf) return {};
          return { workflows: { ...s.workflows, [id]: { ...wf, edges, updatedAt: new Date().toISOString() } } };
        }),
      updateNodeConfig: (wfId, nodeId, config) =>
        set((s) => {
          const wf = s.workflows[wfId];
          if (!wf) return {};
          const nodes = wf.nodes.map((n) => (n.id === nodeId ? { ...n, data: { ...n.data, config } } : n));
          return { workflows: { ...s.workflows, [wfId]: { ...wf, nodes, updatedAt: new Date().toISOString() } } };
        }),
      forkWorkflow: (id) => {
        const src = get().workflows[id];
        if (!src) return null;
        const newId = crypto.randomUUID();
        const fork: Workflow = {
          ...src,
          id: newId,
          parentVersionId: src.id,
          version: src.version + 1,
          status: 'draft',
          name: `${src.name} (v${src.version + 1})`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((s) => ({ workflows: { ...s.workflows, [newId]: fork } }));
        return newId;
      },
      listByProduct: (product) =>
        Object.values(get().workflows).filter((w) => w.product === product),
    }),
    { name: 'sg-workflows' },
  ),
);
```

- [ ] **Step 3: Write `src/store/simulations.ts`**

```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AggregateMetrics } from '@/engine/metrics';
import type { ExecutionTrace } from '@/engine/workflow-types';
import type { DatasetPreset } from '@/engine/types';

export type RunResult = {
  id: string;
  createdAt: string;
  datasetPreset: DatasetPreset;
  datasetSize: number;
  seed: number;
  workflowRuns: {
    workflowId: string;
    workflowName: string;
    version: number;
    metrics: AggregateMetrics;
    traces: ExecutionTrace[];
  }[];
};

type State = { runs: Record<string, RunResult>; latestRunId: string | null };
type Actions = { addRun: (r: RunResult) => void; clear: () => void };

export const useSimulationStore = create<State & Actions>()(
  persist(
    (set) => ({
      runs: {},
      latestRunId: null,
      addRun: (r) =>
        set((s) => ({ runs: { ...s.runs, [r.id]: r }, latestRunId: r.id })),
      clear: () => set({ runs: {}, latestRunId: null }),
    }),
    {
      name: 'sg-simulations',
      // trim heavy traces when persisting (keep first 200 per workflow for Raw output)
      partialize: (state) => ({
        latestRunId: state.latestRunId,
        runs: Object.fromEntries(
          Object.entries(state.runs).map(([id, r]) => [
            id,
            {
              ...r,
              workflowRuns: r.workflowRuns.map((wr) => ({
                ...wr,
                traces: wr.traces.slice(0, 200),
              })),
            },
          ]),
        ),
      }),
    },
  ),
);
```

- [ ] **Step 4: Write `src/store/constants.ts`**

```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ConstantsSet = {
  id: string;
  name: string;
  description?: string;
  values: Record<string, unknown>;  // flat dot-path keys, e.g. 'policy.min_age'
  createdAt: string;
};

type State = { sets: Record<string, ConstantsSet>; activeSetId: string | null };
type Actions = {
  upsertSet: (s: ConstantsSet) => void;
  deleteSet: (id: string) => void;
  setActive: (id: string | null) => void;
  updateValue: (setId: string, key: string, value: unknown) => void;
};

export const useConstantsStore = create<State & Actions>()(
  persist(
    (set) => ({
      sets: {},
      activeSetId: null,
      upsertSet: (s) => set((st) => ({ sets: { ...st.sets, [s.id]: s } })),
      deleteSet: (id) =>
        set((st) => {
          const { [id]: _, ...rest } = st.sets;
          return { sets: rest };
        }),
      setActive: (id) => set({ activeSetId: id }),
      updateValue: (setId, key, value) =>
        set((st) => {
          const cur = st.sets[setId];
          if (!cur) return {};
          return { sets: { ...st.sets, [setId]: { ...cur, values: { ...cur.values, [key]: value } } } };
        }),
    }),
    { name: 'sg-constants' },
  ),
);
```

- [ ] **Step 5: Write `src/store/ui.ts`**

```ts
import { create } from 'zustand';
import type { Product } from '@/engine/workflow-types';

type State = {
  activeProduct: Product;
  rightPanel: 'add-node' | 'node-settings' | 'closed';
  selectedNodeId: string | null;
  resultsDrawerOpen: boolean;
};
type Actions = {
  setActiveProduct: (p: Product) => void;
  setRightPanel: (r: State['rightPanel']) => void;
  setSelectedNode: (id: string | null) => void;
  setResultsDrawerOpen: (open: boolean) => void;
};

export const useUIStore = create<State & Actions>((set) => ({
  activeProduct: 'credit_card',
  rightPanel: 'closed',
  selectedNodeId: null,
  resultsDrawerOpen: false,
  setActiveProduct: (p) => set({ activeProduct: p }),
  setRightPanel: (r) => set({ rightPanel: r }),
  setSelectedNode: (id) =>
    set({ selectedNodeId: id, rightPanel: id ? 'node-settings' : 'closed' }),
  setResultsDrawerOpen: (open) => set({ resultsDrawerOpen: open }),
}));
```

- [ ] **Step 6: Write `src/store/index.ts` (barrel)**

```ts
export * from './workflows';
export * from './simulations';
export * from './constants';
export * from './ui';
```

- [ ] **Step 7: Manual smoke test — stores are reachable**

Add one-liner to `WorkflowsPage.tsx` temporarily to import and log count:
```tsx
import { useWorkflowStore } from '@/store';
// inside component:
console.log('workflows count:', Object.keys(useWorkflowStore.getState().workflows).length);
```
Run `npm run dev`, open browser devtools, see the log. Then revert the log.

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat(store): zustand slices for workflows, simulations, constants, ui"
```

---

### Task 8: Pre-seeded canonical workflows

**Files:**
- Create: `src/seeds/credit-card.ts`, `src/seeds/unsecured-loan.ts`, `src/seeds/bnpl.ts`, `src/seeds/index.ts`, `src/seeds/default-constants.ts`, `src/seeds/seed-store.ts`.

- [ ] **Step 1: Write `src/seeds/default-constants.ts`**

```ts
import type { ConstantsSet } from '@/store/constants';

export const defaultConstants: ConstantsSet = {
  id: 'const_default_cc',
  name: 'Credit Card Baseline 2026',
  description: 'Default risk constants for credit card origination.',
  createdAt: '2026-01-01T00:00:00Z',
  values: {
    'policy.min_age': 21,
    'policy.min_income': 25000,
    'policy.max_dti': 0.45,
    'policy.min_fico_hard_cutoff': 580,
    'scorecard.intercept': -2.3,
    'scorecard.pdo': 20,
    'scorecard.base_score': 600,
    'pricing.risk_markup_bp': 250,
    'limits.base_multiplier': 0.30,
    'limits.affordability_haircut': 0.85,
    'limits.max_exposure': 50000,
  },
};
```

- [ ] **Step 2: Write `src/seeds/credit-card.ts`**

Provide two versions (v2 champion, v3 challenger) of the Credit Card Origination workflow, structured per spec section 5. Each has ~12 nodes. Keep node layouts in a readable grid (y = depth × 120, x staggered per branch). Full example:

```ts
import type { Workflow } from '@/engine/workflow-types';

const nodePos = (col: number, row: number) => ({ x: 120 + col * 240, y: 40 + row * 110 });

const ccScorecardWeights = {
  fico: -0.012,
  dti: 2.0,
  utilization: 1.3,
  inquiries_6m: 0.1,
  delinquencies_24m: 0.7,
  tenure_years: -0.04,
};

export const creditCardV2: Workflow = {
  id: 'wf_cc_v2',
  product: 'credit_card',
  name: 'Credit Card Origination',
  version: 2,
  status: 'live',
  createdAt: '2026-01-10T00:00:00Z',
  updatedAt: '2026-01-10T00:00:00Z',
  author: 'risk.team',
  constantsSetId: 'const_default_cc',
  nodes: [
    { id: 'n1', type: 'start', position: nodePos(1, 0), data: { label: 'Start', config: {} } },
    { id: 'n2', type: 'fraud_check', position: nodePos(1, 1), data: { label: 'Fraud Check (device + velocity)', config: {} } },
    {
      id: 'n3',
      type: 'split',
      position: nodePos(1, 2),
      data: { label: 'Reject by fraud score?', config: { expression: 'fraud_score > 0.7' } },
    },
    {
      id: 'n4',
      type: 'decision',
      position: nodePos(0, 3),
      data: { label: 'Decline (FRAUD_SUSPECTED)', config: { outcome: 'decline', reason_code: 'FRAUD_SUSPECTED' } },
    },
    { id: 'n5', type: 'bureau_pull', position: nodePos(2, 3), data: { label: 'Bureau Pull (Experian)', config: { provider: 'experian', hard: true } } },
    {
      id: 'n6',
      type: 'policy_rule',
      position: nodePos(2, 4),
      data: {
        label: 'Policy Rule',
        config: {
          rules: [
            { var: 'age', op: '>=', value: 21 },
            { var: 'income_monthly', op: '>=', value: 2083 },
            { var: 'bureau_bankruptcy', op: '==', value: false },
            { var: 'bureau_fico', op: '>=', value: 580 },
          ],
          output_var: 'policy_pass',
        },
      },
    },
    {
      id: 'n7',
      type: 'split',
      position: nodePos(2, 5),
      data: { label: 'Policy passed?', config: { expression: 'policy_pass' } },
    },
    {
      id: 'n8',
      type: 'decision',
      position: nodePos(1, 6),
      data: { label: 'Decline (POLICY_FAIL)', config: { outcome: 'decline', reason_code: 'POLICY_FAIL' } },
    },
    {
      id: 'n9',
      type: 'scorecard',
      position: nodePos(3, 6),
      data: {
        label: 'PD Scorecard',
        config: {
          weights: ccScorecardWeights,
          intercept: -2.3,
          pdo: 20,
          base_score: 600,
          output_var: 'pd_score',
        },
      },
    },
    {
      id: 'n10',
      type: 'matrix_2d',
      position: nodePos(3, 7),
      data: {
        label: 'Limit multiplier (score × DTI)',
        config: {
          x_var: 'pd_score',
          y_var: 'dti',
          x_bins: [620, 680, 720, 760],
          y_bins: [0.25, 0.35, 0.45],
          values: [
            [0.10, 0.05, 0.02, 0.01],
            [0.15, 0.10, 0.05, 0.02],
            [0.25, 0.20, 0.10, 0.05],
            [0.35, 0.30, 0.18, 0.08],
            [0.45, 0.40, 0.25, 0.12],
          ],
          output_var: 'limit_multiplier',
        },
      },
    },
    {
      id: 'n11',
      type: 'limit_calc',
      position: nodePos(3, 8),
      data: {
        label: 'Credit limit',
        config: {
          expression: 'income_monthly * limit_multiplier * 12 * 0.85',
          output_var: 'credit_limit',
          max_cap_var: 'limits_max_exposure',
        },
      },
    },
    {
      id: 'n12',
      type: 'branch',
      position: nodePos(3, 9),
      data: {
        label: 'Score band',
        config: {
          var: 'pd_score',
          bands: [
            { label: 'E', max: 620 },
            { label: 'D', min: 620, max: 680 },
            { label: 'C', min: 680, max: 720 },
            { label: 'B', min: 720, max: 760 },
            { label: 'A', min: 760 },
          ],
        },
      },
    },
    {
      id: 'n13',
      type: 'pricing_tier',
      position: nodePos(3, 10),
      data: {
        label: 'APR tier',
        config: {
          band_var: 'score_band',
          tiers: [
            { band: 'A', min_apr: 15, max_apr: 18 },
            { band: 'B', min_apr: 18, max_apr: 22 },
            { band: 'C', min_apr: 22, max_apr: 26 },
            { band: 'D', min_apr: 26, max_apr: 29.99 },
            { band: 'E', min_apr: 29.99, max_apr: 29.99 },
          ],
          output_var: 'apr',
        },
      },
    },
    {
      id: 'n14',
      type: 'decision',
      position: nodePos(3, 11),
      data: { label: 'Approve', config: { outcome: 'approve' } },
    },
  ],
  edges: [
    { id: 'e1-2', source: 'n1', target: 'n2' },
    { id: 'e2-3', source: 'n2', target: 'n3' },
    { id: 'e3-4', source: 'n3', target: 'n4', sourceHandle: 'yes', label: 'Yes' },
    { id: 'e3-5', source: 'n3', target: 'n5', sourceHandle: 'no', label: 'No, continue' },
    { id: 'e5-6', source: 'n5', target: 'n6' },
    { id: 'e6-7', source: 'n6', target: 'n7' },
    { id: 'e7-8', source: 'n7', target: 'n8', sourceHandle: 'no', label: 'No' },
    { id: 'e7-9', source: 'n7', target: 'n9', sourceHandle: 'yes', label: 'Yes, continue' },
    { id: 'e9-10', source: 'n9', target: 'n10' },
    { id: 'e10-11', source: 'n10', target: 'n11' },
    { id: 'e11-12', source: 'n11', target: 'n12' },
    // branch emits handles matching 'A'...'E'; all route to pricing then decide
    { id: 'e12-13a', source: 'n12', target: 'n13', sourceHandle: 'A' },
    { id: 'e12-13b', source: 'n12', target: 'n13', sourceHandle: 'B' },
    { id: 'e12-13c', source: 'n12', target: 'n13', sourceHandle: 'C' },
    { id: 'e12-13d', source: 'n12', target: 'n13', sourceHandle: 'D' },
    { id: 'e13-14', source: 'n13', target: 'n14' },
  ],
};

// v3 = v2 with updated scorecard weights (reflects challenger) and lower DTI cutoff
export const creditCardV3: Workflow = (() => {
  const clone: Workflow = JSON.parse(JSON.stringify(creditCardV2));
  clone.id = 'wf_cc_v3';
  clone.version = 3;
  clone.parentVersionId = 'wf_cc_v2';
  clone.status = 'draft';
  clone.name = 'Credit Card Origination';
  clone.createdAt = '2026-04-15T00:00:00Z';
  clone.updatedAt = '2026-04-15T00:00:00Z';
  const policy = clone.nodes.find((n) => n.id === 'n6')!;
  const rules = (policy.data.config as { rules: { var: string; op: string; value: number | boolean }[] }).rules;
  const dtiRule = rules.find((r) => r.var === 'age');
  if (dtiRule) dtiRule.value = 21; // unchanged
  const scorecard = clone.nodes.find((n) => n.id === 'n9')!;
  const cfg = scorecard.data.config as { weights: Record<string, number> };
  cfg.weights = { ...cfg.weights, utilization: 1.5, inquiries_6m: 0.15 };
  return clone;
})();
```

- [ ] **Step 3: Write `src/seeds/unsecured-loan.ts` and `src/seeds/bnpl.ts`**

Use the same pattern. `unsecured-loan.ts` defines 8-node workflow per spec (`Start → Fraud Check → Bureau → Policy → Scorecard → Decision Table → Assignment → Decision`). `bnpl.ts` defines the 6-node flow (`Start → Alt Data → ML Model → Split(pd < 0.05) → Approve / Decision Table`). Match the schema shape of `creditCardV2`. Keep configs minimal but functional.

- [ ] **Step 4: Write `src/seeds/index.ts`**

```ts
import { creditCardV2, creditCardV3 } from './credit-card';
import { unsecuredLoanV1, unsecuredLoanV2 } from './unsecured-loan';
import { bnplV1 } from './bnpl';
import { defaultConstants } from './default-constants';
import type { Workflow } from '@/engine/workflow-types';
import type { ConstantsSet } from '@/store/constants';

export const SEED_WORKFLOWS: Workflow[] = [
  creditCardV2, creditCardV3,
  unsecuredLoanV1, unsecuredLoanV2,
  bnplV1,
];

export const SEED_CONSTANTS: ConstantsSet[] = [defaultConstants];
```

- [ ] **Step 5: Write `src/seeds/seed-store.ts` (hydration helper)**

```ts
import { useWorkflowStore } from '@/store/workflows';
import { useConstantsStore } from '@/store/constants';
import { SEED_WORKFLOWS, SEED_CONSTANTS } from './index';

/** Populate the stores on first boot; does not overwrite user edits. */
export function seedStoresIfEmpty(): void {
  const wfStore = useWorkflowStore.getState();
  if (Object.keys(wfStore.workflows).length === 0) {
    for (const wf of SEED_WORKFLOWS) wfStore.upsertWorkflow(wf);
  }
  const cStore = useConstantsStore.getState();
  if (Object.keys(cStore.sets).length === 0) {
    for (const c of SEED_CONSTANTS) cStore.upsertSet(c);
    cStore.setActive(SEED_CONSTANTS[0].id);
  }
}
```

- [ ] **Step 6: Call `seedStoresIfEmpty` from `src/main.tsx` before render**

```tsx
import { seedStoresIfEmpty } from './seeds/seed-store';
seedStoresIfEmpty();
```

- [ ] **Step 7: Verify in browser**

```bash
npm run dev
```
Open devtools → `localStorage` → key `sg-workflows` should contain 5 workflows on first load.

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat(seeds): canonical workflows for cc/loan/bnpl + default constants"
```

---

## Chunk 4: React Flow canvas + custom nodes

### Task 9: React Flow setup with canonical workflow rendering

**Files:**
- Install: `@xyflow/react`.
- Create: `src/components/canvas/FlowCanvas.tsx`, `src/components/canvas/NodeCard.tsx`, `src/components/canvas/nodes/index.ts`, per-node-type React components `src/components/canvas/nodes/*.tsx`.
- Modify: `src/app/workflows/WorkflowsPage.tsx`.

- [ ] **Step 1: Install React Flow**

```bash
npm install @xyflow/react
```

- [ ] **Step 2: Write generic `src/components/canvas/NodeCard.tsx`**

```tsx
import { Handle, Position } from '@xyflow/react';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

type Props = {
  icon: LucideIcon;
  category: 'flow' | 'compute' | 'integration' | 'model' | 'output';
  categoryLabel: string;
  title: string;
  selected?: boolean;
  handles?: { id: string; label?: string; position?: 'bottom' | 'right' }[];
  showTargetHandle?: boolean;
};

const pastel = {
  flow: 'bg-pastel-flow text-violet-700',
  compute: 'bg-pastel-compute text-pink-700',
  integration: 'bg-pastel-integration text-sky-700',
  model: 'bg-pastel-model text-emerald-700',
  output: 'bg-pastel-output text-amber-700',
};

export function NodeCard({
  icon: Icon, category, categoryLabel, title, selected, handles = [{ id: 'default' }], showTargetHandle = true,
}: Props) {
  return (
    <div
      className={cn(
        'flex w-[200px] items-center gap-2.5 rounded-lg bg-surface p-2.5 shadow-node transition',
        selected && 'shadow-node-selected',
      )}
    >
      {showTargetHandle && (
        <Handle type="target" position={Position.Top} className="!h-2 !w-2 !border-0 !bg-slate-300" />
      )}
      <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-md', pastel[category])}>
        <Icon size={16} />
      </div>
      <div className="min-w-0">
        <div className="truncate text-[11px] font-medium uppercase tracking-wide text-text-tertiary">
          {categoryLabel}
        </div>
        <div className="truncate text-[13px] font-semibold text-text-primary">{title}</div>
      </div>
      {handles.map((h, i) => (
        <Handle
          key={h.id}
          id={h.id}
          type="source"
          position={Position.Bottom}
          style={{ left: `${((i + 1) * 100) / (handles.length + 1)}%` }}
          className="!h-2 !w-2 !border-0 !bg-slate-300"
        />
      ))}
    </div>
  );
}
```

- [ ] **Step 3: Write per-type React node components**

For each `NodeType` create a small wrapper. Example for `src/components/canvas/nodes/ScorecardNode.tsx`:

```tsx
import type { NodeProps } from '@xyflow/react';
import { FileSpreadsheet } from 'lucide-react';
import { NodeCard } from '../NodeCard';

export function ScorecardNode({ data, selected }: NodeProps<{ label: string }>) {
  return (
    <NodeCard
      icon={FileSpreadsheet}
      category="compute"
      categoryLabel="Scorecard"
      title={data.label}
      selected={selected}
    />
  );
}
```

Create analogous components for every node type with distinct icon + categoryLabel:

| Type | Icon | Category | Label | Handles |
|---|---|---|---|---|
| start | Play | flow | Start | default (single) |
| end | StopCircle | flow | End | — (no source) |
| split | GitFork | flow | Split | yes, no |
| branch | GitBranchPlus | flow | Branch | A,B,C,D,E (or dynamic from config) |
| assignment | Equal | compute | Assignment | default |
| rule | Workflow | compute | Rule | default |
| decision_table | Table | compute | Decision Table | default |
| scorecard | FileSpreadsheet | compute | Scorecard | default |
| matrix_2d | Grid3x3 | compute | 2D Matrix | default |
| bureau_pull | Database | integration | Bureau Pull | default |
| fraud_check | ShieldAlert | integration | Fraud Check | default |
| internal_data | Layers | integration | Internal Data | default |
| alt_data | Radio | integration | Alt Data | default |
| ml_model | Sparkles | model | ML Model | default |
| policy_rule | Shield | model | Policy Rule | default |
| decision | CheckCircle2 | output | Decision | — (terminal) |
| limit_calc | Calculator | output | Limit Calculator | default |
| pricing_tier | Tag | output | Pricing Tier | default |

Store node handle logic: `split` emits `yes`/`no`, `branch` reads config and emits one handle per band. For MVP, hard-code handle arrays inside each node component (branch reads `data.config.bands`).

- [ ] **Step 4: Write `src/components/canvas/nodes/index.ts`**

```ts
import type { NodeTypes } from '@xyflow/react';
import { StartNode } from './StartNode';
import { EndNode } from './EndNode';
import { SplitNode } from './SplitNode';
import { BranchNode } from './BranchNode';
import { AssignmentNode } from './AssignmentNode';
import { RuleNode } from './RuleNode';
import { DecisionTableNode } from './DecisionTableNode';
import { ScorecardNode } from './ScorecardNode';
import { Matrix2DNode } from './Matrix2DNode';
import { BureauPullNode } from './BureauPullNode';
import { FraudCheckNode } from './FraudCheckNode';
import { InternalDataNode } from './InternalDataNode';
import { AltDataNode } from './AltDataNode';
import { MLModelNode } from './MLModelNode';
import { PolicyRuleNode } from './PolicyRuleNode';
import { DecisionNode } from './DecisionNode';
import { LimitCalcNode } from './LimitCalcNode';
import { PricingTierNode } from './PricingTierNode';

export const nodeTypes: NodeTypes = {
  start: StartNode,
  end: EndNode,
  split: SplitNode,
  branch: BranchNode,
  assignment: AssignmentNode,
  rule: RuleNode,
  decision_table: DecisionTableNode,
  scorecard: ScorecardNode,
  matrix_2d: Matrix2DNode,
  bureau_pull: BureauPullNode,
  fraud_check: FraudCheckNode,
  internal_data: InternalDataNode,
  alt_data: AltDataNode,
  ml_model: MLModelNode,
  policy_rule: PolicyRuleNode,
  decision: DecisionNode,
  limit_calc: LimitCalcNode,
  pricing_tier: PricingTierNode,
};
```

- [ ] **Step 5: Write `src/components/canvas/FlowCanvas.tsx`**

```tsx
import { useCallback } from 'react';
import {
  ReactFlow, Background, BackgroundVariant, Controls, MiniMap,
  addEdge, applyNodeChanges, applyEdgeChanges,
  type Node, type Edge, type Connection, type NodeChange, type EdgeChange,
  ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useWorkflowStore } from '@/store/workflows';
import { useUIStore } from '@/store/ui';
import { nodeTypes } from './nodes';

type Props = { workflowId: string };

export function FlowCanvas({ workflowId }: Props) {
  const wf = useWorkflowStore((s) => s.workflows[workflowId]);
  const updateNodes = useWorkflowStore((s) => s.updateNodes);
  const updateEdges = useWorkflowStore((s) => s.updateEdges);
  const setSelectedNode = useUIStore((s) => s.setSelectedNode);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      if (!wf) return;
      const rfNodes = wf.nodes.map((n) => ({ id: n.id, type: n.type, position: n.position, data: n.data })) as Node[];
      const next = applyNodeChanges(changes, rfNodes);
      updateNodes(workflowId, next.map((n) => ({ id: n.id, type: n.type as any, position: n.position, data: n.data as any })));
    },
    [wf, workflowId, updateNodes],
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      if (!wf) return;
      const next = applyEdgeChanges(changes, wf.edges as unknown as Edge[]);
      updateEdges(workflowId, next as unknown as typeof wf.edges);
    },
    [wf, workflowId, updateEdges],
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      if (!wf) return;
      const next = addEdge({ ...connection, id: `e_${crypto.randomUUID().slice(0, 8)}` }, wf.edges as unknown as Edge[]);
      updateEdges(workflowId, next as unknown as typeof wf.edges);
    },
    [wf, workflowId, updateEdges],
  );

  if (!wf) return <div className="p-6 text-text-secondary">Workflow not found.</div>;

  return (
    <ReactFlowProvider>
      <div className="h-full w-full">
        <ReactFlow
          nodes={wf.nodes.map((n) => ({ id: n.id, type: n.type, position: n.position, data: n.data, selected: false }))}
          edges={wf.edges.map((e) => ({
            id: e.id, source: e.source, target: e.target, sourceHandle: e.sourceHandle,
            label: e.label, type: 'smoothstep',
            style: { stroke: '#CBD5E1', strokeWidth: 1.5 },
            labelBgStyle: { fill: '#FFFFFF', fillOpacity: 1 },
            labelStyle: { fill: '#64748B', fontSize: 11, fontWeight: 500 },
            labelBgPadding: [6, 3],
          }))}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={(_, n) => setSelectedNode(n.id)}
          onPaneClick={() => setSelectedNode(null)}
          fitView
          minZoom={0.3}
          maxZoom={1.5}
          defaultEdgeOptions={{ type: 'smoothstep' }}
          proOptions={{ hideAttribution: true }}
        >
          <Background variant={BackgroundVariant.Dots} gap={16} size={1} color="#E2E4EB" />
          <Controls className="!bg-surface !shadow-card" showInteractive={false} />
          <MiniMap pannable zoomable className="!bg-surface !shadow-card" />
        </ReactFlow>
      </div>
    </ReactFlowProvider>
  );
}
```

- [ ] **Step 6: Update `WorkflowsPage.tsx` to render the Credit Card v3 by default**

```tsx
import { useEffect } from 'react';
import { useWorkflowStore } from '@/store/workflows';
import { useUIStore } from '@/store/ui';
import { FlowCanvas } from '@/components/canvas/FlowCanvas';

export default function WorkflowsPage() {
  const activeProduct = useUIStore((s) => s.activeProduct);
  const list = useWorkflowStore((s) => s.listByProduct(activeProduct));
  const activeId = useWorkflowStore((s) => s.activeWorkflowId);
  const setActive = useWorkflowStore((s) => s.setActive);

  useEffect(() => {
    if (!activeId && list.length > 0) {
      const live = list.find((w) => w.status === 'live') ?? list[0];
      setActive(live.id);
    }
  }, [activeId, list, setActive]);

  if (!activeId) return <div className="p-6 text-text-secondary">No workflows for this product.</div>;
  return <FlowCanvas workflowId={activeId} />;
}
```

- [ ] **Step 7: Run dev server and verify canvas**

```bash
npm run dev
```
Expected: `/workflows` shows the Credit Card v2 or v3 workflow as cards on a dotted grid, connected with lines. Drag a node — it persists. Click a node — selected state should be stored (we'll show the panel next task).

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat(canvas): React Flow with custom node cards for all 18 types"
```

---

### Task 10: Edge labels (Yes / No, continue) and status banner

**Files:**
- Modify: `src/components/canvas/FlowCanvas.tsx` (edge rendering tweaks, ensure labels visible).
- Modify: `src/components/layout/TopBar.tsx` (read active workflow name for breadcrumb).

- [ ] **Step 1: Update `TopBar.tsx` to reflect active workflow**

Replace hard-coded breadcrumb with a selector from the workflow store:

```tsx
import { useWorkflowStore } from '@/store/workflows';
import { useUIStore } from '@/store/ui';
// ...
const wf = useWorkflowStore((s) => (s.activeWorkflowId ? s.workflows[s.activeWorkflowId] : null));
const product = useUIStore((s) => s.activeProduct);
const productLabel = { credit_card: 'Credit Card', unsecured_loan: 'Unsecured Loan', bnpl: 'BNPL' }[product];
// use wf?.name and wf?.version in the breadcrumb span
```

- [ ] **Step 2: Verify edge labels render on Yes/No split**

In browser, confirm two chip-style labels «Yes» / «No, continue» appear on edges out of split nodes on Credit Card v3. If invisible, check `label` props passed to `ReactFlow` edges in FlowCanvas.

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat(canvas): dynamic breadcrumb + verified edge labels"
```

---

### Task 11: Product switcher in TopBar

**Files:**
- Create: `src/components/layout/ProductSwitcher.tsx`.
- Modify: `src/components/layout/TopBar.tsx`.

- [ ] **Step 1: Write `ProductSwitcher.tsx`**

```tsx
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useUIStore } from '@/store/ui';
import { useWorkflowStore } from '@/store/workflows';
import type { Product } from '@/engine/workflow-types';
import { cn } from '@/lib/utils';

const LABELS: Record<Product, string> = {
  credit_card: 'Credit Card',
  unsecured_loan: 'Unsecured Loan',
  bnpl: 'BNPL',
};

export function ProductSwitcher() {
  const product = useUIStore((s) => s.activeProduct);
  const setProduct = useUIStore((s) => s.setActiveProduct);
  const setActive = useWorkflowStore((s) => s.setActive);
  const listByProduct = useWorkflowStore((s) => s.listByProduct);
  const [open, setOpen] = useState(false);

  const choose = (p: Product) => {
    setProduct(p);
    const list = listByProduct(p);
    const live = list.find((w) => w.status === 'live') ?? list[0] ?? null;
    setActive(live?.id ?? null);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((x) => !x)}
        className="inline-flex items-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs font-medium text-text-primary hover:border-border-strong"
      >
        {LABELS[product]}
        <ChevronDown size={12} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-20 mt-1 w-44 rounded-md border border-border bg-surface shadow-card">
          {(Object.keys(LABELS) as Product[]).map((p) => (
            <button
              key={p}
              onClick={() => choose(p)}
              className={cn(
                'flex w-full items-center justify-between px-3 py-2 text-xs hover:bg-slate-50',
                p === product && 'font-semibold text-primary',
              )}
            >
              {LABELS[p]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Embed in TopBar**

Insert `<ProductSwitcher />` between breadcrumb and action buttons on the right.

- [ ] **Step 3: Verify switching**

Run dev server, click switcher → pick Unsecured Loan → canvas should render the pre-seeded Unsecured workflow. Cycle through all three products.

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat(layout): product switcher in top bar"
```

---

## Chunk 5: Side panels (Add a node + Node settings)

### Task 12: Add-a-node panel

**Files:**
- Create: `src/components/panels/AddNodePanel.tsx`, `src/components/panels/node-catalog.ts`, `src/components/panels/RightPanel.tsx`.
- Modify: `src/app/workflows/WorkflowsPage.tsx`.

- [ ] **Step 1: Write `node-catalog.ts`**

```ts
import type { LucideIcon } from 'lucide-react';
import {
  Play, StopCircle, GitFork, GitBranchPlus, Equal, Workflow,
  Table, FileSpreadsheet, Grid3x3, Database, ShieldAlert, Layers,
  Radio, Sparkles, Shield, CheckCircle2, Calculator, Tag,
} from 'lucide-react';
import type { NodeType, NodeCategory } from '@/engine/workflow-types';

export type CatalogEntry = {
  type: NodeType;
  category: NodeCategory;
  categoryLabel: string;
  title: string;
  description: string;
  icon: LucideIcon;
  defaultConfig: Record<string, unknown>;
};

export const CATALOG: CatalogEntry[] = [
  { type: 'assignment', category: 'compute', categoryLabel: 'Assignment', title: 'Assignment',
    description: 'Assign, update, or calculate values', icon: Equal,
    defaultConfig: { assignments: [{ var: 'new_var', expression: '0' }] } },
  { type: 'split', category: 'flow', categoryLabel: 'Split', title: 'Split',
    description: 'Split data based on conditions', icon: GitFork,
    defaultConfig: { expression: 'true' } },
  { type: 'rule', category: 'compute', categoryLabel: 'Rule', title: 'Rule',
    description: 'Set values based on conditions', icon: Workflow,
    defaultConfig: { when: 'true', then: {}, else: {} } },
  { type: 'scorecard', category: 'compute', categoryLabel: 'Scorecard', title: 'Scorecard',
    description: 'Calculate score from weighted factors', icon: FileSpreadsheet,
    defaultConfig: { weights: {}, intercept: 0, pdo: 20, base_score: 600, output_var: 'score' } },
  { type: 'decision_table', category: 'compute', categoryLabel: 'Decision Table', title: 'Decision Table',
    description: 'Express multi-conditions with multiple results per case', icon: Table,
    defaultConfig: { rows: [], default_result: {} } },
  { type: 'matrix_2d', category: 'compute', categoryLabel: '2D Matrix', title: '2D Matrix',
    description: 'Define a result based on two conditions', icon: Grid3x3,
    defaultConfig: { x_var: '', y_var: '', x_bins: [], y_bins: [], values: [[]], output_var: 'result' } },
  { type: 'ml_model', category: 'model', categoryLabel: 'AI', title: 'AI',
    description: 'Use advanced AI models in your decision flow', icon: Sparkles,
    defaultConfig: { model_id: 'pd_v1', output_var: 'pd_score' } },
  { type: 'bureau_pull', category: 'integration', categoryLabel: 'Integration', title: 'Bureau Pull',
    description: 'Pull credit bureau data', icon: Database,
    defaultConfig: { provider: 'experian', hard: true } },
  { type: 'fraud_check', category: 'integration', categoryLabel: 'Integration', title: 'Fraud Check',
    description: 'Run fraud screening', icon: ShieldAlert, defaultConfig: {} },
  { type: 'internal_data', category: 'integration', categoryLabel: 'Integration', title: 'Internal Data',
    description: 'Fetch existing-customer behaviour', icon: Layers, defaultConfig: {} },
  { type: 'alt_data', category: 'integration', categoryLabel: 'Integration', title: 'Alt Data',
    description: 'Open banking and alt signals', icon: Radio, defaultConfig: {} },
  { type: 'policy_rule', category: 'model', categoryLabel: 'Policy', title: 'Policy Rule',
    description: 'Hard cutoffs (age, income, blacklist)', icon: Shield,
    defaultConfig: { rules: [], output_var: 'policy_pass' } },
  { type: 'decision', category: 'output', categoryLabel: 'Output', title: 'Decision',
    description: 'Approve / Decline / Refer', icon: CheckCircle2,
    defaultConfig: { outcome: 'approve', reason_code: '' } },
  { type: 'limit_calc', category: 'output', categoryLabel: 'Output', title: 'Limit Calculator',
    description: 'Compute approved credit limit', icon: Calculator,
    defaultConfig: { expression: 'income_monthly * 0.3', output_var: 'credit_limit' } },
  { type: 'pricing_tier', category: 'output', categoryLabel: 'Output', title: 'Pricing Tier',
    description: 'APR / rate by score band', icon: Tag,
    defaultConfig: { band_var: 'score_band', tiers: [], output_var: 'apr' } },
  { type: 'branch', category: 'flow', categoryLabel: 'Branch', title: 'Branch',
    description: 'Multi-way split on value bands', icon: GitBranchPlus,
    defaultConfig: { var: '', bands: [] } },
  { type: 'start', category: 'flow', categoryLabel: 'Flow', title: 'Start',
    description: 'Entry point', icon: Play, defaultConfig: {} },
  { type: 'end', category: 'flow', categoryLabel: 'Flow', title: 'End',
    description: 'Terminal output', icon: StopCircle, defaultConfig: {} },
];
```

- [ ] **Step 2: Write `AddNodePanel.tsx`**

```tsx
import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { CATALOG, type CatalogEntry } from './node-catalog';
import { useWorkflowStore } from '@/store/workflows';
import { useUIStore } from '@/store/ui';
import { cn } from '@/lib/utils';

const pastel = {
  flow: 'bg-pastel-flow text-violet-700',
  compute: 'bg-pastel-compute text-pink-700',
  integration: 'bg-pastel-integration text-sky-700',
  model: 'bg-pastel-model text-emerald-700',
  output: 'bg-pastel-output text-amber-700',
};

export function AddNodePanel() {
  const [q, setQ] = useState('');
  const close = () => useUIStore.getState().setRightPanel('closed');
  const activeId = useWorkflowStore((s) => s.activeWorkflowId);
  const updateNodes = useWorkflowStore((s) => s.updateNodes);
  const wf = useWorkflowStore((s) => (activeId ? s.workflows[activeId] : null));

  const filtered = useMemo(
    () =>
      CATALOG.filter(
        (e) =>
          e.title.toLowerCase().includes(q.toLowerCase()) ||
          e.description.toLowerCase().includes(q.toLowerCase()),
      ),
    [q],
  );

  const addNode = (entry: CatalogEntry) => {
    if (!wf || !activeId) return;
    const nextId = `n_${crypto.randomUUID().slice(0, 6)}`;
    updateNodes(activeId, [
      ...wf.nodes,
      {
        id: nextId,
        type: entry.type,
        position: { x: 80, y: 80 },
        data: { label: entry.title, config: { ...entry.defaultConfig } },
      },
    ]);
  };

  return (
    <div className="flex h-full w-80 flex-col border-l border-border bg-surface">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold">Add a node</h2>
        <button onClick={close} className="rounded p-1 text-text-tertiary hover:bg-slate-100">
          <X size={14} />
        </button>
      </div>
      <div className="border-b border-border p-3">
        <div className="relative">
          <Search size={14} className="absolute left-2.5 top-2.5 text-text-tertiary" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search Node types..."
            className="w-full rounded-md border border-border bg-canvas py-1.5 pl-8 pr-3 text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary-ring"
          />
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {filtered.map((e) => (
          <button
            key={e.type}
            onClick={() => addNode(e)}
            className="flex w-full items-center gap-3 rounded-md p-2 text-left hover:bg-slate-50"
          >
            <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-md', pastel[e.category])}>
              <e.icon size={16} />
            </div>
            <div className="min-w-0">
              <div className="truncate text-[13px] font-semibold">{e.title}</div>
              <div className="truncate text-xs text-text-secondary">{e.description}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Write `RightPanel.tsx`**

```tsx
import { useUIStore } from '@/store/ui';
import { AddNodePanel } from './AddNodePanel';
import { NodeSettingsPanel } from './NodeSettingsPanel';

export function RightPanel() {
  const mode = useUIStore((s) => s.rightPanel);
  if (mode === 'closed') return null;
  if (mode === 'add-node') return <AddNodePanel />;
  return <NodeSettingsPanel />;
}
```

- [ ] **Step 4: Add «+ Add node» button to `WorkflowsPage.tsx` layout**

Wrap `<FlowCanvas />` in a flex container plus a floating button and the right panel.

```tsx
import { useEffect } from 'react';
import { Plus } from 'lucide-react';
import { useWorkflowStore } from '@/store/workflows';
import { useUIStore } from '@/store/ui';
import { FlowCanvas } from '@/components/canvas/FlowCanvas';
import { RightPanel } from '@/components/panels/RightPanel';

export default function WorkflowsPage() {
  const activeProduct = useUIStore((s) => s.activeProduct);
  const list = useWorkflowStore((s) => s.listByProduct(activeProduct));
  const activeId = useWorkflowStore((s) => s.activeWorkflowId);
  const setActive = useWorkflowStore((s) => s.setActive);
  const openAdd = () => useUIStore.getState().setRightPanel('add-node');

  useEffect(() => {
    if (!activeId && list.length > 0) {
      setActive((list.find((w) => w.status === 'live') ?? list[0]).id);
    }
  }, [activeId, list, setActive]);

  if (!activeId) return <div className="p-6 text-text-secondary">No workflows for this product.</div>;

  return (
    <div className="relative flex h-full">
      <div className="relative min-w-0 flex-1">
        <FlowCanvas workflowId={activeId} />
        <button
          onClick={openAdd}
          className="absolute right-4 top-4 z-10 inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-white shadow-card hover:bg-primary-hover"
        >
          <Plus size={13} />
          Add a node
        </button>
      </div>
      <RightPanel />
    </div>
  );
}
```

- [ ] **Step 5: Stub `NodeSettingsPanel.tsx`** (fleshed out next task)

Create empty shell to satisfy the import:

```tsx
export function NodeSettingsPanel() {
  return <div className="w-80 border-l border-border bg-surface p-4 text-sm text-text-secondary">Node settings (tbd)</div>;
}
```

- [ ] **Step 6: Verify**

Run dev server, open Workflows, click `+ Add a node`, see catalog, search. Click any — new node appears on canvas (top-left). Drag it into place, connect it. Panel closes with `X`.

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat(panels): add-a-node catalog + right panel shell"
```

---

### Task 13: Node settings panel (per-type config editors)

**Files:**
- Modify: `src/components/panels/NodeSettingsPanel.tsx`.
- Create: `src/components/panels/editors/*.tsx` — one editor per node type that has interesting config.

- [ ] **Step 1: Rewrite `NodeSettingsPanel.tsx` as a dispatcher**

```tsx
import { X } from 'lucide-react';
import { useWorkflowStore } from '@/store/workflows';
import { useUIStore } from '@/store/ui';
import { editorFor } from './editors';

export function NodeSettingsPanel() {
  const activeId = useWorkflowStore((s) => s.activeWorkflowId);
  const nodeId = useUIStore((s) => s.selectedNodeId);
  const wf = useWorkflowStore((s) => (activeId ? s.workflows[activeId] : null));
  const node = wf && nodeId ? wf.nodes.find((n) => n.id === nodeId) : null;
  const close = () => useUIStore.getState().setSelectedNode(null);

  if (!node || !wf) return null;
  const Editor = editorFor(node.type);

  return (
    <div className="flex h-full w-96 flex-col border-l border-border bg-surface">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div>
          <div className="text-[11px] uppercase tracking-wide text-text-tertiary">{node.type}</div>
          <h2 className="text-sm font-semibold">{node.data.label}</h2>
        </div>
        <button onClick={close} className="rounded p-1 text-text-tertiary hover:bg-slate-100">
          <X size={14} />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <Editor workflowId={wf.id} node={node} />
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Write common editor primitives**

`src/components/panels/editors/common.tsx`:
```tsx
export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className="mb-3">
      <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-text-secondary">
        {label}
      </label>
      {children}
      {hint && <div className="mt-1 text-[11px] text-text-tertiary">{hint}</div>}
    </div>
  );
}

export const inputCls =
  'w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary-ring';
```

- [ ] **Step 3: Write `src/components/panels/editors/index.ts` dispatcher**

```ts
import type { NodeType, WorkflowNode } from '@/engine/workflow-types';
import { LabelEditor } from './LabelEditor';
import { SplitEditor } from './SplitEditor';
import { ScorecardEditor } from './ScorecardEditor';
import { PolicyRuleEditor } from './PolicyRuleEditor';
import { DecisionEditor } from './DecisionEditor';
import { Matrix2DEditor } from './Matrix2DEditor';
import { AssignmentEditor } from './AssignmentEditor';
import { LimitCalcEditor } from './LimitCalcEditor';
import { PricingTierEditor } from './PricingTierEditor';
import { BranchEditor } from './BranchEditor';

export type EditorProps = { workflowId: string; node: WorkflowNode };

export function editorFor(type: NodeType): React.FC<EditorProps> {
  switch (type) {
    case 'split': return SplitEditor;
    case 'scorecard': return ScorecardEditor;
    case 'policy_rule': return PolicyRuleEditor;
    case 'decision': return DecisionEditor;
    case 'matrix_2d': return Matrix2DEditor;
    case 'assignment': return AssignmentEditor;
    case 'limit_calc': return LimitCalcEditor;
    case 'pricing_tier': return PricingTierEditor;
    case 'branch': return BranchEditor;
    default: return LabelEditor;
  }
}
```

- [ ] **Step 4: Write each editor**

Each editor binds to the store and calls `updateNodeConfig`. Template:

`LabelEditor.tsx`:
```tsx
import { useWorkflowStore } from '@/store/workflows';
import { Field, inputCls } from './common';
import type { EditorProps } from './index';

export function LabelEditor({ workflowId, node }: EditorProps) {
  const update = useWorkflowStore((s) => s.upsertWorkflow);
  const wf = useWorkflowStore((s) => s.workflows[workflowId]);
  const setLabel = (label: string) => {
    if (!wf) return;
    update({ ...wf, nodes: wf.nodes.map((n) => (n.id === node.id ? { ...n, data: { ...n.data, label } } : n)) });
  };
  return (
    <>
      <Field label="Label">
        <input className={inputCls} value={node.data.label} onChange={(e) => setLabel(e.target.value)} />
      </Field>
      <div className="text-xs text-text-tertiary">No configurable options for this node type.</div>
    </>
  );
}
```

`SplitEditor.tsx`:
```tsx
import { useWorkflowStore } from '@/store/workflows';
import { Field, inputCls } from './common';
import type { EditorProps } from './index';

export function SplitEditor({ workflowId, node }: EditorProps) {
  const updateNodeConfig = useWorkflowStore((s) => s.updateNodeConfig);
  const cfg = node.data.config as { expression: string };
  return (
    <Field label="Condition" hint="JS-like expression. Available vars: fico, dti, age, income_monthly, + any upstream vars.">
      <input
        className={inputCls + ' font-mono'}
        value={cfg.expression ?? ''}
        onChange={(e) => updateNodeConfig(workflowId, node.id, { ...cfg, expression: e.target.value })}
      />
    </Field>
  );
}
```

`PolicyRuleEditor.tsx`, `ScorecardEditor.tsx`, `Matrix2DEditor.tsx`, `AssignmentEditor.tsx`, `DecisionEditor.tsx`, `LimitCalcEditor.tsx`, `PricingTierEditor.tsx`, `BranchEditor.tsx`: similar shape. Render editable rows for rules, weight tables, bins/values tables, expressions, outcomes. Keep UI pragmatic — plain HTML table with inputs, `+` button to append row, `×` to remove. Target ~40-80 LOC each; no fancy form library.

Minimum requirement for each: (a) label field, (b) ability to modify all primary config keys from the spec, (c) changes persist through `updateNodeConfig`.

- [ ] **Step 5: Wire `setSelectedNode` → right panel opens in «node-settings»**

This was already done in `ui.ts` store. Verify by clicking a node on the canvas — right panel should appear and show the corresponding editor.

- [ ] **Step 6: Test edits**

Click `PD Scorecard` in Credit Card v3 → change `intercept` or a weight → confirm the value persists (refresh page; LocalStorage should hold it). Then click `+ Add a node` button — confirm right panel swaps back to catalog.

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat(panels): node settings with per-type editors"
```

---

### Task 14: Delete + fork workflow actions

**Files:**
- Modify: `src/components/layout/TopBar.tsx` (add `⋯` menu with Fork / Delete).
- Create: `src/components/layout/WorkflowActions.tsx`.

- [ ] **Step 1: Write `WorkflowActions.tsx`**

```tsx
import { useState } from 'react';
import { MoreHorizontal, GitBranch, Trash2 } from 'lucide-react';
import { useWorkflowStore } from '@/store/workflows';

export function WorkflowActions() {
  const [open, setOpen] = useState(false);
  const activeId = useWorkflowStore((s) => s.activeWorkflowId);
  const fork = useWorkflowStore((s) => s.forkWorkflow);
  const del = useWorkflowStore((s) => s.deleteWorkflow);
  const setActive = useWorkflowStore((s) => s.setActive);
  if (!activeId) return null;

  const onFork = () => {
    const id = fork(activeId);
    if (id) setActive(id);
    setOpen(false);
  };
  const onDelete = () => {
    if (!confirm('Delete this workflow?')) return;
    del(activeId);
    setActive(null);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button onClick={() => setOpen((x) => !x)} className="rounded-md p-1.5 text-text-tertiary hover:bg-slate-100">
        <MoreHorizontal size={16} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-20 mt-1 w-40 rounded-md border border-border bg-surface shadow-card">
          <button onClick={onFork} className="flex w-full items-center gap-2 px-3 py-2 text-xs hover:bg-slate-50">
            <GitBranch size={13} /> Fork as new version
          </button>
          <button onClick={onDelete} className="flex w-full items-center gap-2 px-3 py-2 text-xs text-negative hover:bg-rose-50">
            <Trash2 size={13} /> Delete
          </button>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Insert `<WorkflowActions />` into TopBar right-cluster**

- [ ] **Step 3: Verify**

Click `⋯` → Fork → new draft appears (breadcrumb shows `v4` or next). Edit it, verify separation from parent.

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat(layout): fork + delete workflow actions"
```

---

## Chunk 6: Simulation run modal + results drawer

### Task 15: Run simulation modal

**Files:**
- Install shadcn primitives — generate locally.
- Create: `src/components/ui/dialog.tsx`, `src/components/ui/button.tsx`, `src/components/ui/select.tsx`, `src/components/ui/checkbox.tsx` (copy idiomatic shadcn implementations).
- Create: `src/components/simulation/RunModal.tsx`, `src/components/simulation/run-sim.ts`.
- Modify: `src/components/layout/TopBar.tsx` (wire `Run simulation` to open modal).

- [ ] **Step 1: Install Radix primitives needed**

```bash
npm install @radix-ui/react-dialog @radix-ui/react-checkbox @radix-ui/react-select
```

- [ ] **Step 2: Write minimal `Dialog`, `Button`, `Checkbox` components**

Pull from shadcn reference (standard copies). Keep ~30-60 LOC each. No need to run shadcn CLI — copy the files by hand into `src/components/ui/`.

- [ ] **Step 3: Write `src/components/simulation/run-sim.ts`**

```ts
import { executeWorkflow } from '@/engine/execute';
import { aggregate } from '@/engine/metrics';
import { generateDataset } from '@/engine/seed-data';
import type { DatasetPreset } from '@/engine/types';
import type { Workflow } from '@/engine/workflow-types';
import type { RunResult } from '@/store/simulations';

type Args = {
  workflows: Workflow[];
  datasetPreset: DatasetPreset;
  datasetSize: number;
  seed: number;
  constantsOverride?: Record<string, unknown>;
};

export function runSimulation({
  workflows, datasetPreset, datasetSize, seed, constantsOverride = {},
}: Args): RunResult {
  const dataset = generateDataset(datasetPreset, datasetSize, seed);

  const workflowRuns = workflows.map((wf) => {
    const traces = dataset.applicants.map((a) =>
      executeWorkflow(wf, a as unknown as Record<string, unknown>, constantsOverride),
    );
    const metrics = aggregate(dataset.applicants, traces);
    return { workflowId: wf.id, workflowName: wf.name, version: wf.version, metrics, traces };
  });

  return {
    id: `run_${crypto.randomUUID().slice(0, 8)}`,
    createdAt: new Date().toISOString(),
    datasetPreset,
    datasetSize,
    seed,
    workflowRuns,
  };
}
```

- [ ] **Step 4: Write `src/components/simulation/RunModal.tsx`**

```tsx
import { useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useWorkflowStore } from '@/store/workflows';
import { useUIStore } from '@/store/ui';
import { useSimulationStore } from '@/store/simulations';
import { runSimulation } from './run-sim';
import type { DatasetPreset } from '@/engine/types';

const PRESETS: { value: DatasetPreset; label: string; size: number }[] = [
  { value: 'historical_q4', label: 'Historical 2024 Q4', size: 10000 },
  { value: 'stress_macro', label: 'Stress +3% macro', size: 10000 },
  { value: 'current_sample', label: 'Current sample', size: 5000 },
];

export function RunModalTrigger() {
  const [open, setOpen] = useState(false);
  const product = useUIStore((s) => s.activeProduct);
  const list = useWorkflowStore((s) => s.listByProduct(product));
  const [preset, setPreset] = useState<DatasetPreset>('historical_q4');
  const [seed, setSeed] = useState(42);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const addRun = useSimulationStore((s) => s.addRun);
  const setDrawerOpen = useUIStore((s) => s.setResultsDrawerOpen);
  const presetMeta = useMemo(() => PRESETS.find((p) => p.value === preset)!, [preset]);

  const run = () => {
    const wfs = list.filter((w) => selected[w.id]);
    if (wfs.length === 0) return;
    const result = runSimulation({
      workflows: wfs, datasetPreset: preset, datasetSize: presetMeta.size, seed,
    });
    addRun(result);
    setDrawerOpen(true);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="primary">
          <Play size={13} className="mr-1" /> Run simulation
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Configure run</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div>
            <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-text-secondary">
              Versions to compare
            </div>
            <div className="space-y-1 rounded-md border border-border p-2">
              {list.map((w) => (
                <label key={w.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={!!selected[w.id]}
                    onChange={(e) => setSelected((s) => ({ ...s, [w.id]: e.target.checked }))}
                  />
                  <span>{w.name} · v{w.version} · <span className="text-text-tertiary">{w.status}</span></span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-text-secondary">Dataset</div>
            <select className="w-full rounded-md border border-border px-2 py-1.5 text-sm" value={preset} onChange={(e) => setPreset(e.target.value as DatasetPreset)}>
              {PRESETS.map((p) => <option key={p.value} value={p.value}>{p.label} ({p.size.toLocaleString()})</option>)}
            </select>
          </div>
          <div>
            <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-text-secondary">Random seed</div>
            <input type="number" className="w-40 rounded-md border border-border px-2 py-1.5 text-sm font-mono" value={seed} onChange={(e) => setSeed(Number(e.target.value))} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="primary" onClick={run}>Run</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

- [ ] **Step 5: Replace top-bar `Run simulation` button with `<RunModalTrigger />`**

- [ ] **Step 6: Verify**

Run dev → click Run simulation → modal opens → pick two workflows → Run. Wait < 2 s → expect a visible console log or the drawer state flip. (Drawer UI comes next task.)

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat(sim): run modal with dataset + seed + multi-version select"
```

---

### Task 16: Results drawer with KPI Summary tab

**Files:**
- Create: `src/components/simulation/ResultsDrawer.tsx`, `src/components/simulation/KpiTable.tsx`.
- Modify: `src/app/workflows/WorkflowsPage.tsx` (mount drawer).

- [ ] **Step 1: Write `KpiTable.tsx`**

```tsx
import { useSimulationStore } from '@/store/simulations';
import { fmt } from '@/lib/utils';
import { cn } from '@/lib/utils';

type Direction = 'up-good' | 'down-good';
type Row = {
  key: keyof import('@/engine/metrics').AggregateMetrics;
  label: string;
  format: (v: number) => string;
  delta: (base: number, cur: number) => string;
  direction: Direction;
};

const ROWS: Row[] = [
  { key: 'approval_rate', label: 'Approval rate', format: (v) => fmt.pct(v), delta: (b, c) => fmt.pp(c - b), direction: 'up-good' },
  { key: 'bad_rate', label: 'Bad rate (sim 12m)', format: (v) => fmt.pct(v), delta: (b, c) => fmt.pp(c - b), direction: 'down-good' },
  { key: 'avg_limit', label: 'Avg limit', format: (v) => fmt.money(v), delta: (b, c) => fmt.money(c - b), direction: 'up-good' },
  { key: 'risk_adjusted_revenue', label: 'Risk-adj. revenue / app', format: (v) => fmt.money(v), delta: (b, c) => fmt.money(c - b), direction: 'up-good' },
  { key: 'avg_apr', label: 'Avg APR', format: (v) => `${v.toFixed(2)}%`, delta: (b, c) => `${(c - b).toFixed(2)}pp`, direction: 'down-good' },
  { key: 'auto_decision_rate', label: 'Auto-decision rate', format: (v) => fmt.pct(v), delta: (b, c) => fmt.pp(c - b), direction: 'up-good' },
  { key: 'gini', label: 'Gini', format: (v) => v.toFixed(3), delta: (b, c) => (c - b).toFixed(3), direction: 'up-good' },
];

export function KpiTable() {
  const run = useSimulationStore((s) => (s.latestRunId ? s.runs[s.latestRunId] : null));
  if (!run || run.workflowRuns.length === 0) return <div className="p-6 text-text-secondary">No run yet.</div>;

  const [base, ...rest] = run.workflowRuns;

  return (
    <div className="overflow-auto">
      <table className="min-w-full text-sm">
        <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-text-secondary">
          <tr>
            <th className="px-3 py-2 text-left">Metric</th>
            <th className="px-3 py-2 text-right">{base.workflowName} v{base.version}</th>
            {rest.map((wr) => (
              <th key={wr.workflowId} className="px-3 py-2 text-right" colSpan={2}>
                {wr.workflowName} v{wr.version}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => {
            const baseVal = base.metrics[row.key] as number;
            return (
              <tr key={row.key} className="border-t border-border">
                <td className="px-3 py-2 font-medium">{row.label}</td>
                <td className="px-3 py-2 text-right font-mono">{row.format(baseVal)}</td>
                {rest.map((wr) => {
                  const val = wr.metrics[row.key] as number;
                  const d = val - baseVal;
                  const good = (row.direction === 'up-good' && d > 0) || (row.direction === 'down-good' && d < 0);
                  const bad = d !== 0 && !good;
                  return (
                    <>
                      <td key={`${wr.workflowId}-v`} className="px-3 py-2 text-right font-mono">{row.format(val)}</td>
                      <td key={`${wr.workflowId}-d`} className={cn('px-3 py-2 text-right font-mono text-xs',
                        good && 'text-positive', bad && 'text-negative')}>
                        {row.delta(baseVal, val)}
                      </td>
                    </>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
```

- [ ] **Step 2: Write `ResultsDrawer.tsx`**

```tsx
import { useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { useUIStore } from '@/store/ui';
import { useSimulationStore } from '@/store/simulations';
import { cn } from '@/lib/utils';
import { KpiTable } from './KpiTable';

const TABS = ['KPI Summary', 'Distributions', 'Per-segment', 'Reason codes', 'Raw output'] as const;
type Tab = typeof TABS[number];

export function ResultsDrawer() {
  const open = useUIStore((s) => s.resultsDrawerOpen);
  const setOpen = useUIStore((s) => s.setResultsDrawerOpen);
  const run = useSimulationStore((s) => (s.latestRunId ? s.runs[s.latestRunId] : null));
  const [tab, setTab] = useState<Tab>('KPI Summary');

  if (!open) return null;
  return (
    <div className="absolute bottom-0 left-0 right-0 z-10 h-[70vh] border-t border-border bg-surface shadow-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-2">
        <div className="flex items-center gap-4">
          <h3 className="text-sm font-semibold">Run results</h3>
          <span className="text-xs text-text-tertiary">
            {run?.datasetPreset} · {run?.datasetSize.toLocaleString()} applicants · seed {run?.seed}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setOpen(false)} className="rounded p-1 text-text-tertiary hover:bg-slate-100">
            <ChevronDown size={14} />
          </button>
          <button onClick={() => setOpen(false)} className="rounded p-1 text-text-tertiary hover:bg-slate-100">
            <X size={14} />
          </button>
        </div>
      </div>
      <div className="border-b border-border px-4">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'mr-1 border-b-2 px-3 py-2 text-xs font-medium transition',
              tab === t ? 'border-primary text-primary' : 'border-transparent text-text-secondary hover:text-text-primary',
            )}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-hidden p-4">
        {tab === 'KPI Summary' && <KpiTable />}
        {tab !== 'KPI Summary' && <div className="text-xs text-text-tertiary">Tab implementation: see next task.</div>}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Mount `<ResultsDrawer />` in WorkflowsPage**

Inside the main flex div, after `<RightPanel />`.

- [ ] **Step 4: Verify end-to-end**

Run dev → Run simulation modal → pick v2 + v3 → Run. Drawer appears, KPI Summary shows with deltas. Refresh — drawer closes, but run persists in LocalStorage.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat(sim): results drawer + KPI summary table"
```

---

### Task 17: Distributions, per-segment, reason codes, raw output tabs

**Files:**
- Create: `src/components/simulation/Distributions.tsx`, `PerSegment.tsx`, `ReasonCodes.tsx`, `RawOutput.tsx`.
- Install: already have Recharts (install now if missing).
- Modify: `ResultsDrawer.tsx`.

- [ ] **Step 1: Install Recharts**

```bash
npm install recharts
```

- [ ] **Step 2: Write `Distributions.tsx`**

Two side-by-side Recharts `<BarChart>`s: FICO distribution of approved applicants, one per version. Bucket by 20-point FICO bands.

```tsx
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { useSimulationStore } from '@/store/simulations';

export function Distributions() {
  const run = useSimulationStore((s) => (s.latestRunId ? s.runs[s.latestRunId] : null));
  if (!run) return null;
  const buckets = Array.from({ length: 14 }, (_, i) => 520 + i * 20);
  const data = buckets.map((b) => {
    const row: Record<string, unknown> = { bucket: `${b}–${b + 20}` };
    for (const wr of run.workflowRuns) {
      row[`v${wr.version}`] = wr.traces.filter((t) => {
        if (t.decision !== 'approve') return false;
        const fico = Number((t.vars.bureau_fico ?? t.vars.fico ?? 0) as number);
        return fico >= b && fico < b + 20;
      }).length;
    }
    return row;
  });
  return (
    <div className="h-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EE" />
          <XAxis dataKey="bucket" fontSize={11} />
          <YAxis fontSize={11} />
          <Tooltip />
          <Legend />
          {run.workflowRuns.map((wr, i) => (
            <Bar key={wr.workflowId} dataKey={`v${wr.version}`} fill={i === 0 ? '#CBD5E1' : '#5B4FE0'} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
```

- [ ] **Step 3: Write `PerSegment.tsx`**

Heatmap: rows = score bands (A-E), cols = income tier (Low/Mid/High), cells = approval rate. Use HTML table with background-color interpolation.

```tsx
import { useSimulationStore } from '@/store/simulations';
import { fmt } from '@/lib/utils';

const bands = ['A', 'B', 'C', 'D', 'E'];
const tiers = [
  { label: 'Low (<$3k/mo)', test: (inc: number) => inc < 3000 },
  { label: 'Mid ($3–$7k)', test: (inc: number) => inc >= 3000 && inc < 7000 },
  { label: 'High ($7k+)', test: (inc: number) => inc >= 7000 },
];

const color = (rate: number) => {
  const hue = 140; // green
  const light = 95 - rate * 45; // 95 (pale) → 50 (saturated)
  return `hsl(${hue} 55% ${light}%)`;
};

export function PerSegment() {
  const run = useSimulationStore((s) => (s.latestRunId ? s.runs[s.latestRunId] : null));
  if (!run) return null;
  const wr = run.workflowRuns[0];
  return (
    <table className="w-full text-xs">
      <thead>
        <tr>
          <th className="p-2 text-left">Score band</th>
          {tiers.map((t) => <th key={t.label} className="p-2 text-center">{t.label}</th>)}
        </tr>
      </thead>
      <tbody>
        {bands.map((b) => (
          <tr key={b}>
            <td className="p-2 font-semibold">{b}</td>
            {tiers.map((t) => {
              const tc = wr.traces.filter((tr) => {
                const band = String(tr.vars.score_band ?? '');
                const inc = Number(tr.vars.income_monthly ?? 0);
                return band === b && t.test(inc);
              });
              const appr = tc.length === 0 ? 0 : tc.filter((tr) => tr.decision === 'approve').length / tc.length;
              return (
                <td key={t.label} className="p-2 text-center font-mono" style={{ backgroundColor: color(appr) }}>
                  {fmt.pct(appr)}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

- [ ] **Step 4: Write `ReasonCodes.tsx`**

Top-10 table: reason code, count per version, Δ.

- [ ] **Step 5: Write `RawOutput.tsx`**

Virtualized-lite table: first 200 traces, columns = applicantId + decision per version + diff marker. Simple `table` is fine for 200 rows.

- [ ] **Step 6: Wire into ResultsDrawer**

Replace the «Tab implementation: see next task.» placeholder with a switch on `tab`.

- [ ] **Step 7: Verify**

Click through all tabs after a run. Each renders cleanly. Tooltip on bars works. Heatmap shows variation.

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat(sim): distributions, per-segment heatmap, reason codes, raw output tabs"
```

---

## Chunk 7: Risk constants panel + simulations history

### Task 18: Risk constants editor with impact preview

**Files:**
- Create: `src/app/constants/ConstantsPage.tsx` (replacing placeholder), `src/app/constants/ConstantsTree.tsx`, `src/app/constants/ConstantEditor.tsx`, `src/app/constants/ImpactPreview.tsx`.
- Create: `src/lib/debounce.ts`.

- [ ] **Step 1: Write `src/lib/debounce.ts`**

```ts
export function debounce<A extends unknown[]>(fn: (...args: A) => void, ms: number) {
  let t: ReturnType<typeof setTimeout> | null = null;
  return (...args: A) => {
    if (t) clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}
```

- [ ] **Step 2: Define constants catalog**

`src/app/constants/catalog.ts`:

```ts
export type ConstantSpec = {
  key: string;
  group: 'policy' | 'scorecard' | 'pricing' | 'limits';
  label: string;
  type: 'number' | 'money' | 'percentage' | 'int';
  min?: number; max?: number; step?: number;
  description?: string;
};

export const CONSTANT_SPECS: ConstantSpec[] = [
  { key: 'policy.min_age', group: 'policy', label: 'Min age', type: 'int', min: 18, max: 25, step: 1 },
  { key: 'policy.min_income', group: 'policy', label: 'Min annual income', type: 'money', min: 15000, max: 75000, step: 1000 },
  { key: 'policy.max_dti', group: 'policy', label: 'Max DTI', type: 'percentage', min: 0.3, max: 0.7, step: 0.01 },
  { key: 'policy.min_fico_hard_cutoff', group: 'policy', label: 'Min FICO (hard)', type: 'int', min: 500, max: 680, step: 5 },
  { key: 'scorecard.intercept', group: 'scorecard', label: 'Intercept', type: 'number', min: -5, max: 5, step: 0.1 },
  { key: 'scorecard.pdo', group: 'scorecard', label: 'PDO', type: 'int', min: 10, max: 40, step: 1 },
  { key: 'scorecard.base_score', group: 'scorecard', label: 'Base score', type: 'int', min: 500, max: 700, step: 10 },
  { key: 'pricing.risk_markup_bp', group: 'pricing', label: 'Risk markup (bp)', type: 'int', min: 0, max: 500, step: 10 },
  { key: 'limits.base_multiplier', group: 'limits', label: 'Base multiplier', type: 'percentage', min: 0.1, max: 0.6, step: 0.01 },
  { key: 'limits.affordability_haircut', group: 'limits', label: 'Affordability haircut', type: 'percentage', min: 0.5, max: 1, step: 0.01 },
  { key: 'limits.max_exposure', group: 'limits', label: 'Max exposure', type: 'money', min: 5000, max: 200000, step: 1000 },
];
```

- [ ] **Step 3: Write `ConstantsTree.tsx`**

Left pane: four groups as collapsible sections listing constants. Click → emits selected group up.

- [ ] **Step 4: Write `ConstantEditor.tsx`**

Middle pane: for the selected group, render each constant as a two-column row — label + input/slider. Update goes through `useConstantsStore.updateValue`.

- [ ] **Step 5: Write `ImpactPreview.tsx`**

Right pane: on constants change, debounce 300ms, run mini simulation (1000 applicants, `historical_q4`, seed fixed). Compare against baseline run with seeded default constants. Show 4 cards (approval rate, bad rate, revenue Δ, auto-decision) with before → after arrows. Use sparkline by keeping last 10 (approval_rate, delta) pairs in component state.

```tsx
import { useEffect, useMemo, useState } from 'react';
import { runSimulation } from '@/components/simulation/run-sim';
import { useConstantsStore } from '@/store/constants';
import { useWorkflowStore } from '@/store/workflows';
import { useUIStore } from '@/store/ui';
import { debounce } from '@/lib/debounce';
import { fmt, cn } from '@/lib/utils';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

export function ImpactPreview() {
  const set = useConstantsStore((s) => (s.activeSetId ? s.sets[s.activeSetId] : null));
  const product = useUIStore((s) => s.activeProduct);
  const list = useWorkflowStore((s) => s.listByProduct(product));
  const wf = list.find((w) => w.status === 'live') ?? list[0];
  const [preview, setPreview] = useState<{ approval: number; bad: number; revenue: number; auto: number } | null>(null);
  const [baseline, setBaseline] = useState<typeof preview>(null);
  const [history, setHistory] = useState<{ x: number; approval: number }[]>([]);

  const recompute = useMemo(
    () =>
      debounce((values: Record<string, unknown>) => {
        if (!wf) return;
        const r = runSimulation({ workflows: [wf], datasetPreset: 'historical_q4', datasetSize: 1000, seed: 7, constantsOverride: values });
        const m = r.workflowRuns[0].metrics;
        const next = { approval: m.approval_rate, bad: m.bad_rate, revenue: m.risk_adjusted_revenue, auto: m.auto_decision_rate };
        setPreview(next);
        setHistory((h) => [...h.slice(-9), { x: h.length, approval: next.approval }]);
      }, 300),
    [wf],
  );

  useEffect(() => {
    if (!wf) return;
    const r = runSimulation({ workflows: [wf], datasetPreset: 'historical_q4', datasetSize: 1000, seed: 7 });
    const m = r.workflowRuns[0].metrics;
    setBaseline({ approval: m.approval_rate, bad: m.bad_rate, revenue: m.risk_adjusted_revenue, auto: m.auto_decision_rate });
  }, [wf]);

  useEffect(() => { if (set) recompute(set.values); }, [set, recompute]);

  if (!baseline) return null;
  const cur = preview ?? baseline;

  return (
    <div className="space-y-3 p-4">
      <div className="text-[11px] font-medium uppercase tracking-wide text-text-secondary">Impact preview (1k sample)</div>
      <MetricRow label="Approval rate" before={baseline.approval} after={cur.approval} fmt={(v) => fmt.pct(v)} dir="up" />
      <MetricRow label="Bad rate" before={baseline.bad} after={cur.bad} fmt={(v) => fmt.pct(v)} dir="down" />
      <MetricRow label="Revenue / app" before={baseline.revenue} after={cur.revenue} fmt={(v) => fmt.money(v)} dir="up" />
      <MetricRow label="Auto-decision" before={baseline.auto} after={cur.auto} fmt={(v) => fmt.pct(v)} dir="up" />
      <div className="rounded-md border border-border p-3">
        <div className="mb-1 text-[11px] font-medium uppercase tracking-wide text-text-secondary">Approval rate trajectory</div>
        <div className="h-16">
          <ResponsiveContainer>
            <LineChart data={history}>
              <Line dataKey="approval" type="monotone" stroke="#5B4FE0" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function MetricRow({
  label, before, after, fmt: f, dir,
}: { label: string; before: number; after: number; fmt: (v: number) => string; dir: 'up' | 'down' }) {
  const d = after - before;
  const good = dir === 'up' ? d > 0 : d < 0;
  return (
    <div className="rounded-md border border-border p-3">
      <div className="text-[11px] text-text-tertiary">{label}</div>
      <div className="mt-1 flex items-baseline gap-2 font-mono">
        <span className="text-text-tertiary line-through">{f(before)}</span>
        <span>→</span>
        <span className="text-sm font-semibold">{f(after)}</span>
        {d !== 0 && (
          <span className={cn('text-xs', good ? 'text-positive' : 'text-negative')}>
            {d > 0 ? '▲' : '▼'} {f(Math.abs(d))}
          </span>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Compose `ConstantsPage.tsx`**

Three-pane layout (grid 200px | 1fr | 320px). Wire state: selected group in component state, constants edits through store.

- [ ] **Step 7: Verify**

Navigate to `/constants`. Drag `policy.max_dti` slider → impact card updates after 300ms.

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat(constants): risk constants editor with live impact preview"
```

---

### Task 19: Simulations history page + named constant sets

**Files:**
- Modify: `src/app/simulations/SimulationsPage.tsx`.
- Modify: `src/app/constants/ConstantsPage.tsx` (add `Save as named set` action).

- [ ] **Step 1: Write `SimulationsPage.tsx`**

List runs from the store newest-first. Each entry: dataset + seed + workflow count + compact KPI summary + «Open» button that sets `latestRunId` and navigates to `/workflows` with the drawer open.

- [ ] **Step 2: Add `Save as set` button in `ConstantsPage.tsx`**

Prompt for name, call `upsertSet` with a new `id`, make it active.

- [ ] **Step 3: Verify**

Create a new constants set named «Q1 2026 aggressive». Reload — visible in store (and in Simulations override dropdown — add that if time).

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat(constants/sim): named constant sets + simulations history"
```

---

## Chunk 8: Polish and stubs

### Task 20: Experiments page (stub) + Data page

**Files:**
- Modify: `src/app/experiments/ExperimentsPage.tsx` (simple grid of mock experiments).
- Modify: `src/app/data/DataPage.tsx` (paginated dataset preview).

- [ ] **Step 1: Experiments page stub**

Static 3-card grid with mock A/B experiments (names, traffic split %, guardrail metric, status). «Coming soon» hint if clicked.

- [ ] **Step 2: Data page**

Generate on-demand a 500-row slice from `historical_q4`, render as `<table>` with key applicant fields. Include dataset preset switcher.

- [ ] **Step 3: Verify**

Navigation through all 5 sidebar items shows useful content on each page.

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat(ui): experiments stub + data preview page"
```

---

### Task 21: CLAUDE.md + README + .prettierrc + lint pass

**Files:**
- Create: `CLAUDE.md` (project map), `README.md` (setup + run), `.prettierrc`.
- Run: `npm run lint` and fix issues.

- [ ] **Step 1: Write `.prettierrc`**

```json
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 110,
  "arrowParens": "always",
  "plugins": ["prettier-plugin-tailwindcss"]
}
```

- [ ] **Step 2: Write `CLAUDE.md`** (project-local, map of architecture)

```markdown
# Simulation GUI — Claude instructions

## Quick facts
- Demo UI for retail lending workflow config, simulation, and risk tuning.
- Client-only React SPA; no backend.
- Spec: `docs/specs/2026-04-20-simulation-gui-design.md`.
- Plan: `docs/plans/2026-04-20-simulation-gui-implementation.md`.

## Code map
- `src/engine/` — pure-TS simulation engine (no React). Covered by Vitest tests.
- `src/store/` — Zustand slices, persisted to LocalStorage.
- `src/seeds/` — canonical pre-loaded workflows and default constants.
- `src/components/canvas/` — React Flow canvas + per-type node cards.
- `src/components/panels/` — right-side sheets (add-a-node, node settings).
- `src/components/simulation/` — Run modal + results drawer (tabs).
- `src/app/` — routes mounted under `AppShell`.

## Conventions
- `@/…` alias → `src/…`.
- No default exports except route pages.
- Keep engine pure: no DOM, no store imports. Engine code must be testable standalone.
- Commit after each task step (see plan). Use `type(scope): subject`.
```

- [ ] **Step 3: Write `README.md`**

Include: what it is, how to run (`npm install && npm run dev`), folder layout, key scripts (`dev/build/test/lint`), Windows bash caveat (use Unix paths).

- [ ] **Step 4: Run lint + format and fix issues**

```bash
npm run format
npm run lint
```
Fix any residual warnings. `noUnusedLocals` typically catches stale imports.

- [ ] **Step 5: Manual smoke test — full demo flow**

1. Fresh `npm run dev` → hard reload (clear localStorage).
2. Workflows page loads Credit Card v2 automatically.
3. Switch product → BNPL → BNPL workflow loads.
4. Back to Credit Card → click PD Scorecard node → editor appears → modify a weight.
5. Run simulation → select v2 + v3 → Run → drawer opens with KPIs.
6. Cycle through all 5 tabs in drawer.
7. Navigate to Risk constants → slide `max_dti` → impact preview updates.
8. Save as set → visible in Simulations.
9. Reload page → all state persists.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "docs: CLAUDE.md + README + prettier config + lint pass"
```

---

### Task 22: Production build verification

- [ ] **Step 1: Build**

```bash
npm run build
```
Expected: no TypeScript errors, bundle emitted to `dist/`, size reasonable (< 2 MB gzipped total).

- [ ] **Step 2: Preview production bundle**

```bash
npm run preview
```
Open `http://localhost:4173`, perform the 9-step smoke test again.

- [ ] **Step 3: Commit any last fixes if needed**

```bash
git status
```

---

## Appendix A — Skills to reference during execution

- `superpowers:test-driven-development` — for the engine + store tests (Tasks 4–6).
- `superpowers:systematic-debugging` — when a simulation produces surprising metrics.
- `superpowers:verification-before-completion` — before declaring any task complete.

## Appendix B — Known shortcuts

The spec calls out these explicit non-goals, so don't treat them as bugs:

- No authentication / authorization — anyone with the URL can edit.
- No real model serving — `ml_model` uses a hand-coded logistic.
- Heatmap buckets are hard-coded — don't generalize unless the user asks.
- Only the Credit Card flow has a full constants catalog; Unsecured Loan and BNPL share the same constants view for MVP.
- `@xyflow/react` may emit a deprecation warning for legacy React 18 concurrent features — safe to ignore at this scope.
