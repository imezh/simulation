import type { Node, NodeProps } from '@xyflow/react';
import { CheckCircle2 } from 'lucide-react';
import { NodeCard } from '../NodeCard';

type DecisionNodeType = Node<{ label: string; config: Record<string, unknown> }, 'decision'>;

export function DecisionNode({ data, selected }: NodeProps<DecisionNodeType>) {
  return (
    <NodeCard
      icon={CheckCircle2}
      category="output"
      categoryLabel="Decision"
      title={data.label}
      selected={selected}
      handles={[]}
    />
  );
}
