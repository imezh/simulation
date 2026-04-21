import type { Node, NodeProps } from '@xyflow/react';
import { StopCircle } from 'lucide-react';
import { NodeCard } from '../NodeCard';

type EndNodeType = Node<{ label: string; config: Record<string, unknown> }, 'end'>;

export function EndNode({ data, selected }: NodeProps<EndNodeType>) {
  return (
    <NodeCard
      icon={StopCircle}
      category="flow"
      categoryLabel="End"
      title={data.label}
      selected={selected}
      handles={[]}
    />
  );
}
