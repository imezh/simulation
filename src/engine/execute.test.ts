import { describe, it, expect } from 'vitest';
import { executeWorkflow } from './execute';
import type { Workflow } from './workflow-types';

const tinyWorkflow: Workflow = {
  id: 'w1',
  product: 'credit_card',
  name: 'Tiny',
  version: 1,
  status: 'draft',
  createdAt: '',
  updatedAt: '',
  author: 'x',
  nodes: [
    { id: 'n_start', type: 'start', position: { x: 0, y: 0 }, data: { label: 'Start', config: {} } },
    {
      id: 'n_split',
      type: 'split',
      position: { x: 0, y: 100 },
      data: { label: 'Split', config: { expression: 'fico >= 650' } },
    },
    {
      id: 'n_approve',
      type: 'decision',
      position: { x: 0, y: 200 },
      data: { label: 'Approve', config: { outcome: 'approve' } },
    },
    {
      id: 'n_decline',
      type: 'decision',
      position: { x: 100, y: 200 },
      data: { label: 'Decline', config: { outcome: 'decline', reason_code: 'LOW_FICO' } },
    },
  ],
  edges: [
    { id: 'e1', source: 'n_start', target: 'n_split' },
    { id: 'e2', source: 'n_split', target: 'n_approve', sourceHandle: 'yes' },
    { id: 'e3', source: 'n_split', target: 'n_decline', sourceHandle: 'no' },
  ],
};

describe('executeWorkflow', () => {
  it('approves high-FICO applicant', () => {
    const trace = executeWorkflow(tinyWorkflow, { id: 'A', fico: 720 }, {});
    expect(trace.decision).toBe('approve');
    expect(trace.nodePath).toEqual(['n_start', 'n_split', 'n_approve']);
  });

  it('declines low-FICO applicant with reason', () => {
    const trace = executeWorkflow(tinyWorkflow, { id: 'B', fico: 580 }, {});
    expect(trace.decision).toBe('decline');
    expect(trace.reason_code).toBe('LOW_FICO');
  });

  it('returns a WORKFLOW_BROKEN decline when no outgoing edge is found', () => {
    const brokenWf: Workflow = {
      ...tinyWorkflow,
      edges: [{ id: 'e1', source: 'n_start', target: 'n_split' }],
    };
    const trace = executeWorkflow(brokenWf, { id: 'C', fico: 700 }, {});
    expect(trace.decision).toBe('decline');
    expect(trace.reason_code).toBe('WORKFLOW_BROKEN');
  });
});
