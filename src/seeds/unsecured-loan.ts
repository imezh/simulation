import type { Workflow } from '@/engine/workflow-types';

const nodePos = (col: number, row: number) => ({ x: 120 + col * 240, y: 40 + row * 110 });

const loanScorecardWeights = {
  fico: -0.010,
  dti: 2.4,
  utilization: 0.9,
  inquiries_6m: 0.12,
  delinquencies_24m: 0.8,
  tenure_years: -0.05,
};

export const unsecuredLoanV1: Workflow = {
  id: 'wf_loan_v1',
  product: 'unsecured_loan',
  name: 'Unsecured Cash Loan Origination',
  version: 1,
  status: 'live',
  createdAt: '2026-01-20T00:00:00Z',
  updatedAt: '2026-01-20T00:00:00Z',
  author: 'risk.team',
  constantsSetId: 'const_default_cc',
  nodes: [
    {
      id: 'ln1',
      type: 'start',
      position: nodePos(1, 0),
      data: { label: 'Start', config: {} },
    },
    {
      id: 'ln2',
      type: 'fraud_check',
      position: nodePos(1, 1),
      data: { label: 'Fraud Check', config: {} },
    },
    {
      id: 'ln3',
      type: 'bureau_pull',
      position: nodePos(1, 2),
      data: {
        label: 'Bureau Pull (Equifax)',
        config: { provider: 'equifax', hard: true },
      },
    },
    {
      id: 'ln4',
      type: 'policy_rule',
      position: nodePos(1, 3),
      data: {
        label: 'Policy Rule (PTI / FICO)',
        config: {
          rules: [
            { var: 'age', op: '>=', value: 18 },
            { var: 'income_monthly', op: '>=', value: 1500 },
            { var: 'bureau_bankruptcy', op: '==', value: false },
            { var: 'bureau_fico', op: '>=', value: 600 },
            { var: 'dti', op: '<=', value: 0.45 },
          ],
          output_var: 'policy_pass',
        },
      },
    },
    {
      id: 'ln5',
      type: 'split',
      position: nodePos(1, 4),
      data: {
        label: 'Policy passed?',
        config: { expression: 'policy_pass' },
      },
    },
    {
      id: 'ln6',
      type: 'decision',
      position: nodePos(0, 5),
      data: {
        label: 'Decline (POLICY_FAIL)',
        config: { outcome: 'decline', reason_code: 'POLICY_FAIL' },
      },
    },
    {
      id: 'ln7',
      type: 'scorecard',
      position: nodePos(2, 5),
      data: {
        label: 'Installment PD Scorecard',
        config: {
          weights: loanScorecardWeights,
          intercept: -2.1,
          pdo: 20,
          base_score: 600,
          output_var: 'pd_score',
        },
      },
    },
    {
      id: 'ln8',
      type: 'decision_table',
      position: nodePos(2, 6),
      data: {
        label: 'Rate Table (score × term)',
        config: {
          rows: [
            {
              conditions: [
                { var: 'pd_score', op: '>=', value: 740 },
                { var: 'loan_term_months', op: '<=', value: 36 },
              ],
              result: { base_rate: 8.9 },
            },
            {
              conditions: [
                { var: 'pd_score', op: '>=', value: 740 },
                { var: 'loan_term_months', op: '>', value: 36 },
              ],
              result: { base_rate: 10.5 },
            },
            {
              conditions: [
                { var: 'pd_score', op: '>=', value: 680 },
                { var: 'loan_term_months', op: '<=', value: 36 },
              ],
              result: { base_rate: 13.9 },
            },
            {
              conditions: [
                { var: 'pd_score', op: '>=', value: 680 },
                { var: 'loan_term_months', op: '>', value: 36 },
              ],
              result: { base_rate: 15.9 },
            },
            {
              conditions: [
                { var: 'pd_score', op: '>=', value: 620 },
                { var: 'loan_term_months', op: '<=', value: 36 },
              ],
              result: { base_rate: 19.9 },
            },
            {
              conditions: [
                { var: 'pd_score', op: '>=', value: 620 },
                { var: 'loan_term_months', op: '>', value: 36 },
              ],
              result: { base_rate: 22.9 },
            },
          ],
          default_result: { base_rate: 28.9 },
        },
      },
    },
    {
      id: 'ln9',
      type: 'assignment',
      position: nodePos(2, 7),
      data: {
        label: 'Approved Amount',
        config: {
          assignments: [
            {
              var: 'approved_amount',
              expression: 'Math.min(income_monthly * 6, 35000)',
            },
          ],
        },
      },
    },
    {
      id: 'ln10',
      type: 'decision',
      position: nodePos(2, 8),
      data: {
        label: 'Approve',
        config: { outcome: 'approve' },
      },
    },
  ],
  edges: [
    { id: 'le1-2', source: 'ln1', target: 'ln2' },
    { id: 'le2-3', source: 'ln2', target: 'ln3' },
    { id: 'le3-4', source: 'ln3', target: 'ln4' },
    { id: 'le4-5', source: 'ln4', target: 'ln5' },
    { id: 'le5-6', source: 'ln5', target: 'ln6', sourceHandle: 'no', label: 'No' },
    { id: 'le5-7', source: 'ln5', target: 'ln7', sourceHandle: 'yes', label: 'Yes' },
    { id: 'le7-8', source: 'ln7', target: 'ln8' },
    { id: 'le8-9', source: 'ln8', target: 'ln9' },
    { id: 'le9-10', source: 'ln9', target: 'ln10' },
  ],
};

export const unsecuredLoanV2: Workflow = (() => {
  const clone: Workflow = JSON.parse(JSON.stringify(unsecuredLoanV1));
  clone.id = 'wf_loan_v2';
  clone.version = 2;
  clone.parentVersionId = 'wf_loan_v1';
  clone.status = 'draft';
  clone.createdAt = '2026-03-10T00:00:00Z';
  clone.updatedAt = '2026-03-10T00:00:00Z';
  // Challenger: tighten DTI cutoff to 0.40 and tune scorecard weights
  const policyNode = clone.nodes.find((n) => n.id === 'ln4')!;
  const policyCfg = policyNode.data.config as {
    rules: { var: string; op: string; value: number | boolean }[];
    output_var: string;
  };
  policyCfg.rules = policyCfg.rules.map((r) =>
    r.var === 'dti' ? { ...r, value: 0.40 } : r,
  );
  const scorecardNode = clone.nodes.find((n) => n.id === 'ln7')!;
  const scorecardCfg = scorecardNode.data.config as { weights: Record<string, number> };
  scorecardCfg.weights = { ...scorecardCfg.weights, dti: 2.8, delinquencies_24m: 1.0 };
  return clone;
})();
