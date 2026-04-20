import type { NodeExecutor } from '../workflow-types';

type SplitConfig = { expression: string };

const split: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as SplitConfig;
  const allVars = { ...ctx.applicant, ...ctx.vars, ...ctx.constants };
  const fn = new Function(...Object.keys(allVars), `return (${cfg.expression});`);
  const pass = !!fn(...Object.values(allVars));
  return { nextHandle: pass ? 'yes' : 'no' };
};

export default split;
