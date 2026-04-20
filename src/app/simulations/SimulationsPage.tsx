import { useNavigate } from 'react-router-dom';
import { Play } from 'lucide-react';
import { useSimulationStore } from '@/store/simulations';
import { useUIStore } from '@/store/ui';
import { fmt } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const PRESET_LABEL: Record<string, string> = {
  historical_q4: 'Historical 2024 Q4',
  stress_macro: 'Stress +3% macro',
  current_sample: 'Current sample',
};

export default function SimulationsPage() {
  const runs = useSimulationStore((s) => s.runs);
  const clear = useSimulationStore((s) => s.clear);
  const setDrawerOpen = useUIStore((s) => s.setResultsDrawerOpen);
  const navigate = useNavigate();

  const sorted = Object.values(runs).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  const open = (runId: string) => {
    useSimulationStore.setState((s) => ({ ...s, latestRunId: runId }));
    setDrawerOpen(true);
    navigate('/workflows');
  };

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-text-primary">Simulations</h1>
          <p className="mt-0.5 text-sm text-text-secondary">
            {sorted.length === 0
              ? 'No runs yet. Click Run simulation to generate one.'
              : `${sorted.length} run${sorted.length === 1 ? '' : 's'}`}
          </p>
        </div>
        {sorted.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => clear()}>
            Clear history
          </Button>
        )}
      </div>

      <div className="space-y-2">
        {sorted.map((run) => {
          const base = run.workflowRuns[0];
          return (
            <div
              key={run.id}
              className="flex items-start gap-4 rounded-lg border border-border bg-surface p-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-semibold text-text-primary">
                    {run.workflowRuns.map((wr) => `${wr.workflowName} v${wr.version}`).join(' vs ')}
                  </span>
                  <span className="text-text-tertiary">·</span>
                  <span className="text-text-secondary">
                    {PRESET_LABEL[run.datasetPreset] ?? run.datasetPreset} ({run.datasetSize.toLocaleString()}
                    )
                  </span>
                  <span className="text-text-tertiary">·</span>
                  <span className="font-mono text-xs text-text-tertiary">seed {run.seed}</span>
                </div>
                <div className="mt-0.5 text-xs text-text-tertiary">
                  {new Date(run.createdAt).toLocaleString()}
                </div>
                {base && (
                  <div className="mt-2 flex gap-4 text-xs text-text-secondary">
                    <span>
                      Approval{' '}
                      <span className="font-mono text-text-primary">
                        {fmt.pct(base.metrics.approval_rate)}
                      </span>
                    </span>
                    <span>
                      Bad rate{' '}
                      <span className="font-mono text-text-primary">{fmt.pct(base.metrics.bad_rate)}</span>
                    </span>
                    <span>
                      Gini <span className="font-mono text-text-primary">{base.metrics.gini.toFixed(3)}</span>
                    </span>
                    <span>
                      Revenue/app{' '}
                      <span className="font-mono text-text-primary">
                        {fmt.money(base.metrics.risk_adjusted_revenue)}
                      </span>
                    </span>
                  </div>
                )}
              </div>
              <Button variant="secondary" size="sm" onClick={() => open(run.id)}>
                <Play size={12} className="mr-1" /> Open
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
