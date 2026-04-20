import { useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { useUIStore } from '@/store/ui';
import { useSimulationStore } from '@/store/simulations';
import { cn } from '@/lib/utils';
import { KpiTable } from './KpiTable';
import { Distributions } from './Distributions';
import { PerSegment } from './PerSegment';
import { ReasonCodes } from './ReasonCodes';
import { RawOutput } from './RawOutput';

const TABS = ['KPI Summary', 'Distributions', 'Per-segment', 'Reason codes', 'Raw output'] as const;
type Tab = (typeof TABS)[number];

export function ResultsDrawer() {
  const open = useUIStore((s) => s.resultsDrawerOpen);
  const setOpen = useUIStore((s) => s.setResultsDrawerOpen);
  const run = useSimulationStore((s) => (s.latestRunId ? s.runs[s.latestRunId] : null));
  const [tab, setTab] = useState<Tab>('KPI Summary');

  if (!open) return null;

  return (
    <div className="absolute bottom-0 left-0 right-0 z-10 flex h-[70vh] flex-col border-t border-border bg-surface shadow-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-2">
        <div className="flex items-center gap-4">
          <h3 className="text-sm font-semibold">Run results</h3>
          {run && (
            <span className="text-xs text-text-tertiary">
              {run.datasetPreset} · {run.datasetSize.toLocaleString()} applicants · seed {run.seed}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setOpen(false)}
            className="rounded p-1 text-text-tertiary hover:bg-slate-100"
            title="Minimize"
          >
            <ChevronDown size={14} />
          </button>
          <button
            onClick={() => setOpen(false)}
            className="rounded p-1 text-text-tertiary hover:bg-slate-100"
            title="Close"
          >
            <X size={14} />
          </button>
        </div>
      </div>
      <div className="border-b border-border px-4">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'mr-1 border-b-2 px-3 py-2 text-xs font-medium transition',
              tab === t
                ? 'border-primary text-primary'
                : 'border-transparent text-text-secondary hover:text-text-primary',
            )}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-4">
        {tab === 'KPI Summary' && <KpiTable />}
        {tab === 'Distributions' && <Distributions />}
        {tab === 'Per-segment' && <PerSegment />}
        {tab === 'Reason codes' && <ReasonCodes />}
        {tab === 'Raw output' && <RawOutput />}
      </div>
    </div>
  );
}
