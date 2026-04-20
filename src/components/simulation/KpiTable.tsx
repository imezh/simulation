import { Fragment } from 'react';
import { useSimulationStore } from '@/store/simulations';
import { fmt, cn } from '@/lib/utils';
import type { AggregateMetrics } from '@/engine/metrics';

type Direction = 'up-good' | 'down-good';
type Row = {
  key: keyof AggregateMetrics;
  label: string;
  format: (v: number) => string;
  delta: (base: number, cur: number) => string;
  direction: Direction;
};

const ROWS: Row[] = [
  {
    key: 'approval_rate',
    label: 'Approval rate',
    format: (v) => fmt.pct(v),
    delta: (b, c) => fmt.pp(c - b),
    direction: 'up-good',
  },
  {
    key: 'bad_rate',
    label: 'Bad rate (sim 12m)',
    format: (v) => fmt.pct(v),
    delta: (b, c) => fmt.pp(c - b),
    direction: 'down-good',
  },
  {
    key: 'avg_limit',
    label: 'Avg limit',
    format: (v) => fmt.money(v),
    delta: (b, c) => fmt.money(c - b),
    direction: 'up-good',
  },
  {
    key: 'risk_adjusted_revenue',
    label: 'Risk-adj. revenue / app',
    format: (v) => fmt.money(v),
    delta: (b, c) => fmt.money(c - b),
    direction: 'up-good',
  },
  {
    key: 'avg_apr',
    label: 'Avg APR',
    format: (v) => `${v.toFixed(2)}%`,
    delta: (b, c) => `${c - b >= 0 ? '+' : ''}${(c - b).toFixed(2)}pp`,
    direction: 'down-good',
  },
  {
    key: 'auto_decision_rate',
    label: 'Auto-decision rate',
    format: (v) => fmt.pct(v),
    delta: (b, c) => fmt.pp(c - b),
    direction: 'up-good',
  },
  {
    key: 'gini',
    label: 'Gini',
    format: (v) => v.toFixed(3),
    delta: (b, c) => `${c - b >= 0 ? '+' : ''}${(c - b).toFixed(3)}`,
    direction: 'up-good',
  },
];

export function KpiTable() {
  const run = useSimulationStore((s) => (s.latestRunId ? s.runs[s.latestRunId] : null));
  if (!run || run.workflowRuns.length === 0) {
    return <div className="p-6 text-text-secondary">No run yet.</div>;
  }

  const [base, ...rest] = run.workflowRuns;

  return (
    <div className="overflow-auto">
      <table className="min-w-full text-sm">
        <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-text-secondary">
          <tr>
            <th className="px-3 py-2 text-left">Metric</th>
            <th className="px-3 py-2 text-right">
              {base.workflowName} v{base.version}
            </th>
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
                  const good =
                    (row.direction === 'up-good' && d > 0) || (row.direction === 'down-good' && d < 0);
                  const bad = d !== 0 && !good;
                  return (
                    <Fragment key={wr.workflowId}>
                      <td className="px-3 py-2 text-right font-mono">{row.format(val)}</td>
                      <td
                        className={cn(
                          'px-3 py-2 text-right font-mono text-xs',
                          good && 'text-positive',
                          bad && 'text-negative',
                        )}
                      >
                        {row.delta(baseVal, val)}
                      </td>
                    </Fragment>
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
