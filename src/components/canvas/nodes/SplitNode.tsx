import type { Node, NodeProps } from '@xyflow/react';
import { GitFork } from 'lucide-react';
import { NodeCard } from '../NodeCard';

type SplitNodeType = Node<{ label: string; config: Record<string, unknown> }, 'split'>;

export function SplitNode({ data, selected }: NodeProps<SplitNodeType>) {
  return (
    <NodeCard
      icon={GitFork}
      category="flow"
      categoryLabel="Split"
      title={data.label}
      selected={selected}
      handles={[
        { id: 'yes', label: 'Yes' },
        { id: 'no', label: 'No' },
      ]}
    />
  );
}
