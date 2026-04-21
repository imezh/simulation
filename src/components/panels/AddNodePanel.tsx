import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { CATALOG, type CatalogEntry } from './node-catalog';
import { useWorkflowStore } from '@/store/workflows';
import { useUIStore } from '@/store/ui';
import { cn } from '@/lib/utils';
import { CATEGORY_PASTEL } from '@/lib/category-colors';

export function AddNodePanel() {
  const [q, setQ] = useState('');
  const close = () => useUIStore.getState().setRightPanel('closed');
  const activeId = useWorkflowStore((s) => s.activeWorkflowId);
  const updateNodes = useWorkflowStore((s) => s.updateNodes);
  const insertBetween = useWorkflowStore((s) => s.insertNodeBetween);
  const insertEdgeId = useUIStore((s) => s.insertEdgeId);
  const clearInsertEdge = useUIStore((s) => s.clearInsertEdge);

  const filtered = useMemo(
    () =>
      CATALOG.filter(
        (e) =>
          e.title.toLowerCase().includes(q.toLowerCase()) ||
          e.description.toLowerCase().includes(q.toLowerCase()),
      ),
    [q],
  );

  const addNode = (entry: CatalogEntry) => {
    if (!activeId) return;
    const nextId = `n_${crypto.randomUUID().slice(0, 8)}`;
    const node = {
      id: nextId,
      type: entry.type,
      position: { x: 80, y: 80 },
      data: { label: entry.title, config: structuredClone(entry.defaultConfig) },
    };
    if (insertEdgeId) {
      insertBetween(activeId, insertEdgeId, node);
      clearInsertEdge();
      close();
      return;
    }
    const current = useWorkflowStore.getState().workflows[activeId];
    if (!current) return;
    updateNodes(activeId, [...current.nodes, node]);
  };

  return (
    <div className="flex h-full w-80 flex-col border-l border-border bg-surface">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold">{insertEdgeId ? 'Insert a node' : 'Add a node'}</h2>
        <button onClick={close} className="rounded p-1 text-text-tertiary hover:bg-slate-100">
          <X size={14} />
        </button>
      </div>
      <div className="border-b border-border p-3">
        <div className="relative">
          <Search size={14} className="absolute left-2.5 top-2.5 text-text-tertiary" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search Node types..."
            className="w-full rounded-md border border-border bg-canvas py-1.5 pl-8 pr-3 text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary-ring"
          />
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {filtered.map((e) => (
          <button
            key={e.type}
            onClick={() => addNode(e)}
            className="flex w-full items-center gap-3 rounded-md p-2 text-left hover:bg-slate-50"
          >
            <div
              className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-md',
                CATEGORY_PASTEL[e.category],
              )}
            >
              <e.icon size={16} />
            </div>
            <div className="min-w-0">
              <div className="truncate text-[13px] font-semibold">{e.title}</div>
              <div className="truncate text-xs text-text-secondary">{e.description}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
