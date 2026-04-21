import { EXECUTORS } from './nodes';
import type { ExecContext, ExecutionTrace, Workflow, WorkflowNode } from './workflow-types';

const MAX_STEPS = 200;

function findStart(wf: Workflow): WorkflowNode | null {
  return wf.nodes.find((n) => n.type === 'start') ?? null;
}

function nextNode(wf: Workflow, currentId: string, handle?: string): WorkflowNode | null {
  const candidates = wf.edges.filter((e) => e.source === currentId);
  if (candidates.length === 0) return null;
  const matched =
    handle !== undefined
      ? candidates.find((e) => e.sourceHandle === handle)
      : (candidates.find((e) => !e.sourceHandle) ?? candidates[0]);
  if (!matched) return null;
  return wf.nodes.find((n) => n.id === matched.target) ?? null;
}

function brokenTrace(
  applicant: Record<string, unknown>,
  path: string[],
  vars: Record<string, unknown>,
  reason: string,
): ExecutionTrace {
  return {
    applicantId: String(applicant.id ?? ''),
    nodePath: path,
    vars,
    decision: 'decline',
    reason_code: reason,
  };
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
    if (!current) return brokenTrace(applicant, path, { ...ctx.vars }, 'WORKFLOW_BROKEN');
    path.push(current.id);
    const exec = EXECUTORS[current.type];
    if (!exec) return brokenTrace(applicant, path, { ...ctx.vars }, 'WORKFLOW_BROKEN');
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
  return brokenTrace(applicant, path, { ...ctx.vars }, 'WORKFLOW_TIMEOUT');
}
