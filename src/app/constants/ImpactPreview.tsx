import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { ResponsiveContainer, LineChart, Line, Tooltip } from 'recharts';
import { useConstantsStore } from '@/store/constants';
import { useWorkflowStore } from '@/store/workflows';
import { useUIStore } from '@/store/ui';
import { runSimulation } from '@/components/simulation/run-sim';
import { debounce } from '@/lib/debounce';
import type { AggregateMetrics } from '@/engine/metrics';

type Snapshot = AggregateMetrics & { label: string };

const SEED = 42;
const DATASET_SIZE = 1000;

function pct(n: number) {
  return `${(n * 100).toFixed(1)}%`;
}
function money(n: number) {
  return `$${Math.round(n).toLocaleString()}`;
}

type MetricCard = {
  label: string;
  baseline: string;
  preview: string;
  delta: number;
  deltaFmt: string;
  positive: boolean;
};

function buildCards(base: AggregateMetrics | null, preview: AggregateMetrics | null): MetricCard[] {
  if (!base || !preview) return [];
  return [
    {
      label: 'Approval rate',
      baseline: pct(base.approval_rate),
      preview: pct(preview.approval_rate),
      delta: preview.approval_rate - base.approval_rate,
      deltaFmt: `${preview.approval_rate - base.approval_rate >= 0 ? '+' : ''}${((preview.approval_rate - base.approval_rate) * 100).toFixed(1)}pp`,
      positive: preview.approval_rate >= base.approval_rate,
    },
    {
      label: 'Bad rate',
      baseline: pct(base.bad_rate),
      preview: pct(preview.bad_rate),
      delta: preview.bad_rate - base.bad_rate,
      deltaFmt: `${preview.bad_rate - base.bad_rate >= 0 ? '+' : ''}${((preview.bad_rate - base.bad_rate) * 100).toFixed(1)}pp`,
      positive: preview.bad_rate <= base.bad_rate,
    },
    {
      label: 'RA Revenue / app',
      baseline: money(base.risk_adjusted_revenue),
      preview: money(preview.risk_adjusted_revenue),
      delta: preview.risk_adjusted_revenue - base.risk_adjusted_revenue,
      deltaFmt: `${preview.risk_adjusted_revenue - base.risk_adjusted_revenue >= 0 ? '+' : ''}${money(Math.abs(preview.risk_adjusted_revenue - base.risk_adjusted_revenue))}`,
      positive: preview.risk_adjusted_revenue >= base.risk_adjusted_revenue,
    },
    {
      label: 'Auto-decision rate',
      baseline: pct(base.auto_decision_rate),
      preview: pct(preview.auto_decision_rate),
      delta: preview.auto_decision_rate - base.auto_decision_rate,
      deltaFmt: `${preview.auto_decision_rate - base.auto_decision_rate >= 0 ? '+' : ''}${((preview.auto_decision_rate - base.auto_decision_rate) * 100).toFixed(1)}pp`,
      positive: preview.auto_decision_rate >= base.auto_decision_rate,
    },
  ];
}

export function ImpactPreview() {
  const activeSetId = useConstantsStore((s) => s.activeSetId);
  const sets = useConstantsStore((s) => s.sets);
  const activeProduct = useUIStore((s) => s.activeProduct);
  const listByProduct = useWorkflowStore((s) => s.listByProduct);

  const [baseline, setBaseline] = useState<AggregateMetrics | null>(null);
  const [preview, setPreview] = useState<AggregateMetrics | null>(null);
  const [history, setHistory] = useState<Snapshot[]>([]);
  const [loading, setLoading] = useState(false);

  const runPreview = useCallback(
    (overrides: Record<string, unknown>) => {
      const workflows = listByProduct(activeProduct);
      if (workflows.length === 0) return;
      setLoading(true);
      try {
        const result = runSimulation({
          workflows,
          datasetPreset: 'historical_q4',
          datasetSize: DATASET_SIZE,
          seed: SEED,
          constantsOverride: overrides,
        });
        const m = result.workflowRuns[0]?.metrics ?? null;
        if (m) {
          setPreview(m);
          setHistory((h) => [...h.slice(-19), { ...m, label: new Date().toLocaleTimeString() }]);
        }
      } finally {
        setLoading(false);
      }
    },
    [activeProduct, listByProduct],
  );

  // Ref-to-latest pattern: keep debounced wrapper stable across renders
  // while still dispatching to the freshest runPreview closure.
  const runRef = useRef(runPreview);
  useEffect(() => {
    runRef.current = runPreview;
  }, [runPreview]);
  const debouncedRun = useMemo(
    () =>
      // eslint-disable-next-line react-hooks/refs -- ref is read inside the debounced callback (event time), not during render
      debounce((overrides: Record<string, unknown>) => runRef.current(overrides), 300),
    [],
  );

  // Run baseline once on mount / product change
  useEffect(() => {
    const workflows = listByProduct(activeProduct);
    if (workflows.length === 0) return;
    const result = runSimulation({
      workflows,
      datasetPreset: 'historical_q4',
      datasetSize: DATASET_SIZE,
      seed: SEED,
      constantsOverride: {},
    });
    const m = result.workflowRuns[0]?.metrics ?? null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- baseline is seeded from an expensive simulation; caching via state is intentional
    setBaseline(m);
    setPreview(m);
    if (m) setHistory([{ ...m, label: 'baseline' }]);
  }, [activeProduct, listByProduct]);

  // Re-run on active set value changes (debounced)
  useEffect(() => {
    if (!activeSetId) return;
    const activeSet = sets[activeSetId];
    if (!activeSet) return;
    debouncedRun(activeSet.values);
  }, [activeSetId, sets, debouncedRun]);

  const cards = buildCards(baseline, preview);
  const chartData = history.map((s, i) => ({ i, approval_rate: s.approval_rate }));

  return (
    <aside className="w-80 shrink-0 border-l border-border bg-surface overflow-y-auto">
      <div className="px-4 py-3 border-b border-border">
        <p className="text-sm font-semibold text-text-primary">Impact preview</p>
        <p className="text-xs text-text-secondary mt-0.5">1 000-applicant simulation vs. baseline</p>
      </div>

      <div className="p-4 space-y-3">
        {loading && <p className="text-xs text-text-tertiary animate-pulse">Recalculating…</p>}

        {cards.length === 0 && !loading && (
          <p className="text-xs text-text-secondary">No workflows for product "{activeProduct}".</p>
        )}

        {cards.map((card) => (
          <div key={card.label} className="rounded-lg border border-border bg-canvas p-3">
            <p className="text-xs text-text-secondary mb-1">{card.label}</p>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-md font-semibold text-text-primary">{card.preview}</span>
              <span
                className={`text-xs font-medium ${
                  card.delta === 0 ? 'text-text-secondary' : card.positive ? 'text-positive' : 'text-negative'
                }`}
              >
                {card.deltaFmt}
              </span>
            </div>
            <p className="text-2xs text-text-tertiary mt-0.5">baseline {card.baseline}</p>
          </div>
        ))}

        {chartData.length > 1 && (
          <div className="rounded-lg border border-border bg-canvas p-3">
            <p className="text-xs text-text-secondary mb-2">Approval rate trend</p>
            <ResponsiveContainer width="100%" height={80}>
              <LineChart data={chartData}>
                <Tooltip formatter={(v) => pct(Number(v))} contentStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="approval_rate" stroke="#5B4FE0" dot={false} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </aside>
  );
}
