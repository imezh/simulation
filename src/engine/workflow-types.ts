export type NodeCategory = 'flow' | 'compute' | 'integration' | 'model' | 'output';

export type NodeType =
  | 'start'
  | 'end'
  | 'split'
  | 'branch'
  | 'assignment'
  | 'rule'
  | 'decision_table'
  | 'scorecard'
  | 'matrix_2d'
  | 'bureau_pull'
  | 'fraud_check'
  | 'internal_data'
  | 'alt_data'
  | 'ml_model'
  | 'policy_rule'
  | 'decision'
  | 'limit_calc'
  | 'pricing_tier';

export type WorkflowNode = {
  id: string;
  type: NodeType;
  position: { x: number; y: number };
  data: {
    label: string;
    config: Record<string, unknown>;
  };
};

export type WorkflowEdge = {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  label?: string;
};

export type Product = 'credit_card' | 'unsecured_loan' | 'bnpl';

export type Workflow = {
  id: string;
  product: Product;
  name: string;
  version: number;
  parentVersionId?: string;
  status: 'draft' | 'live' | 'archived';
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  constantsSetId?: string;
  createdAt: string;
  updatedAt: string;
  author: string;
};

export type DecisionOutcome = 'approve' | 'decline' | 'refer';

export type ExecutionTrace = {
  applicantId: string;
  nodePath: string[];
  vars: Record<string, unknown>;
  decision: DecisionOutcome;
  reason_code?: string;
  assigned_limit?: number;
  assigned_apr?: number;
};

export type ExecContext = {
  applicant: Record<string, unknown>;
  vars: Record<string, unknown>;
  constants: Record<string, unknown>;
};

export type NodeResult = {
  nextHandle?: string;
  vars?: Record<string, unknown>;
  terminate?: ExecutionTrace;
};

export type NodeExecutor = (ctx: ExecContext, node: WorkflowNode) => NodeResult;
