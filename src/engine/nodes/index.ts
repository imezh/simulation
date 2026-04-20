import type { NodeType, NodeExecutor } from '../workflow-types';
import start from './start';
import end from './end';
import split from './split';
import branch from './branch';
import assignment from './assignment';
import rule from './rule';
import decision_table from './decision_table';
import scorecard from './scorecard';
import matrix_2d from './matrix_2d';
import bureau_pull from './bureau_pull';
import fraud_check from './fraud_check';
import internal_data from './internal_data';
import alt_data from './alt_data';
import ml_model from './ml_model';
import policy_rule from './policy_rule';
import decision from './decision';
import limit_calc from './limit_calc';
import pricing_tier from './pricing_tier';

export const EXECUTORS: Record<NodeType, NodeExecutor> = {
  start,
  end,
  split,
  branch,
  assignment,
  rule,
  decision_table,
  scorecard,
  matrix_2d,
  bureau_pull,
  fraud_check,
  internal_data,
  alt_data,
  ml_model,
  policy_rule,
  decision,
  limit_calc,
  pricing_tier,
};
