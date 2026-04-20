import { Handle, Position } from '@xyflow/react';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

type Props = {
  icon: LucideIcon;
  category: 'flow' | 'compute' | 'integration' | 'model' | 'output';
  categoryLabel: string;
  title: string;
  selected?: boolean;
  handles?: { id: string; label?: string; position?: 'bottom' | 'right' }[];
  showTargetHandle?: boolean;
};

const pastel = {
  flow: 'bg-pastel-flow text-violet-700',
  compute: 'bg-pastel-compute text-pink-700',
  integration: 'bg-pastel-integration text-sky-700',
  model: 'bg-pastel-model text-emerald-700',
  output: 'bg-pastel-output text-amber-700',
};

export function NodeCard({
  icon: Icon, category, categoryLabel, title, selected, handles = [{ id: 'default' }], showTargetHandle = true,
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
      <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-md', pastel[category])}>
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
