import type { Node, NodeProps } from '@xyflow/react';
import { Workflow } from 'lucide-react';
import { NodeCard } from '../NodeCard';

type RuleNodeType = Node<{ label: string; config: Record<string, unknown> }, 'rule'>;

export function RuleNode({ data, selected }: NodeProps<RuleNodeType>) {
  return (
    <NodeCard
      icon={Workflow}
      category="compute"
      categoryLabel="Rule"
      title={data.label}
      selected={selected}
    />
  );
}
