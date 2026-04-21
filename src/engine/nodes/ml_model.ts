import type { NodeExecutor } from '../workflow-types';

type MLConfig = { model_id: string; output_var: string };

const ml_model: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as MLConfig;
  const a = ctx.applicant as { fico: number; dti: number; utilization: number; inquiries_6m: number };
  const z = -0.02 * (a.fico - 700) + 1.2 * a.dti + 0.8 * a.utilization + 0.05 * a.inquiries_6m - 1.1;
  const pd = 1 / (1 + Math.exp(-z));
  return { vars: { [cfg.output_var]: pd } };
};

export default ml_model;
