import type { Node, NodeProps } from '@xyflow/react';
import { Table } from 'lucide-react';
import { NodeCard } from '../NodeCard';

type DecisionTableNodeType = Node<{ label: string; config: Record<string, unknown> }, 'decision_table'>;

export function DecisionTableNode({ data, selected }: NodeProps<DecisionTableNodeType>) {
  return (
    <NodeCard
      icon={Table}
      category="compute"
      categoryLabel="Decision Table"
      title={data.label}
      selected={selected}
    />
  );
}
