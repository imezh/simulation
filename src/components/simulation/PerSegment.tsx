import { useSimulationStore } from '@/store/simulations';
import { fmt } from '@/lib/utils';

const BANDS = ['A', 'B', 'C', 'D', 'E'];
const TIERS = [
  { label: 'Low (<$3k/mo)', test: (inc: number) => inc < 3000 },
  { label: 'Mid ($3–$7k)', test: (inc: number) => inc >= 3000 && inc < 7000 },
  { label: 'High ($7k+)', test: (inc: number) => inc >= 7000 },
];

const color = (rate: number) => {
  const light = 95 - rate * 45;
  return `hsl(140 55% ${light}%)`;
};

export function PerSegment() {
  const run = useSimulationStore((s) => (s.latestRunId ? s.runs[s.latestRunId] : null));
  if (!run) return null;

  return (
    <div className="space-y-6">
      {run.workflowRuns.map((wr) => (
        <div key={wr.workflowId}>
          <div className="mb-2 text-xs font-semibold text-text-primary">
            {wr.workflowName} v{wr.version} — approval rate by score band × income tier
          </div>
          <table className="w-full text-xs">
            <thead className="text-[11px] uppercase tracking-wide text-text-tertiary">
              <tr>
                <th className="p-2 text-left">Score band</th>
                {TIERS.map((t) => (
                  <th key={t.label} className="p-2 text-center font-medium">
                    {t.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BANDS.map((b) => (
                <tr key={b}>
                  <td className="p-2 font-semibold">{b}</td>
                  {TIERS.map((t) => {
                    const tc = wr.traces.filter((tr) => {
                      const band = String(tr.vars.score_band ?? '');
                      const inc = Number(tr.vars.income_monthly ?? 0);
                      return band === b && t.test(inc);
                    });
                    const appr =
                      tc.length === 0 ? 0 : tc.filter((tr) => tr.decision === 'approve').length / tc.length;
                    return (
                      <td
                        key={t.label}
                        className="p-2 text-center font-mono"
                        style={{ backgroundColor: color(appr) }}
                        title={`${tc.length} applicants`}
                      >
                        {tc.length === 0 ? '—' : fmt.pct(appr)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
