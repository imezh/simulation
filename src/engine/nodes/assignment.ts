import type { NodeExecutor } from '../workflow-types';

type AssignmentConfig = { assignments: { var: string; expression: string }[] };

const assignment: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as AssignmentConfig;
  const all: Record<string, unknown> = { ...ctx.applicant, ...ctx.vars, ...ctx.constants };
  const out: Record<string, unknown> = {};
  for (const a of cfg.assignments) {
    const names = Object.keys(all);
    const values = Object.values(all);
    const fn = new Function(...names, `return (${a.expression});`);
    out[a.var] = fn(...values);
    all[a.var] = out[a.var];
  }
  return { vars: out };
};

export default assignment;
