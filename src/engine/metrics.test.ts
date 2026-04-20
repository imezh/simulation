import { describe, it, expect } from 'vitest';
import { aggregate, gini } from './metrics';
import type { ExecutionTrace } from './workflow-types';
import type { Applicant } from './types';

const mkApp = (over: Partial<Applicant>): Applicant => ({
  id: 'x',
  age: 30,
  income_monthly: 4000,
  employment: 'full',
  housing: 'rent',
  tenure_years: 3,
  fico: 700,
  dti: 0.3,
  utilization: 0.4,
  inquiries_6m: 1,
  trade_lines: 5,
  delinquencies_24m: 0,
  bankruptcy_flag: false,
  true_pd_12m: 0.05,
  true_default_12m: false,
  ...over,
});

const mkTrace = (over: Partial<ExecutionTrace>): ExecutionTrace => ({
  applicantId: 'x',
  nodePath: [],
  vars: {},
  decision: 'approve',
  ...over,
});

describe('aggregate', () => {
  it('computes approval rate', () => {
    const apps = [mkApp({ id: '1' }), mkApp({ id: '2' }), mkApp({ id: '3' })];
    const traces = [
      mkTrace({ applicantId: '1', decision: 'approve' }),
      mkTrace({ applicantId: '2', decision: 'decline' }),
      mkTrace({ applicantId: '3', decision: 'approve' }),
    ];
    const m = aggregate(apps, traces);
    expect(m.approval_rate).toBeCloseTo(2 / 3, 5);
  });

  it('computes bad rate on approved applicants only', () => {
    const apps = [
      mkApp({ id: '1', true_default_12m: true }),
      mkApp({ id: '2', true_default_12m: false }),
      mkApp({ id: '3', true_default_12m: true }),
    ];
    const traces = [
      mkTrace({ applicantId: '1', decision: 'approve' }),
      mkTrace({ applicantId: '2', decision: 'approve' }),
      mkTrace({ applicantId: '3', decision: 'decline' }),
    ];
    const m = aggregate(apps, traces);
    expect(m.bad_rate).toBeCloseTo(0.5, 5);
  });

  it('handles empty approved cohort without NaN', () => {
    const apps = [mkApp({ id: '1' })];
    const traces = [mkTrace({ applicantId: '1', decision: 'decline' })];
    const m = aggregate(apps, traces);
    expect(m.bad_rate).toBe(0);
    expect(m.avg_limit).toBe(0);
  });
});

describe('gini', () => {
  it('is near 0 for uninformative score', () => {
    const g = gini(
      Array.from({ length: 200 }, (_, i) => ({ score: i % 2 === 0 ? 0.5 : 0.5, default: i < 100 })),
    );
    expect(Math.abs(g)).toBeLessThan(0.05);
  });
  it('is positive when score ranks defaults correctly', () => {
    const rows = Array.from({ length: 200 }, (_, i) => ({
      score: 1 - i / 200,
      default: i >= 100,
    }));
    const g = gini(rows);
    expect(g).toBeGreaterThan(0.5);
  });
});
