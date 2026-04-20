import type { Workflow } from '@/engine/workflow-types';

const nodePos = (col: number, row: number) => ({ x: 120 + col * 240, y: 40 + row * 110 });

const ccScorecardWeights = {
  fico: -0.012,
  dti: 2.0,
  utilization: 1.3,
  inquiries_6m: 0.1,
  delinquencies_24m: 0.7,
  tenure_years: -0.04,
};

export const creditCardV2: Workflow = {
  id: 'wf_cc_v2',
  product: 'credit_card',
  name: 'Credit Card Origination',
  version: 2,
  status: 'live',
  createdAt: '2026-01-10T00:00:00Z',
  updatedAt: '2026-01-10T00:00:00Z',
  author: 'risk.team',
  constantsSetId: 'const_default_cc',
  nodes: [
    { id: 'n1', type: 'start', position: nodePos(1, 0), data: { label: 'Start', config: {} } },
    {
      id: 'n2',
      type: 'fraud_check',
      position: nodePos(1, 1),
      data: { label: 'Fraud Check (device + velocity)', config: {} },
    },
    {
      id: 'n3',
      type: 'split',
      position: nodePos(1, 2),
      data: { label: 'Reject by fraud score?', config: { expression: 'fraud_score > 0.7' } },
    },
    {
      id: 'n4',
      type: 'decision',
      position: nodePos(0, 3),
      data: {
        label: 'Decline (FRAUD_SUSPECTED)',
        config: { outcome: 'decline', reason_code: 'FRAUD_SUSPECTED' },
      },
    },
    {
      id: 'n5',
      type: 'bureau_pull',
      position: nodePos(2, 3),
      data: { label: 'Bureau Pull (Experian)', config: { provider: 'experian', hard: true } },
    },
    {
      id: 'n6',
      type: 'policy_rule',
      position: nodePos(2, 4),
      data: {
        label: 'Policy Rule',
        config: {
          rules: [
            { var: 'age', op: '>=', value: 21 },
            { var: 'income_monthly', op: '>=', value: 2083 },
            { var: 'bureau_bankruptcy', op: '==', value: false },
            { var: 'bureau_fico', op: '>=', value: 580 },
          ],
          output_var: 'policy_pass',
        },
      },
    },
    {
      id: 'n7',
      type: 'split',
      position: nodePos(2, 5),
      data: { label: 'Policy passed?', config: { expression: 'policy_pass' } },
    },
    {
      id: 'n8',
      type: 'decision',
      position: nodePos(1, 6),
      data: { label: 'Decline (POLICY_FAIL)', config: { outcome: 'decline', reason_code: 'POLICY_FAIL' } },
    },
    {
      id: 'n9',
      type: 'scorecard',
      position: nodePos(3, 6),
      data: {
        label: 'PD Scorecard',
        config: {
          weights: ccScorecardWeights,
          intercept: -2.3,
          pdo: 20,
          base_score: 600,
          output_var: 'pd_score',
        },
      },
    },
    {
      id: 'n10',
      type: 'matrix_2d',
      position: nodePos(3, 7),
      data: {
        label: 'Limit multiplier (score × DTI)',
        config: {
          x_var: 'pd_score',
          y_var: 'dti',
          x_bins: [620, 680, 720, 760],
          y_bins: [0.25, 0.35, 0.45],
          values: [
            [0.1, 0.05, 0.02, 0.01],
            [0.15, 0.1, 0.05, 0.02],
            [0.25, 0.2, 0.1, 0.05],
            [0.35, 0.3, 0.18, 0.08],
            [0.45, 0.4, 0.25, 0.12],
          ],
          output_var: 'limit_multiplier',
        },
      },
    },
    {
      id: 'n11',
      type: 'limit_calc',
      position: nodePos(3, 8),
      data: {
        label: 'Credit limit',
        config: {
          expression: 'income_monthly * limit_multiplier * 12 * 0.85',
          output_var: 'credit_limit',
          max_cap_var: 'limits_max_exposure',
        },
      },
    },
    {
      id: 'n12',
      type: 'branch',
      position: nodePos(3, 9),
      data: {
        label: 'Score band',
        config: {
          var: 'pd_score',
          bands: [
            { label: 'E', max: 620 },
            { label: 'D', min: 620, max: 680 },
            { label: 'C', min: 680, max: 720 },
            { label: 'B', min: 720, max: 760 },
            { label: 'A', min: 760 },
          ],
        },
      },
    },
    {
      id: 'n13',
      type: 'pricing_tier',
      position: nodePos(3, 10),
      data: {
        label: 'APR tier',
        config: {
          band_var: 'score_band',
          tiers: [
            { band: 'A', min_apr: 15, max_apr: 18 },
            { band: 'B', min_apr: 18, max_apr: 22 },
            { band: 'C', min_apr: 22, max_apr: 26 },
            { band: 'D', min_apr: 26, max_apr: 29.99 },
            { band: 'E', min_apr: 29.99, max_apr: 29.99 },
          ],
          output_var: 'apr',
        },
      },
    },
    {
      id: 'n14',
      type: 'decision',
      position: nodePos(3, 11),
      data: { label: 'Approve', config: { outcome: 'approve' } },
    },
  ],
  edges: [
    { id: 'e1-2', source: 'n1', target: 'n2' },
    { id: 'e2-3', source: 'n2', target: 'n3' },
    { id: 'e3-4', source: 'n3', target: 'n4', sourceHandle: 'yes', label: 'Yes' },
    { id: 'e3-5', source: 'n3', target: 'n5', sourceHandle: 'no', label: 'No, continue' },
    { id: 'e5-6', source: 'n5', target: 'n6' },
    { id: 'e6-7', source: 'n6', target: 'n7' },
    { id: 'e7-8', source: 'n7', target: 'n8', sourceHandle: 'no', label: 'No' },
    { id: 'e7-9', source: 'n7', target: 'n9', sourceHandle: 'yes', label: 'Yes, continue' },
    { id: 'e9-10', source: 'n9', target: 'n10' },
    { id: 'e10-11', source: 'n10', target: 'n11' },
    { id: 'e11-12', source: 'n11', target: 'n12' },
    { id: 'e12-13a', source: 'n12', target: 'n13', sourceHandle: 'A' },
    { id: 'e12-13b', source: 'n12', target: 'n13', sourceHandle: 'B' },
    { id: 'e12-13c', source: 'n12', target: 'n13', sourceHandle: 'C' },
    { id: 'e12-13d', source: 'n12', target: 'n13', sourceHandle: 'D' },
    { id: 'e12-13e', source: 'n12', target: 'n13', sourceHandle: 'E' },
    { id: 'e13-14', source: 'n13', target: 'n14' },
  ],
};

export const creditCardV3: Workflow = (() => {
  const clone: Workflow = JSON.parse(JSON.stringify(creditCardV2));
  clone.id = 'wf_cc_v3';
  clone.version = 3;
  clone.parentVersionId = 'wf_cc_v2';
  clone.status = 'draft';
  clone.name = 'Credit Card Origination';
  clone.createdAt = '2026-04-15T00:00:00Z';
  clone.updatedAt = '2026-04-15T00:00:00Z';
  const scorecard = clone.nodes.find((n) => n.id === 'n9')!;
  const cfg = scorecard.data.config as { weights: Record<string, number> };
  cfg.weights = { ...cfg.weights, utilization: 1.5, inquiries_6m: 0.15 };
  return clone;
})();
