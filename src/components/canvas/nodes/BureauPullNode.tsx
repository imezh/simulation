import type { Node, NodeProps } from '@xyflow/react';
import { Database } from 'lucide-react';
import { NodeCard } from '../NodeCard';

type BureauPullNodeType = Node<{ label: string; config: Record<string, unknown> }, 'bureau_pull'>;

export function BureauPullNode({ data, selected }: NodeProps<BureauPullNodeType>) {
  return (
    <NodeCard
      icon={Database}
      category="integration"
      categoryLabel="Bureau Pull"
      title={data.label}
      selected={selected}
    />
  );
}
