import type { Node, NodeProps } from '@xyflow/react';
import { Shield } from 'lucide-react';
import { NodeCard } from '../NodeCard';

type PolicyRuleNodeType = Node<{ label: string; config: Record<string, unknown> }, 'policy_rule'>;

export function PolicyRuleNode({ data, selected }: NodeProps<PolicyRuleNodeType>) {
  return (
    <NodeCard
      icon={Shield}
      category="model"
      categoryLabel="Policy Rule"
      title={data.label}
      selected={selected}
    />
  );
}
