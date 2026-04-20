import type { NodeExecutor } from '../workflow-types';

type ScorecardConfig = {
  weights: Record<string, number>;
  intercept: number;
  pdo?: number;
  base_score?: number;
  output_var: string;
};

const scorecard: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as ScorecardConfig;
  const vars = { ...ctx.applicant, ...ctx.vars };
  let linear = cfg.intercept;
  for (const [factor, weight] of Object.entries(cfg.weights)) {
    linear += weight * Number(vars[factor] ?? 0);
  }
  const pd = 1 / (1 + Math.exp(-linear));
  const pdo = cfg.pdo ?? 20;
  const base = cfg.base_score ?? 600;
  const score = Math.round(base + (pdo / Math.log(2)) * Math.log((1 - pd) / pd));
  return { vars: { [cfg.output_var]: score, [`${cfg.output_var}_pd`]: pd } };
};

export default scorecard;
