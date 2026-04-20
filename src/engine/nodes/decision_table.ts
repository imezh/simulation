import type { NodeExecutor } from '../workflow-types';

type Row = {
  conditions: { var: string; op: string; value: number | string }[];
  result: Record<string, unknown>;
};
type DTConfig = { rows: Row[]; default_result?: Record<string, unknown> };

const cmp = (a: unknown, op: string, b: unknown) => {
  switch (op) {
    case '>=':
      return Number(a) >= Number(b);
    case '<=':
      return Number(a) <= Number(b);
    case '>':
      return Number(a) > Number(b);
    case '<':
      return Number(a) < Number(b);
    case '==':
      return a == b;
    case '!=':
      return a != b;
    default:
      return false;
  }
};

const decision_table: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as DTConfig;
  const vars = { ...ctx.applicant, ...ctx.vars, ...ctx.constants };
  for (const row of cfg.rows) {
    if (row.conditions.every((c) => cmp(vars[c.var], c.op, c.value))) {
      return { vars: row.result };
    }
  }
  return { vars: cfg.default_result ?? {} };
};

export default decision_table;
