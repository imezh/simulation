import { useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useWorkflowStore } from '@/store/workflows';
import { useUIStore } from '@/store/ui';
import { useSimulationStore } from '@/store/simulations';
import { runSimulation } from './run-sim';
import type { DatasetPreset } from '@/engine/types';

const PRESETS: { value: DatasetPreset; label: string; size: number }[] = [
  { value: 'historical_q4', label: 'Historical 2024 Q4', size: 10000 },
  { value: 'stress_macro', label: 'Stress +3% macro', size: 10000 },
  { value: 'current_sample', label: 'Current sample', size: 5000 },
];

export function RunModalTrigger() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const product = useUIStore((s) => s.activeProduct);
  const list = useWorkflowStore(useShallow((s) => s.listByProduct(product)));
  const [preset, setPreset] = useState<DatasetPreset>('historical_q4');
  const [seed, setSeed] = useState(42);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const addRun = useSimulationStore((s) => s.addRun);
  const setDrawerOpen = useUIStore((s) => s.setResultsDrawerOpen);
  const presetMeta = useMemo(() => PRESETS.find((p) => p.value === preset)!, [preset]);

  const selectedIds = Object.keys(selected).filter((id) => selected[id]);
  const canRun = selectedIds.length > 0 && !busy;

  const run = () => {
    const wfs = list.filter((w) => selected[w.id]);
    if (wfs.length === 0) return;
    setBusy(true);
    // Defer to next tick so the "Running..." state renders before the synchronous run.
    setTimeout(() => {
      try {
        const result = runSimulation({
          workflows: wfs,
          datasetPreset: preset,
          datasetSize: presetMeta.size,
          seed,
        });
        addRun(result);
        setDrawerOpen(true);
        setOpen(false);
      } catch (err) {
        alert(`Simulation failed: ${(err as Error).message}`);
      } finally {
        setBusy(false);
      }
    }, 0);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="primary" size="sm">
          <Play size={13} className="mr-1" /> Run simulation
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Configure run</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-text-secondary">
              Versions to compare
            </div>
            <div className="max-h-56 space-y-1 overflow-y-auto rounded-md border border-border p-2">
              {list.length === 0 && (
                <div className="px-1 py-2 text-xs text-text-tertiary">No workflows for this product.</div>
              )}
              {list.map((w) => (
                <label key={w.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={!!selected[w.id]}
                    onChange={(e) => setSelected((s) => ({ ...s, [w.id]: e.target.checked }))}
                  />
                  <span>
                    {w.name} · v{w.version} · <span className="text-text-tertiary">{w.status}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-text-secondary">
              Dataset
            </div>
            <select
              className="w-full rounded-md border border-border bg-surface px-2 py-1.5 text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary-ring"
              value={preset}
              onChange={(e) => setPreset(e.target.value as DatasetPreset)}
            >
              {PRESETS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label} ({p.size.toLocaleString()})
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-text-secondary">
              Random seed
            </div>
            <input
              type="number"
              className="w-40 rounded-md border border-border bg-surface px-2 py-1.5 font-mono text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary-ring"
              value={seed}
              onChange={(e) => setSeed(Number(e.target.value))}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" size="sm" onClick={() => setOpen(false)} disabled={busy}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={run} disabled={!canRun}>
            {busy ? 'Running…' : 'Run'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
