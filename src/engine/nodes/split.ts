import type { NodeExecutor } from '../workflow-types';
import { evalExpression } from './eval-expression';

type SplitConfig = { expression: string };

const split: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as SplitConfig;
  const allVars = { ...ctx.applicant, ...ctx.vars, ...ctx.constants };
  const pass = !!evalExpression(cfg.expression, allVars);
  return { nextHandle: pass ? 'yes' : 'no' };
};

export default split;
