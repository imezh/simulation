import { useMemo, useState } from 'react';
import { generateDataset } from '@/engine/seed-data';
import type { DatasetPreset } from '@/engine/types';
import { fmt } from '@/lib/utils';

const PRESETS: { value: DatasetPreset; label: string }[] = [
  { value: 'historical_q4', label: 'Historical 2024 Q4' },
  { value: 'stress_macro', label: 'Stress +3% macro' },
  { value: 'current_sample', label: 'Current sample' },
];

const SIZE = 500;
const SEED = 42;

export default function DataPage() {
  const [preset, setPreset] = useState<DatasetPreset>('historical_q4');

  const dataset = useMemo(() => generateDataset(preset, SIZE, SEED), [preset]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border bg-surface px-6 py-3">
        <div>
          <h1 className="text-lg font-semibold text-text-primary">Data preview</h1>
          <p className="mt-0.5 text-xs text-text-secondary">
            Synthetic dataset used by the simulator. Deterministic with seed {SEED}.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wide text-text-secondary">Preset</span>
          <select
            className="rounded-md border border-border bg-surface px-2 py-1 text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary-ring"
            value={preset}
            onChange={(e) => setPreset(e.target.value as DatasetPreset)}
          >
            {PRESETS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        <table className="min-w-full text-xs">
          <thead className="sticky top-0 bg-slate-50 text-[11px] uppercase tracking-wide text-text-secondary">
            <tr>
              <th className="px-3 py-2 text-left">ID</th>
              <th className="px-3 py-2 text-right">Age</th>
              <th className="px-3 py-2 text-right">Income/mo</th>
              <th className="px-3 py-2 text-left">Employment</th>
              <th className="px-3 py-2 text-left">Housing</th>
              <th className="px-3 py-2 text-right">FICO</th>
              <th className="px-3 py-2 text-right">DTI</th>
              <th className="px-3 py-2 text-right">Util.</th>
              <th className="px-3 py-2 text-right">Inq. 6m</th>
              <th className="px-3 py-2 text-right">Delinq. 24m</th>
              <th className="px-3 py-2 text-right">True PD</th>
              <th className="px-3 py-2 text-center">Default</th>
            </tr>
          </thead>
          <tbody>
            {dataset.applicants.map((a) => (
              <tr key={a.id} className="border-t border-border hover:bg-slate-50">
                <td className="px-3 py-1.5 font-mono">{a.id}</td>
                <td className="px-3 py-1.5 text-right font-mono">{a.age}</td>
                <td className="px-3 py-1.5 text-right font-mono">{fmt.money(a.income_monthly)}</td>
                <td className="px-3 py-1.5">{a.employment}</td>
                <td className="px-3 py-1.5">{a.housing}</td>
                <td className="px-3 py-1.5 text-right font-mono">{a.fico}</td>
                <td className="px-3 py-1.5 text-right font-mono">{a.dti.toFixed(2)}</td>
                <td className="px-3 py-1.5 text-right font-mono">{a.utilization.toFixed(2)}</td>
                <td className="px-3 py-1.5 text-right font-mono">{a.inquiries_6m}</td>
                <td className="px-3 py-1.5 text-right font-mono">{a.delinquencies_24m}</td>
                <td className="px-3 py-1.5 text-right font-mono">{fmt.pct(a.true_pd_12m, 1)}</td>
                <td className="px-3 py-1.5 text-center">
                  {a.true_default_12m ? (
                    <span className="inline-flex h-1.5 w-1.5 rounded-full bg-negative" />
                  ) : (
                    <span className="text-text-tertiary">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
