import { Fragment } from 'react';
import { useSimulationStore } from '@/store/simulations';
import { cn } from '@/lib/utils';

export function ReasonCodes() {
  const run = useSimulationStore((s) => (s.latestRunId ? s.runs[s.latestRunId] : null));
  if (!run || run.workflowRuns.length === 0) return null;

  const [base, ...rest] = run.workflowRuns;
  const codes = Array.from(
    new Set(
      run.workflowRuns.flatMap((wr) => Object.keys(wr.metrics.reason_codes)),
    ),
  );
  const sorted = codes
    .map((code) => ({
      code,
      base: base.metrics.reason_codes[code] ?? 0,
      rest: rest.map((wr) => wr.metrics.reason_codes[code] ?? 0),
    }))
    .sort((a, b) => b.base - a.base)
    .slice(0, 10);

  if (sorted.length === 0) {
    return <div className="text-xs text-text-tertiary">No declines in this run.</div>;
  }

  return (
    <table className="w-full text-sm">
      <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-text-secondary">
        <tr>
          <th className="px-3 py-2 text-left">Reason code</th>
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
        {sorted.map((row) => (
          <tr key={row.code} className="border-t border-border">
            <td className="px-3 py-2 font-mono text-xs">{row.code}</td>
            <td className="px-3 py-2 text-right font-mono">{row.base.toLocaleString()}</td>
            {row.rest.map((count, i) => {
              const d = count - row.base;
              return (
                <Fragment key={i}>
                  <td className="px-3 py-2 text-right font-mono">{count.toLocaleString()}</td>
                  <td
                    className={cn(
                      'px-3 py-2 text-right font-mono text-xs',
                      d < 0 && 'text-positive',
                      d > 0 && 'text-negative',
                    )}
                  >
                    {d === 0 ? '—' : `${d > 0 ? '+' : ''}${d.toLocaleString()}`}
                  </td>
                </Fragment>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
