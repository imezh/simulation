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
  const applicants = Array.from({ length: size }, (_, i) =>
    makeApplicant(rng, i, meta.ficoShift, meta.pdMult),
  );
  return { preset, label: meta.label, applicants, seed };
}

export const DATASET_PRESETS: readonly DatasetPreset[] = ['historical_q4', 'stress_macro', 'current_sample'];
