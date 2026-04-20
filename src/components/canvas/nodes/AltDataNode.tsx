import type { Node, NodeProps } from '@xyflow/react';
import { Radio } from 'lucide-react';
import { NodeCard } from '../NodeCard';

type AltDataNodeType = Node<{ label: string; config: Record<string, unknown> }, 'alt_data'>;

export function AltDataNode({ data, selected }: NodeProps<AltDataNodeType>) {
  return (
    <NodeCard
      icon={Radio}
      category="integration"
      categoryLabel="Alt Data"
      title={data.label}
      selected={selected}
    />
  );
}
