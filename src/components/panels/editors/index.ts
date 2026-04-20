import type { FC } from 'react';
import type { NodeType, WorkflowNode } from '@/engine/workflow-types';
import { LabelEditor } from './LabelEditor';
import { SplitEditor } from './SplitEditor';
import { ScorecardEditor } from './ScorecardEditor';
import { PolicyRuleEditor } from './PolicyRuleEditor';
import { DecisionEditor } from './DecisionEditor';
import { Matrix2DEditor } from './Matrix2DEditor';
import { AssignmentEditor } from './AssignmentEditor';
import { LimitCalcEditor } from './LimitCalcEditor';
import { PricingTierEditor } from './PricingTierEditor';
import { BranchEditor } from './BranchEditor';

export type EditorProps = { workflowId: string; node: WorkflowNode };

export function editorFor(type: NodeType): FC<EditorProps> {
  switch (type) {
    case 'split':
      return SplitEditor;
    case 'scorecard':
      return ScorecardEditor;
    case 'policy_rule':
      return PolicyRuleEditor;
    case 'decision':
      return DecisionEditor;
    case 'matrix_2d':
      return Matrix2DEditor;
    case 'assignment':
      return AssignmentEditor;
    case 'limit_calc':
      return LimitCalcEditor;
    case 'pricing_tier':
      return PricingTierEditor;
    case 'branch':
      return BranchEditor;
    default:
      return LabelEditor;
  }
}
