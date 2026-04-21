import type { Node, NodeProps } from '@xyflow/react';
import { Grid3x3 } from 'lucide-react';
import { NodeCard } from '../NodeCard';

type Matrix2DNodeType = Node<{ label: string; config: Record<string, unknown> }, 'matrix_2d'>;

export function Matrix2DNode({ data, selected }: NodeProps<Matrix2DNodeType>) {
  return (
    <NodeCard
      icon={Grid3x3}
      category="compute"
      categoryLabel="2D Matrix"
      title={data.label}
      selected={selected}
    />
  );
}
