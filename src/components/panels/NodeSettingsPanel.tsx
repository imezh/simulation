import { createElement } from 'react';
import { X } from 'lucide-react';
import { useWorkflowStore } from '@/store/workflows';
import { useUIStore } from '@/store/ui';
import { editorFor } from './editors';

export function NodeSettingsPanel() {
  const activeId = useWorkflowStore((s) => s.activeWorkflowId);
  const nodeId = useUIStore((s) => s.selectedNodeId);
  const wf = useWorkflowStore((s) => (activeId ? s.workflows[activeId] : null));
  const node = wf && nodeId ? wf.nodes.find((n) => n.id === nodeId) : null;
  const close = () => useUIStore.getState().setSelectedNode(null);

  if (!node || !wf) return null;

  return (
    <div className="flex h-full w-96 flex-col border-l border-border bg-surface">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div>
          <div className="text-[11px] uppercase tracking-wide text-text-tertiary">{node.type}</div>
          <h2 className="text-sm font-semibold">{node.data.label}</h2>
        </div>
        <button onClick={close} className="rounded p-1 text-text-tertiary hover:bg-slate-100">
          <X size={14} />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {createElement(editorFor(node.type), { workflowId: wf.id, node })}
      </div>
    </div>
  );
}
