import type { NodeExecutor } from '../workflow-types';
import { evalExpression } from './eval-expression';

type AssignmentConfig = { assignments: { var: string; expression: string }[] };

const assignment: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as AssignmentConfig;
  const all: Record<string, unknown> = { ...ctx.applicant, ...ctx.vars, ...ctx.constants };
  const out: Record<string, unknown> = {};
  for (const a of cfg.assignments) {
    out[a.var] = evalExpression(a.expression, all);
    all[a.var] = out[a.var];
  }
  return { vars: out };
};

export default assignment;
