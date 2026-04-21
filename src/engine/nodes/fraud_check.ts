import type { NodeExecutor } from '../workflow-types';

const fraud_check: NodeExecutor = (ctx) => {
  const a = ctx.applicant as { id: string; inquiries_6m: number };
  const h = Array.from(a.id).reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 0);
  const base = (h % 100) / 100;
  const score = Math.min(1, base * 0.7 + a.inquiries_6m * 0.04);
  return { vars: { fraud_score: score } };
};

export default fraud_check;
