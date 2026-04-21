import type { Node, NodeProps } from '@xyflow/react';
import { Tag } from 'lucide-react';
import { NodeCard } from '../NodeCard';

type PricingTierNodeType = Node<{ label: string; config: Record<string, unknown> }, 'pricing_tier'>;

export function PricingTierNode({ data, selected }: NodeProps<PricingTierNodeType>) {
  return (
    <NodeCard
      icon={Tag}
      category="output"
      categoryLabel="Pricing Tier"
      title={data.label}
      selected={selected}
    />
  );
}
