import { describe, it, expect } from 'vitest';
import { generateDataset } from './seed-data';
import type { Applicant } from './types';

describe('generateDataset', () => {
  it('returns deterministic records for the same seed', () => {
    const a = generateDataset('historical_q4', 100, 42);
    const b = generateDataset('historical_q4', 100, 42);
    expect(a.applicants).toEqual(b.applicants);
  });

  it('respects the requested size', () => {
    const d = generateDataset('historical_q4', 500, 1);
    expect(d.applicants).toHaveLength(500);
  });

  it('produces realistic field ranges', () => {
    const d = generateDataset('historical_q4', 2000, 7);
    for (const a of d.applicants) {
      expect(a.fico).toBeGreaterThanOrEqual(300);
      expect(a.fico).toBeLessThanOrEqual(850);
      expect(a.age).toBeGreaterThanOrEqual(18);
      expect(a.dti).toBeGreaterThanOrEqual(0);
      expect(a.true_pd_12m).toBeGreaterThanOrEqual(0);
      expect(a.true_pd_12m).toBeLessThanOrEqual(1);
    }
  });

  it('stress preset has higher base PD than historical', () => {
    const hist = generateDataset('historical_q4', 5000, 10);
    const stress = generateDataset('stress_macro', 5000, 10);
    const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    const pdHist = avg(hist.applicants.map((a) => a.true_pd_12m));
    const pdStress = avg(stress.applicants.map((a) => a.true_pd_12m));
    expect(pdStress).toBeGreaterThan(pdHist);
  });

  it('correlates FICO with default rate (higher FICO → lower default)', () => {
    const d = generateDataset('historical_q4', 10000, 3);
    const low = d.applicants.filter((a: Applicant) => a.fico < 600);
    const high = d.applicants.filter((a: Applicant) => a.fico > 750);
    const rate = (xs: Applicant[]) => xs.filter((x) => x.true_default_12m).length / xs.length;
    expect(rate(low)).toBeGreaterThan(rate(high));
  });
});
