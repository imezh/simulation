import type { NodeExecutor } from '../workflow-types';

type BranchConfig = { var: string; bands: { label: string; min?: number; max?: number }[] };

const branch: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as BranchConfig;
  const vars = { ...ctx.applicant, ...ctx.vars };
  const v = Number(vars[cfg.var]);
  const hit = cfg.bands.find(
    (b) => (b.min === undefined || v >= b.min) && (b.max === undefined || v < b.max),
  );
  return { nextHandle: hit?.label ?? 'default', vars: { score_band: hit?.label ?? 'default' } };
};

export default branch;
