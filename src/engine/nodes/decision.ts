import type { NodeExecutor } from '../workflow-types';

type DecisionConfig = {
  outcome: 'approve' | 'decline' | 'refer';
  reason_code?: string;
};

const decision: NodeExecutor = (_ctx, node) => {
  const cfg = node.data.config as DecisionConfig;
  return {
    terminate: {
      applicantId: '',
      nodePath: [],
      vars: {},
      decision: cfg.outcome,
      reason_code: cfg.reason_code,
    },
  };
};

export default decision;
