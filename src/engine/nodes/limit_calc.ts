import type { NodeExecutor } from '../workflow-types';

type LimitConfig = { expression: string; output_var: string; max_cap_var?: string };

const limit_calc: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as LimitConfig;
  const all = { ...ctx.applicant, ...ctx.vars, ...ctx.constants };
  const fn = new Function(...Object.keys(all), `return (${cfg.expression});`);
  let value = Number(fn(...Object.values(all)));
  if (cfg.max_cap_var && typeof all[cfg.max_cap_var] === 'number') {
    value = Math.min(value, Number(all[cfg.max_cap_var]));
  }
  return { vars: { [cfg.output_var]: Math.max(0, Math.round(value)) } };
};

export default limit_calc;
