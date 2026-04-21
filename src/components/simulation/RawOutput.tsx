import { Fragment } from 'react';
import { useSimulationStore } from '@/store/simulations';
import { cn, fmt } from '@/lib/utils';

const DECISION_COLOR: Record<string, string> = {
  approve: 'text-positive',
  decline: 'text-negative',
  refer: 'text-warning',
};

export function RawOutput() {
  const run = useSimulationStore((s) => (s.latestRunId ? s.runs[s.latestRunId] : null));
  if (!run || run.workflowRuns.length === 0) return null;

  const limit = 200;
  const [base, ...rest] = run.workflowRuns;
  const rows = base.traces.slice(0, limit).map((t, i) => ({
    base: t,
    rest: rest.map((wr) => wr.traces[i]),
  }));

  return (
    <div>
      <div className="mb-2 text-xs text-text-secondary">
        First {Math.min(limit, base.traces.length).toLocaleString()} of {base.traces.length.toLocaleString()}{' '}
        applicants
      </div>
      <table className="w-full text-xs">
        <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-text-secondary">
          <tr>
            <th className="px-2 py-1.5 text-left">Applicant</th>
            <th className="px-2 py-1.5 text-left">
              {base.workflowName} v{base.version}
            </th>
            <th className="px-2 py-1.5 text-right">Limit</th>
            <th className="px-2 py-1.5 text-right">APR</th>
            {rest.map((wr) => (
              <Fragment key={wr.workflowId}>
                <th className="px-2 py-1.5 text-left">
                  {wr.workflowName} v{wr.version}
                </th>
                <th className="px-2 py-1.5 text-right">Limit</th>
                <th className="px-2 py-1.5 text-right">APR</th>
                <th className="px-2 py-1.5 text-center">Δ</th>
              </Fragment>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ base: b, rest: r }) => (
            <tr key={b.applicantId} className="border-t border-border">
              <td className="px-2 py-1 font-mono">{b.applicantId}</td>
              <td className={cn('px-2 py-1 font-medium', DECISION_COLOR[b.decision])}>{b.decision}</td>
              <td className="px-2 py-1 text-right font-mono">
                {b.assigned_limit != null ? fmt.money(b.assigned_limit) : '—'}
              </td>
              <td className="px-2 py-1 text-right font-mono">
                {b.assigned_apr != null ? `${b.assigned_apr.toFixed(1)}%` : '—'}
              </td>
              {r.map((t, i) => (
                <Fragment key={i}>
                  <td className={cn('px-2 py-1 font-medium', DECISION_COLOR[t.decision])}>{t.decision}</td>
                  <td className="px-2 py-1 text-right font-mono">
                    {t.assigned_limit != null ? fmt.money(t.assigned_limit) : '—'}
                  </td>
                  <td className="px-2 py-1 text-right font-mono">
                    {t.assigned_apr != null ? `${t.assigned_apr.toFixed(1)}%` : '—'}
                  </td>
                  <td className="px-2 py-1 text-center text-text-tertiary">
                    {t.decision !== b.decision ? '•' : ''}
                  </td>
                </Fragment>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
