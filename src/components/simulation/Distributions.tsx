import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { useSimulationStore } from '@/store/simulations';

const COLORS = ['#CBD5E1', '#5B4FE0', '#EC4899', '#10B981'];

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
      <div className="mb-2 text-xs text-text-secondary">Approved applicants by FICO band</div>
      <div style={{ height: 'calc(100% - 24px)' }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EE" />
            <XAxis dataKey="bucket" fontSize={11} />
            <YAxis fontSize={11} />
            <Tooltip />
            <Legend />
            {run.workflowRuns.map((wr, i) => (
              <Bar key={wr.workflowId} dataKey={`v${wr.version}`} fill={COLORS[i % COLORS.length]} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
