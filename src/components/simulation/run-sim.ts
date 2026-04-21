import { executeWorkflow } from '@/engine/execute';
import { aggregate } from '@/engine/metrics';
import { generateDataset } from '@/engine/seed-data';
import type { DatasetPreset } from '@/engine/types';
import type { Workflow } from '@/engine/workflow-types';
import type { RunResult } from '@/store/simulations';

type Args = {
  workflows: Workflow[];
  datasetPreset: DatasetPreset;
  datasetSize: number;
  seed: number;
  constantsOverride?: Record<string, unknown>;
};

export function runSimulation({
  workflows,
  datasetPreset,
  datasetSize,
  seed,
  constantsOverride = {},
}: Args): RunResult {
  const dataset = generateDataset(datasetPreset, datasetSize, seed);

  const workflowRuns = workflows.map((wf) => {
    const traces = dataset.applicants.map((a) =>
      executeWorkflow(wf, a as unknown as Record<string, unknown>, constantsOverride),
    );
    const metrics = aggregate(dataset.applicants, traces);
    return {
      workflowId: wf.id,
      workflowName: wf.name,
      version: wf.version,
      metrics,
      traces,
    };
  });

  return {
    id: `run_${crypto.randomUUID().slice(0, 8)}`,
    createdAt: new Date().toISOString(),
    datasetPreset,
    datasetSize,
    seed,
    workflowRuns,
  };
}
