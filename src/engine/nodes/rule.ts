import type { NodeExecutor } from '../workflow-types';

type RuleConfig = {
  when: string;
  then: Record<string, unknown>;
  else?: Record<string, unknown>;
};

const rule: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as RuleConfig;
  const all = { ...ctx.applicant, ...ctx.vars, ...ctx.constants };
  const fn = new Function(...Object.keys(all), `return (${cfg.when});`);
  const pass = !!fn(...Object.values(all));
  return { vars: pass ? cfg.then : (cfg.else ?? {}) };
};

export default rule;
