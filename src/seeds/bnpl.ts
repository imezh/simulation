import type { Workflow } from '@/engine/workflow-types';

const nodePos = (col: number, row: number) => ({ x: 120 + col * 240, y: 40 + row * 110 });

export const bnplV1: Workflow = {
  id: 'wf_bnpl_v1',
  product: 'bnpl',
  name: 'BNPL Instant Origination',
  version: 1,
  status: 'live',
  createdAt: '2026-02-01T00:00:00Z',
  updatedAt: '2026-02-01T00:00:00Z',
  author: 'risk.team',
  constantsSetId: 'const_default_cc',
  nodes: [
    {
      id: 'b1',
      type: 'start',
      position: nodePos(1, 0),
      data: { label: 'Start', config: {} },
    },
    {
      id: 'b2',
      type: 'alt_data',
      position: nodePos(1, 1),
      data: { label: 'Alt Data (bank txn)', config: {} },
    },
    {
      id: 'b3',
      type: 'ml_model',
      position: nodePos(1, 2),
      data: {
        label: 'Instant PD (ML)',
        config: { model_id: 'bnpl_pd_v1', output_var: 'pd_score' },
      },
    },
    {
      id: 'b4',
      type: 'split',
      position: nodePos(1, 3),
      data: {
        label: 'Low risk? (pd < 0.05)',
        config: { expression: 'pd_score < 0.05' },
      },
    },
    {
      id: 'b5',
      type: 'decision',
      position: nodePos(0, 4),
      data: {
        label: 'Approve (Full Limit)',
        config: { outcome: 'approve' },
      },
    },
    {
      id: 'b6',
      type: 'decision_table',
      position: nodePos(2, 4),
      data: {
        label: 'Partial Limit Table',
        config: {
          rows: [
            {
              conditions: [{ var: 'pd_score', op: '<', value: 0.15 }],
              result: { bnpl_limit: 500 },
            },
            {
              conditions: [{ var: 'pd_score', op: '<', value: 0.30 }],
              result: { bnpl_limit: 250 },
            },
          ],
          default_result: { bnpl_limit: 0 },
        },
      },
    },
    {
      id: 'b7',
      type: 'split',
      position: nodePos(2, 5),
      data: {
        label: 'Limit > 0?',
        config: { expression: 'bnpl_limit > 0' },
      },
    },
    {
      id: 'b8',
      type: 'decision',
      position: nodePos(2, 6),
      data: {
        label: 'Approve (Partial Limit)',
        config: { outcome: 'approve' },
      },
    },
    {
      id: 'b9',
      type: 'decision',
      position: nodePos(3, 6),
      data: {
        label: 'Decline (HIGH_RISK_PD)',
        config: { outcome: 'decline', reason_code: 'HIGH_RISK_PD' },
      },
    },
  ],
  edges: [
    { id: 'be1-2', source: 'b1', target: 'b2' },
    { id: 'be2-3', source: 'b2', target: 'b3' },
    { id: 'be3-4', source: 'b3', target: 'b4' },
    { id: 'be4-5', source: 'b4', target: 'b5', sourceHandle: 'yes', label: 'Low risk' },
    { id: 'be4-6', source: 'b4', target: 'b6', sourceHandle: 'no', label: 'Higher risk' },
    { id: 'be6-7', source: 'b6', target: 'b7' },
    { id: 'be7-8', source: 'b7', target: 'b8', sourceHandle: 'yes', label: 'Yes' },
    { id: 'be7-9', source: 'b7', target: 'b9', sourceHandle: 'no', label: 'No' },
  ],
};
