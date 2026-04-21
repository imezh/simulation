import type { Node, NodeProps } from '@xyflow/react';
import { Play } from 'lucide-react';
import { NodeCard } from '../NodeCard';

type StartNodeType = Node<{ label: string; config: Record<string, unknown> }, 'start'>;

export function StartNode({ data, selected }: NodeProps<StartNodeType>) {
  return (
    <NodeCard
      icon={Play}
      category="flow"
      categoryLabel="Start"
      title={data.label}
      selected={selected}
      showTargetHandle={false}
    />
  );
}
