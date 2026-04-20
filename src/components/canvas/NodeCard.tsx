import { Handle, Position } from '@xyflow/react';
import { cn } from '@/lib/utils';
import { CATEGORY_PASTEL } from '@/lib/category-colors';
import type { LucideIcon } from 'lucide-react';
import type { NodeCategory } from '@/engine/workflow-types';

type Props = {
  icon: LucideIcon;
  category: NodeCategory;
  categoryLabel: string;
  title: string;
  selected?: boolean;
  handles?: { id: string; label?: string; position?: 'bottom' | 'right' }[];
  showTargetHandle?: boolean;
};

export function NodeCard({
  icon: Icon,
  category,
  categoryLabel,
  title,
  selected,
  handles = [{ id: 'default' }],
  showTargetHandle = true,
}: Props) {
  return (
    <div
      className={cn(
        'flex w-[200px] items-center gap-2.5 rounded-lg bg-surface p-2.5 shadow-node transition',
        selected && 'shadow-node-selected',
      )}
    >
      {showTargetHandle && (
        <Handle type="target" position={Position.Top} className="!h-2 !w-2 !border-0 !bg-slate-300" />
      )}
      <div
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-md',
          CATEGORY_PASTEL[category],
        )}
      >
        <Icon size={16} />
      </div>
      <div className="min-w-0">
        <div className="truncate text-[11px] font-medium uppercase tracking-wide text-text-tertiary">
          {categoryLabel}
        </div>
        <div className="truncate text-[13px] font-semibold text-text-primary">{title}</div>
      </div>
      {handles.map((h, i) => (
        <Handle
          key={h.id}
          id={h.id}
          type="source"
          position={Position.Bottom}
          style={{ left: `${((i + 1) * 100) / (handles.length + 1)}%` }}
          className="!h-2 !w-2 !border-0 !bg-slate-300"
        />
      ))}
    </div>
  );
}
