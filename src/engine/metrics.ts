import type { Applicant } from './types';
import type { ExecutionTrace } from './workflow-types';

export type AggregateMetrics = {
  total: number;
  approved: number;
  approval_rate: number;
  bad_rate: number;
  avg_limit: number;
  avg_apr: number;
  auto_decision_rate: number;
  risk_adjusted_revenue: number;
  gini: number;
  reason_codes: Record<string, number>;
};

export function aggregate(applicants: Applicant[], traces: ExecutionTrace[]): AggregateMetrics {
  const byId = new Map(applicants.map((a) => [a.id, a] as const));
  const approved = traces.filter((t) => t.decision === 'approve');
  const declined = traces.filter((t) => t.decision === 'decline');
  const total = traces.length || 1;

  const approvedDefaults = approved.reduce(
    (s, t) => s + (byId.get(t.applicantId)?.true_default_12m ? 1 : 0),
    0,
  );

  const avg = (xs: number[]) => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);
  const limits = approved.map((t) => t.assigned_limit ?? 0).filter((x) => x > 0);
  const aprs = approved.map((t) => t.assigned_apr ?? 0).filter((x) => x > 0);

  const revenue = approved.reduce((s, t) => {
    const a = byId.get(t.applicantId);
    if (!a) return s;
    const limit = t.assigned_limit ?? 0;
    const apr = t.assigned_apr ?? 0;
    const revenueIfOk = limit * 0.3 * (apr / 100);
    const lossIfDefault = limit * 0.6;
    return s + revenueIfOk * (1 - a.true_pd_12m) - lossIfDefault * a.true_pd_12m;
  }, 0);

  const reasonCodes: Record<string, number> = {};
  for (const t of declined) {
    const code = t.reason_code ?? 'UNSPECIFIED';
    reasonCodes[code] = (reasonCodes[code] ?? 0) + 1;
  }

  const giniRows = traces
    .map((t) => {
      const a = byId.get(t.applicantId);
      if (!a) return null;
      const score = a.fico / 850;
      return { score, default: a.true_default_12m };
    })
    .filter((x): x is { score: number; default: boolean } => x !== null);

  return {
    total: traces.length,
    approved: approved.length,
    approval_rate: approved.length / total,
    bad_rate: approved.length === 0 ? 0 : approvedDefaults / approved.length,
    avg_limit: avg(limits),
    avg_apr: avg(aprs),
    auto_decision_rate: traces.filter((t) => t.decision !== 'refer').length / total,
    risk_adjusted_revenue: approved.length === 0 ? 0 : revenue / approved.length,
    gini: gini(giniRows),
    reason_codes: reasonCodes,
  };
}

export function gini(rows: { score: number; default: boolean }[]): number {
  const nBads = rows.filter((r) => r.default).length;
  const nGoods = rows.length - nBads;
  if (nBads === 0 || nGoods === 0) return 0;
  const sorted = [...rows].sort((a, b) => a.score - b.score);
  let sumGoodRanks = 0;
  let i = 0;
  while (i < sorted.length) {
    let j = i;
    while (j < sorted.length && sorted[j].score === sorted[i].score) j++;
    const avgRank = (i + 1 + j) / 2;
    for (let k = i; k < j; k++) {
      if (!sorted[k].default) sumGoodRanks += avgRank;
    }
    i = j;
  }
  const auc = (sumGoodRanks - (nGoods * (nGoods + 1)) / 2) / (nGoods * nBads);
  return 2 * auc - 1;
}
