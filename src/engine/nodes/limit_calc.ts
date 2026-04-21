import type { NodeExecutor } from '../workflow-types';
import { evalExpression } from './eval-expression';

type LimitConfig = { expression: string; output_var: string; max_cap_var?: string };

const limit_calc: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as LimitConfig;
  const all = { ...ctx.applicant, ...ctx.vars, ...ctx.constants };
  let value = Number(evalExpression(cfg.expression, all));
  if (cfg.max_cap_var && typeof all[cfg.max_cap_var] === 'number') {
    value = Math.min(value, Number(all[cfg.max_cap_var]));
  }
  return { vars: { [cfg.output_var]: Math.max(0, Math.round(value)) } };
};

export default limit_calc;
