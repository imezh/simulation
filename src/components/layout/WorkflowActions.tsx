import { useEffect, useRef, useState } from 'react';
import { MoreHorizontal, GitBranch, Trash2 } from 'lucide-react';
import { useWorkflowStore } from '@/store/workflows';

export function WorkflowActions() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const activeId = useWorkflowStore((s) => s.activeWorkflowId);
  const fork = useWorkflowStore((s) => s.forkWorkflow);
  const del = useWorkflowStore((s) => s.deleteWorkflow);
  const setActive = useWorkflowStore((s) => s.setActive);

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [open]);

  if (!activeId) return null;

  const onFork = () => {
    const id = fork(activeId);
    if (id) setActive(id);
    setOpen(false);
  };
  const onDelete = () => {
    if (!confirm('Delete this workflow?')) return;
    del(activeId);
    setActive(null);
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((x) => !x)}
        className="rounded-md p-1.5 text-text-tertiary hover:bg-slate-100"
        title="Workflow actions"
      >
        <MoreHorizontal size={16} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-20 mt-1 w-44 rounded-md border border-border bg-surface shadow-card">
          <button
            onClick={onFork}
            className="flex w-full items-center gap-2 px-3 py-2 text-xs hover:bg-slate-50"
          >
            <GitBranch size={13} /> Fork as new version
          </button>
          <button
            onClick={onDelete}
            className="flex w-full items-center gap-2 px-3 py-2 text-xs text-negative hover:bg-rose-50"
          >
            <Trash2 size={13} /> Delete
          </button>
        </div>
      )}
    </div>
  );
}
