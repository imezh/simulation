import type { Node, NodeProps } from '@xyflow/react';
import { Sparkles } from 'lucide-react';
import { NodeCard } from '../NodeCard';

type MLModelNodeType = Node<{ label: string; config: Record<string, unknown> }, 'ml_model'>;

export function MLModelNode({ data, selected }: NodeProps<MLModelNodeType>) {
  return (
    <NodeCard
      icon={Sparkles}
      category="model"
      categoryLabel="ML Model"
      title={data.label}
      selected={selected}
    />
  );
}
