import type { Node, NodeProps } from '@xyflow/react';
import { GitBranchPlus } from 'lucide-react';
import { NodeCard } from '../NodeCard';

type BranchNodeType = Node<{ label: string; config: { bands?: { label: string }[] } }, 'branch'>;

export function BranchNode({ data, selected }: NodeProps<BranchNodeType>) {
  const bands = data.config?.bands ?? [];
  const handles = bands.length > 0
    ? bands.map((b) => ({ id: b.label, label: b.label }))
    : [{ id: 'default' }];

  return (
    <NodeCard
      icon={GitBranchPlus}
      category="flow"
      categoryLabel="Branch"
      title={data.label}
      selected={selected}
      handles={handles}
    />
  );
}
