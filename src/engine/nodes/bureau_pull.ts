import type { NodeExecutor } from '../workflow-types';

const bureau_pull: NodeExecutor = (ctx) => {
  const a = ctx.applicant as {
    fico: number;
    dti: number;
    utilization: number;
    inquiries_6m: number;
    trade_lines: number;
    delinquencies_24m: number;
    bankruptcy_flag: boolean;
  };
  return {
    vars: {
      bureau_fico: a.fico,
      bureau_dti: a.dti,
      bureau_util: a.utilization,
      bureau_inquiries: a.inquiries_6m,
      bureau_trade_lines: a.trade_lines,
      bureau_delinquencies: a.delinquencies_24m,
      bureau_bankruptcy: a.bankruptcy_flag,
    },
  };
};

export default bureau_pull;
