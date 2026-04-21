import type { NodeExecutor } from '../workflow-types';

type PolicyConfig = {
  rules: { var: string; op: '>=' | '<=' | '==' | '!=' | '>' | '<'; value: number | boolean }[];
  output_var: string;
};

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

const policy_rule: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as PolicyConfig;
  const vars = { ...ctx.applicant, ...ctx.vars, ...ctx.constants };
  const pass = cfg.rules.every((r) => cmp(vars[r.var], r.op, r.value));
  return { vars: { [cfg.output_var]: pass } };
};

export default policy_rule;
