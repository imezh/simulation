import type { NodeExecutor } from '../workflow-types';

type Matrix2DConfig = {
  x_var: string;
  y_var: string;
  x_bins: number[];
  y_bins: number[];
  values: number[][];
  output_var: string;
};

const binIdx = (value: number, thresholds: number[]) => {
  for (let i = 0; i < thresholds.length; i++) if (value <= thresholds[i]) return i;
  return thresholds.length;
};

const matrix_2d: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as Matrix2DConfig;
  const vars = { ...ctx.applicant, ...ctx.vars };
  const row = binIdx(Number(vars[cfg.x_var]), cfg.x_bins);
  const col = binIdx(Number(vars[cfg.y_var]), cfg.y_bins);
  const value = cfg.values[row]?.[col] ?? 0;
  return { vars: { [cfg.output_var]: value } };
};

export default matrix_2d;
