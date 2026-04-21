import type { NodeExecutor } from '../workflow-types';
import { evalExpression } from './eval-expression';

type RuleConfig = {
  when: string;
  then: Record<string, unknown>;
  else?: Record<string, unknown>;
};

const rule: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as RuleConfig;
  const all = { ...ctx.applicant, ...ctx.vars, ...ctx.constants };
  const pass = !!evalExpression(cfg.when, all);
  return { vars: pass ? cfg.then : (cfg.else ?? {}) };
};

export default rule;
