import type { NodeExecutor } from '../workflow-types';

const internal_data: NodeExecutor = (ctx) => {
  const a = ctx.applicant as { tenure_years: number; trade_lines: number };
  return {
    vars: {
      internal_existing_customer: a.tenure_years > 2,
      internal_behaviour_score: Math.max(0, 100 - a.trade_lines * 3),
    },
  };
};

export default internal_data;
