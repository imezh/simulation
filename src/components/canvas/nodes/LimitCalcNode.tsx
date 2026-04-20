import type { Node, NodeProps } from '@xyflow/react';
import { Calculator } from 'lucide-react';
import { NodeCard } from '../NodeCard';

type LimitCalcNodeType = Node<{ label: string; config: Record<string, unknown> }, 'limit_calc'>;

export function LimitCalcNode({ data, selected }: NodeProps<LimitCalcNodeType>) {
  return (
    <NodeCard
      icon={Calculator}
      category="output"
      categoryLabel="Limit Calculator"
      title={data.label}
      selected={selected}
    />
  );
}
