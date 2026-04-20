# Simulation GUI — Design Spec

**Дата:** 2026-04-20
**Автор:** DB (brainstorming with Claude)
**Статус:** утверждён, готов к писанию плана реализации
**Scope:** demo/портфолио-уровень

---

## 1. Цель и scope

UI для графической конфигурации workflow потребительского кредитования, запуска симуляций разных версий workflow и tuning констант риск-стратегий. Вдохновлён Taktile (визуально и функционально).

**Scope (вариант A):** demo с моками бэкенда. Workflow canvas реально перетаскивает и соединяет ноды, симуляции показывают правдоподобные метрики на синтетических данных. Нет интеграций с бюро/LOS, нет реального backend, нет persistence за пределы LocalStorage.

**Главный герой:** workflow builder (canvas + version compare).
**Вторичный:** risk-constants tuning panel.
**Третичный (заглушки):** A/B experiments + feature toggles.

**Целевая аудитория:** риск-команда банка (CRO, credit strategy analyst). Плотная финансовая терминология (PD/LGD, cutoff, Gini, DTI, APR), но визуальный язык — Taktile light & airy.

**Горизонт:** ~2–3 недели однопоточной работы.

**Non-goals:**
- Real bureau / model / LOS integrations.
- Backend, auth, roles, multi-user collab.
- Mobile responsive (desktop ≥ 1280 only).
- WCAG-полный audit (только baseline keyboard nav).
- EU AI Act / MRM / fair lending governance panels.
- SSR, persistence beyond LocalStorage.

---

## 2. Технологический стек

- **React 18 + TypeScript (strict mode)**.
- **Vite 5** — dev-сервер и bundler.
- **React Flow (xyflow)** — node-based canvas.
- **Tailwind CSS** + **shadcn/ui** — стилизация и primitives.
- **Recharts** — графики и distributions.
- **Zustand** + persist middleware — state + LocalStorage.
- **Inter** (UI) + **JetBrains Mono** (числа/код).
- ESLint + Prettier. Vitest — опционально позже для `engine/`.

---

## 3. Информационная архитектура

### Global navigation (левый sidebar, ~56px, иконки + tooltip)

1. **Workflows** — список flow'ов → canvas editor (главный экран).
2. **Simulations** — история runs, сравнение.
3. **Risk constants** — tuning панель (secondary).
4. **Experiments** — A/B + feature toggles (заглушка).
5. **Data** — просмотр синтетического dataset (read-only).

### Top bar

- Breadcrumbs (`B2C › Credit Card › Origination v3`).
- «Saved 2s ago» статус + dot-indicator.
- **Product switcher** (Credit Card / Unsecured Loan / BNPL) — dropdown.
- Поиск (Cmd+K → Command palette по нодам и workflows).
- Primary action: `▶ Run simulation`.
- Secondary: share, history (иконки).

### Workflow editor (главный экран)

- **Центр:** React Flow canvas, dotted grid background.
- **Правый панель (sheet)**, контекстный:
  - `Add a node` — библиотека с поиском, категориями, описаниями.
  - `Node settings` — форма конфигурации выбранной ноды.
- **Нижний drawer (раскрывается после Run):** `Run results` с KPI и табами.

Переключение продуктов не теряет несохранённых изменений (toast-confirm).

---

## 4. Node library

Категории в `Add a node`:

### Flow control
- **Start** / **End** — автоматические, не удаляются.
- **Split** — ветвление по условию (Yes / No, continue).
- **Branch** — multi-way split (например, score_band A/B/C/D/E).

### Data & computation
- **Assignment** — формулы для вычисления/присвоения переменных.
- **Rule** — if/then для присвоения значений.
- **Decision Table** — матрица условий × результатов.
- **Scorecard** — weighted sum (PD-style linear scorecard).
- **2D Matrix** — двумерная lookup-таблица (score × DTI → multiplier).

### Integrations (mocked)
- **Bureau Pull** — Experian / Equifax / TransUnion (возвращает FICO, tradelines, utilization, DTI, inquiries).
- **Fraud Check** — device, velocity, identity mismatch (возвращает fraud_score).
- **Internal Data** — behaviour existing customers (utilization, delinquency history).
- **Alt Data** — open banking / bank statements (для BNPL).

### Models
- **ML Model** — предобученная PD/fraud модель (mock inference, детерминистичный hash-based).
- **Policy Rule** — hard cutoffs (min_age, min_income, blacklist).

### Outputs
- **Decision** — approve / decline / refer + reason_code.
- **Limit Calculator** — LGD × affordability × multiplier.
- **Pricing Tier** — APR/rate.

### Node card визуал (как Taktile)
- Белая карта ~180×56px, 10px rounded corners, `shadow-sm`.
- Левый pastel icon-квадрат (цвет по категории), 32×32.
- Две строки: category label (мелкий, uppercase или sentence) + bold name.
- Selected: рамка `indigo-500` + soft indigo glow.
- Error state: red border + red icon в углу.

### Connections (edges)
- Bezier curves, `slate-300` idle, `indigo-500` hover.
- На split-нодах — label chips `Yes` / `No, continue` на линиях.
- Анимация dashed при запуске симуляции (traffic flowing).

### Workflow schema

```ts
type NodeCategory = 'flow' | 'compute' | 'integration' | 'model' | 'output';
type NodeType =
  | 'start' | 'end' | 'split' | 'branch'
  | 'assignment' | 'rule' | 'decision_table' | 'scorecard' | 'matrix_2d'
  | 'bureau_pull' | 'fraud_check' | 'internal_data' | 'alt_data'
  | 'ml_model' | 'policy_rule'
  | 'decision' | 'limit_calc' | 'pricing_tier';

type WorkflowNode = {
  id: string;
  type: NodeType;
  position: { x: number; y: number };
  data: {
    label: string;
    config: Record<string, unknown>; // type-specific
    inputs: string[];
    outputs: string[];
  };
};

type WorkflowEdge = {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string; // 'yes' | 'no' | 'band_a' ...
  label?: string;
};

type Workflow = {
  id: string;
  product: 'credit_card' | 'unsecured_loan' | 'bnpl';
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
```

---

## 5. Каноничные pre-seeded workflows

### Credit Card Origination v3 (~12 нод)
```
Start → Fraud Check
  → Split: fraud_score > 0.7 ?
    ├── Yes → Decline (FRAUD_SUSPECTED)
    └── No, continue
        → Bureau Pull (Experian hard)
        → Policy Rule (age ≥ 21, income ≥ $25k, no bankruptcy)
        → Split: policy_pass ?
          ├── No → Decline (POLICY_FAIL)
          └── Yes
              → Scorecard (8 factors)
              → 2D Matrix (score_band × DTI → limit_multiplier)
              → Assignment (credit_limit = income × multiplier × affordability)
              → Pricing Tier (APR by band)
              → Decision (Approve w/ limit & APR)
```

### Unsecured Cash Loan v2 (~8 нод)
```
Start → Fraud Check → Bureau Pull
  → Policy Rule (PTI ≤ 0.45)
  → Scorecard
  → Decision Table (score × term × amount → rate)
  → Assignment (approved_amount)
  → Decision
```

### BNPL Instant v1 (~6 нод)
```
Start → Soft Bureau + Alt Data
  → ML Model (instant PD)
  → Split: pd < 0.05 ?
    ├── Yes → Approve (full basket)
    └── No → Decision Table (partial limit)
```

Каждый продукт имеет несколько версий (v1, v2, v3) с точечными отличиями в cutoffs / scorecard weights — для champion/challenger демо.

---

## 6. Simulator (mock engine)

### Запуск (modal «Configure run»)
- **Dataset:** preset'ы — `Historical 2024 Q4 (10k)` / `Stress +3% macro (10k)` / `Current sample (5k)`. Embedded JSON/parquet в bundle.
- **Versions to compare:** multi-select до 4 workflow-версий.
- **Risk constants override:** optional — переопределение из Risk constants панели.
- **Random seed** (reproducibility).

### Execution
- Client-only, чистый TypeScript.
- DAG-обход per-application, per-version, детерминистичный.
- Скорость цель: 50ms на 10k заявок. Progress bar при > 50k.
- Не блокирует UI thread (опционально — Web Worker).

### Per-application output
```ts
type SimApplication = {
  id: string;
  input: Record<string, number | string>;
  decision: 'approve' | 'decline' | 'refer';
  assigned_limit?: number;
  assigned_apr?: number;
  reason_code?: string;
  path: string[];  // id нод, через которые прошёл
  simulated_default_12m?: boolean;
  simulated_revenue_12m?: number;
};
```

### Results drawer (нижний, 70vh)

Табы:
- **KPI Summary** — сравнительная таблица: approval rate, bad rate (sim 12m), avg limit, risk-adjusted revenue, avg APR, auto-decision rate, Gini. Δ column с цветовой индикацией (зелёный good / красный bad по direction).
- **Distributions** — Recharts histograms: score / limit / APR, approved vs declined overlay, side-by-side версий.
- **Per-segment** — heatmap score_band × income_tier × metric.
- **Reason codes** — топ-10 decline-причин с counts и Δ.
- **Raw output** — таблица первых 200 заявок с decision diff между версиями.

`Save as baseline` → run в Simulations, доступен в сравнениях.

---

## 7. Risk constants panel

Three-pane layout на экране `Risk constants`:

- **Left:** дерево групп (`Policy / Scorecard / Pricing / Limits`).
- **Center:** редактирование — inputs, slidery, мини-таблицы.
- **Right:** Impact preview — mini-sim (1k sample) с debounce 300ms.

### Каталог (Credit Card)

**Policy**
- `min_age: 21` (18–25)
- `min_income: $25,000` ($15k–$75k, step $1k)
- `max_dti: 0.45` (0.30–0.70)
- `min_fico_hard_cutoff: 580` (500–680)

**Scorecard**
- `weights` — editable table (factor × weight).
- `intercept: -2.3`.
- `score_scale: { PDO: 20, base_score: 600 }`.

**Pricing**
- `apr_bands` — table (score_band, min_apr, max_apr).
- `risk_markup_bp: 250` (0–500).

**Limits**
- `base_multiplier: 0.30` (0.10–0.60).
- `affordability_haircut: 0.85` (0.50–1.00).
- `max_exposure_per_customer: $50,000`.

### Impact preview cards
- `Approval rate: 58.3% → 61.2% (▲ 2.9pp)`.
- `Bad rate: 4.2% → 4.7% (▲ 0.5pp)`.
- `Revenue Δ: +$340/app`.
- Sparkline approval rate за последние 10 слайдер-ходов.

### Constants sets
- `Save as named set` → `Risk Q4 2026 aggressive`, применяется в Run-modal override.
- **Diff mode** — два constant sets бок-о-бок.

---

## 8. Визуальная система (Taktile-inspired)

### Design tokens

| Токен | Значение |
|---|---|
| `bg-canvas` | `#F7F8FB` |
| `surface-card` | `#FFFFFF` |
| `shadow-sm` | `0 1px 3px rgb(0 0 0 / 0.04), 0 1px 2px rgb(0 0 0 / 0.06)` |
| `grid-dot` | `#E2E4EB`, 16px spacing |
| `border-default` | `#E4E7EE` |
| `border-strong` | `#CDD3DC` |
| `text-primary` | `#0F172A` |
| `text-secondary` | `#64748B` |
| `text-tertiary` | `#94A3B8` |
| `primary` | `#5B4FE0` (hover `#4B3FD1`) |
| `focus-ring` | `#E4E0FB` |
| `positive` | `#0E9F6E` |
| `negative` | `#E11D48` |
| `warning` | `#F59E0B` |

### Node category pastels
- Flow: violet `#EDE9FE`
- Compute: pink `#FCE7F3`
- Integration: sky `#DBEAFE`
- Model: mint `#D1FAE5`
- Output: amber `#FEF3C7`

### Typography
- UI: **Inter** (400/500/600).
- Numbers/code: **JetBrains Mono**.
- Scale: 11 / 12 / 13 / 14 / 16 / 20 / 24 px.

### Component inventory (shadcn-first)
- Button, Input, Select, Slider, Tabs, Dialog, Sheet, DropdownMenu, Tooltip, Breadcrumb, Table, Badge, Toast, Command.
- Custom: `NodeCard`, `MetricCard`, `KpiDeltaCell`, `SparklineCell`, `ProductSwitcher`.

---

## 9. Структура проекта

```
simulation-gui/
├── docs/
│   └── specs/2026-04-20-simulation-gui-design.md  ← этот документ
├── public/
├── src/
│   ├── app/                    # routes
│   │   ├── workflows/
│   │   ├── simulations/
│   │   ├── constants/
│   │   ├── experiments/
│   │   └── data/
│   ├── components/
│   │   ├── ui/                 # shadcn primitives
│   │   ├── canvas/
│   │   │   ├── NodeCard.tsx
│   │   │   ├── nodes/          # Scorecard, Split, BureauPull ... (per-type)
│   │   │   └── edges/
│   │   ├── panels/             # AddNode, NodeSettings, RunResults
│   │   ├── simulation/         # Results drawer, KPI table, distributions
│   │   └── layout/             # Sidebar, TopBar, AppShell
│   ├── store/                  # Zustand slices
│   │   ├── workflows.ts
│   │   ├── simulations.ts
│   │   ├── constants.ts
│   │   └── ui.ts
│   ├── engine/                 # pure TS mock simulation
│   │   ├── execute.ts          # DAG traversal
│   │   ├── nodes/              # per-type executors
│   │   ├── metrics.ts          # approval/bad/gini/revenue
│   │   └── seed-data.ts        # synthetic datasets
│   ├── seeds/                  # pre-built workflows (3 products × versions)
│   ├── lib/                    # utils, formatters, tokens
│   ├── styles/globals.css
│   └── main.tsx
├── index.html
├── tailwind.config.ts
├── tsconfig.json
├── vite.config.ts
├── package.json
├── CLAUDE.md
└── README.md
```

---

## 10. Data model (mock dataset)

Синтетический applicant record:

```ts
type Applicant = {
  id: string;
  age: number;              // 18–75
  income_monthly: number;   // $800–$20k
  employment: 'full' | 'part' | 'self' | 'unemployed';
  housing: 'own' | 'rent' | 'other';
  tenure_years: number;
  // bureau fields
  fico: number;             // 300–850
  dti: number;              // 0–2.0
  utilization: number;      // 0–1.5
  inquiries_6m: number;
  trade_lines: number;
  delinquencies_24m: number;
  bankruptcy_flag: boolean;
  // ground truth (for sim)
  true_pd_12m: number;      // 0–1 — seed from applicant profile
  true_default_12m: boolean; // Bernoulli(true_pd)
};
```

Генерация: детерминистичная по seed, ~10k записей на preset, реалистичные корреляции (higher DTI → higher PD, higher FICO → lower PD). Embedded JSON в `engine/seed-data.ts` или lazy-loaded из `public/datasets/`.

---

## 11. Поток работы пользователя (happy path)

1. Открывает `/workflows` → видит 3 продукта × несколько версий.
2. Кликает `Credit Card Origination v3` → canvas editor.
3. Редактирует `Scorecard` node (меняет weights) → создаётся `v3.1 (draft)`.
4. `▶ Run simulation` → modal: выбирает compare `v2` vs `v3` vs `v3.1`, dataset `Historical Q4`.
5. Результаты drawer: видит, что v3.1 даёт +1.8pp approval при +0.3pp bad rate.
6. Переходит в `Risk constants` → двигает `max_dti` с 0.45 до 0.50. Impact preview: +0.7pp approval.
7. `Save as set` → `Q1 2026 test`. Возвращается, re-runs с override — сравнивает.

---

## 12. Open questions (не блокируют старт)

- Нужна ли реальная Web Worker-изация simulation engine или хватит main thread? Решим при профайлинге.
- Persist ли Run results в LocalStorage или только в-memory? По умолчанию — LocalStorage с size-cap.
- Кастомный Mermaid-like текстовый DSL для workflow (import/export)? Не в MVP, потенциально later.
- Какой именно scorecard подставлять (реальные FICO-like weights vs плейсхолдер)? Плейсхолдер с правдоподобными знаками.

---

## 13. Следующий шаг

→ `superpowers:writing-plans` для детального implementation plan с шагами реализации и порядком итераций.
