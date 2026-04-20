import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AggregateMetrics } from '@/engine/metrics';
import type { ExecutionTrace } from '@/engine/workflow-types';
import type { DatasetPreset } from '@/engine/types';

export type RunResult = {
  id: string;
  createdAt: string;
  datasetPreset: DatasetPreset;
  datasetSize: number;
  seed: number;
  workflowRuns: {
    workflowId: string;
    workflowName: string;
    version: number;
    metrics: AggregateMetrics;
    traces: ExecutionTrace[];
  }[];
};

type State = { runs: Record<string, RunResult>; latestRunId: string | null };
type Actions = { addRun: (r: RunResult) => void; clear: () => void };

export const useSimulationStore = create<State & Actions>()(
  persist(
    (set) => ({
      runs: {},
      latestRunId: null,
      addRun: (r) =>
        set((s) => ({ runs: { ...s.runs, [r.id]: r }, latestRunId: r.id })),
      clear: () => set({ runs: {}, latestRunId: null }),
    }),
    {
      name: 'sg-simulations',
      partialize: (state) => ({
        latestRunId: state.latestRunId,
        runs: Object.fromEntries(
          Object.entries(state.runs).map(([id, r]) => [
            id,
            {
              ...r,
              workflowRuns: r.workflowRuns.map((wr) => ({
                ...wr,
                traces: wr.traces.slice(0, 200),
              })),
            },
          ]),
        ),
      }),
    },
  ),
);
