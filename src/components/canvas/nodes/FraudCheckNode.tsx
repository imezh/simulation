import type { Node, NodeProps } from '@xyflow/react';
import { ShieldAlert } from 'lucide-react';
import { NodeCard } from '../NodeCard';

type FraudCheckNodeType = Node<{ label: string; config: Record<string, unknown> }, 'fraud_check'>;

export function FraudCheckNode({ data, selected }: NodeProps<FraudCheckNodeType>) {
  return (
    <NodeCard
      icon={ShieldAlert}
      category="integration"
      categoryLabel="Fraud Check"
      title={data.label}
      selected={selected}
    />
  );
}
