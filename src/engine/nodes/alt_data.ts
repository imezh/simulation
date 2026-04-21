import type { NodeExecutor } from '../workflow-types';

const alt_data: NodeExecutor = (ctx) => {
  const a = ctx.applicant as { income_monthly: number };
  return { vars: { alt_bank_txn_avg: a.income_monthly * 0.9 } };
};

export default alt_data;
