import { EXECUTORS } from './nodes';
import type { ExecContext, ExecutionTrace, Workflow, WorkflowNode } from './workflow-types';

const MAX_STEPS = 200;

function findStart(wf: Workflow): WorkflowNode {
  const s = wf.nodes.find((n) => n.type === 'start');
  if (!s) throw new Error('workflow has no start node');
  return s;
}

function nextNode(wf: Workflow, currentId: string, handle?: string): WorkflowNode | null {
  const candidates = wf.edges.filter((e) => e.source === currentId);
  if (candidates.length === 0) return null;
  const matched =
    handle !== undefined
      ? candidates.find((e) => e.sourceHandle === handle)
      : (candidates.find((e) => !e.sourceHandle) ?? candidates[0]);
  if (!matched) throw new Error(`no edge from ${currentId} matches handle=${handle}`);
  const target = wf.nodes.find((n) => n.id === matched.target);
  if (!target) throw new Error(`edge target ${matched.target} not found`);
  return target;
}

export function executeWorkflow(
  wf: Workflow,
  applicant: Record<string, unknown>,
  constants: Record<string, unknown>,
): ExecutionTrace {
  const ctx: ExecContext = { applicant, vars: {}, constants };
  let current: WorkflowNode | null = findStart(wf);
  const path: string[] = [];

  for (let i = 0; i < MAX_STEPS; i++) {
    if (!current) throw new Error('execution ended without a decision');
    path.push(current.id);
    const exec = EXECUTORS[current.type];
    if (!exec) throw new Error(`no executor for node type ${current.type}`);
    const result = exec(ctx, current);
    if (result.vars) Object.assign(ctx.vars, result.vars);
    if (result.terminate) {
      const rawLimit = Number(ctx.vars.credit_limit ?? ctx.vars.approved_amount);
      const rawApr = Number(ctx.vars.apr ?? ctx.vars.assigned_apr);
      return {
        applicantId: String(applicant.id ?? ''),
        nodePath: path,
        vars: { ...ctx.vars },
        decision: result.terminate.decision,
        reason_code: result.terminate.reason_code,
        assigned_limit: Number.isFinite(rawLimit) ? rawLimit : undefined,
        assigned_apr: Number.isFinite(rawApr) ? rawApr : undefined,
      };
    }
    current = nextNode(wf, current.id, result.nextHandle);
  }
  throw new Error(`workflow exceeded ${MAX_STEPS} steps`);
}
