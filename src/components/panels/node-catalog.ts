import type { LucideIcon } from 'lucide-react';
import {
  Play, StopCircle, GitFork, GitBranchPlus, Equal, Workflow,
  Table, FileSpreadsheet, Grid3x3, Database, ShieldAlert, Layers,
  Radio, Sparkles, Shield, CheckCircle2, Calculator, Tag,
} from 'lucide-react';
import type { NodeType, NodeCategory } from '@/engine/workflow-types';

export type CatalogEntry = {
  type: NodeType;
  category: NodeCategory;
  categoryLabel: string;
  title: string;
  description: string;
  icon: LucideIcon;
  defaultConfig: Record<string, unknown>;
};

export const CATALOG: CatalogEntry[] = [
  { type: 'assignment', category: 'compute', categoryLabel: 'Assignment', title: 'Assignment',
    description: 'Assign, update, or calculate values', icon: Equal,
    defaultConfig: { assignments: [{ var: 'new_var', expression: '0' }] } },
  { type: 'split', category: 'flow', categoryLabel: 'Split', title: 'Split',
    description: 'Split data based on conditions', icon: GitFork,
    defaultConfig: { expression: 'true' } },
  { type: 'rule', category: 'compute', categoryLabel: 'Rule', title: 'Rule',
    description: 'Set values based on conditions', icon: Workflow,
    defaultConfig: { when: 'true', then: {}, else: {} } },
  { type: 'scorecard', category: 'compute', categoryLabel: 'Scorecard', title: 'Scorecard',
    description: 'Calculate score from weighted factors', icon: FileSpreadsheet,
    defaultConfig: { weights: {}, intercept: 0, pdo: 20, base_score: 600, output_var: 'score' } },
  { type: 'decision_table', category: 'compute', categoryLabel: 'Decision Table', title: 'Decision Table',
    description: 'Express multi-conditions with multiple results per case', icon: Table,
    defaultConfig: { rows: [], default_result: {} } },
  { type: 'matrix_2d', category: 'compute', categoryLabel: '2D Matrix', title: '2D Matrix',
    description: 'Define a result based on two conditions', icon: Grid3x3,
    defaultConfig: { x_var: '', y_var: '', x_bins: [], y_bins: [], values: [[]], output_var: 'result' } },
  { type: 'ml_model', category: 'model', categoryLabel: 'AI', title: 'AI',
    description: 'Use advanced AI models in your decision flow', icon: Sparkles,
    defaultConfig: { model_id: 'pd_v1', output_var: 'pd_score' } },
  { type: 'bureau_pull', category: 'integration', categoryLabel: 'Integration', title: 'Bureau Pull',
    description: 'Pull credit bureau data', icon: Database,
    defaultConfig: { provider: 'experian', hard: true } },
  { type: 'fraud_check', category: 'integration', categoryLabel: 'Integration', title: 'Fraud Check',
    description: 'Run fraud screening', icon: ShieldAlert, defaultConfig: {} },
  { type: 'internal_data', category: 'integration', categoryLabel: 'Integration', title: 'Internal Data',
    description: 'Fetch existing-customer behaviour', icon: Layers, defaultConfig: {} },
  { type: 'alt_data', category: 'integration', categoryLabel: 'Integration', title: 'Alt Data',
    description: 'Open banking and alt signals', icon: Radio, defaultConfig: {} },
  { type: 'policy_rule', category: 'model', categoryLabel: 'Policy', title: 'Policy Rule',
    description: 'Hard cutoffs (age, income, blacklist)', icon: Shield,
    defaultConfig: { rules: [], output_var: 'policy_pass' } },
  { type: 'decision', category: 'output', categoryLabel: 'Output', title: 'Decision',
    description: 'Approve / Decline / Refer', icon: CheckCircle2,
    defaultConfig: { outcome: 'approve', reason_code: '' } },
  { type: 'limit_calc', category: 'output', categoryLabel: 'Output', title: 'Limit Calculator',
    description: 'Compute approved credit limit', icon: Calculator,
    defaultConfig: { expression: 'income_monthly * 0.3', output_var: 'credit_limit' } },
  { type: 'pricing_tier', category: 'output', categoryLabel: 'Output', title: 'Pricing Tier',
    description: 'APR / rate by score band', icon: Tag,
    defaultConfig: { band_var: 'score_band', tiers: [], output_var: 'apr' } },
  { type: 'branch', category: 'flow', categoryLabel: 'Branch', title: 'Branch',
    description: 'Multi-way split on value bands', icon: GitBranchPlus,
    defaultConfig: { var: '', bands: [] } },
  { type: 'start', category: 'flow', categoryLabel: 'Flow', title: 'Start',
    description: 'Entry point', icon: Play, defaultConfig: {} },
  { type: 'end', category: 'flow', categoryLabel: 'Flow', title: 'End',
    description: 'Terminal output', icon: StopCircle, defaultConfig: {} },
];
