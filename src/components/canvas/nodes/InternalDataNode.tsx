import type { Node, NodeProps } from '@xyflow/react';
import { Layers } from 'lucide-react';
import { NodeCard } from '../NodeCard';

type InternalDataNodeType = Node<{ label: string; config: Record<string, unknown> }, 'internal_data'>;

export function InternalDataNode({ data, selected }: NodeProps<InternalDataNodeType>) {
  return (
    <NodeCard
      icon={Layers}
      category="integration"
      categoryLabel="Internal Data"
      title={data.label}
      selected={selected}
    />
  );
}
