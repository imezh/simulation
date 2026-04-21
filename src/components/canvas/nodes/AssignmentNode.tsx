import type { Node, NodeProps } from '@xyflow/react';
import { Equal } from 'lucide-react';
import { NodeCard } from '../NodeCard';

type AssignmentNodeType = Node<{ label: string; config: Record<string, unknown> }, 'assignment'>;

export function AssignmentNode({ data, selected }: NodeProps<AssignmentNodeType>) {
  return (
    <NodeCard
      icon={Equal}
      category="compute"
      categoryLabel="Assignment"
      title={data.label}
      selected={selected}
    />
  );
}
