import type { Node, NodeProps } from '@xyflow/react';
import { FileSpreadsheet } from 'lucide-react';
import { NodeCard } from '../NodeCard';

type ScorecardNodeType = Node<{ label: string; config: Record<string, unknown> }, 'scorecard'>;

export function ScorecardNode({ data, selected }: NodeProps<ScorecardNodeType>) {
  return (
    <NodeCard
      icon={FileSpreadsheet}
      category="compute"
      categoryLabel="Scorecard"
      title={data.label}
      selected={selected}
    />
  );
}
