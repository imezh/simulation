/* eslint-disable @typescript-eslint/no-explicit-any */
import type { NodeTypes } from '@xyflow/react';
import { StartNode } from './StartNode';
import { EndNode } from './EndNode';
import { SplitNode } from './SplitNode';
import { BranchNode } from './BranchNode';
import { AssignmentNode } from './AssignmentNode';
import { RuleNode } from './RuleNode';
import { DecisionTableNode } from './DecisionTableNode';
import { ScorecardNode } from './ScorecardNode';
import { Matrix2DNode } from './Matrix2DNode';
import { BureauPullNode } from './BureauPullNode';
import { FraudCheckNode } from './FraudCheckNode';
import { InternalDataNode } from './InternalDataNode';
import { AltDataNode } from './AltDataNode';
import { MLModelNode } from './MLModelNode';
import { PolicyRuleNode } from './PolicyRuleNode';
import { DecisionNode } from './DecisionNode';
import { LimitCalcNode } from './LimitCalcNode';
import { PricingTierNode } from './PricingTierNode';

export const nodeTypes: NodeTypes = {
  start: StartNode as any,
  end: EndNode as any,
  split: SplitNode as any,
  branch: BranchNode as any,
  assignment: AssignmentNode as any,
  rule: RuleNode as any,
  decision_table: DecisionTableNode as any,
  scorecard: ScorecardNode as any,
  matrix_2d: Matrix2DNode as any,
  bureau_pull: BureauPullNode as any,
  fraud_check: FraudCheckNode as any,
  internal_data: InternalDataNode as any,
  alt_data: AltDataNode as any,
  ml_model: MLModelNode as any,
  policy_rule: PolicyRuleNode as any,
  decision: DecisionNode as any,
  limit_calc: LimitCalcNode as any,
  pricing_tier: PricingTierNode as any,
};
