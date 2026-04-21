import { useEffect } from 'react';
import { Plus } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { useWorkflowStore } from '@/store/workflows';
import { useUIStore } from '@/store/ui';
import { FlowCanvas } from '@/components/canvas/FlowCanvas';
import { RightPanel } from '@/components/panels/RightPanel';
import { ResultsDrawer } from '@/components/simulation/ResultsDrawer';

export default function WorkflowsPage() {
  const activeProduct = useUIStore((s) => s.activeProduct);
  const list = useWorkflowStore(useShallow((s) => s.listByProduct(activeProduct)));
  const activeId = useWorkflowStore((s) => s.activeWorkflowId);
  const setActive = useWorkflowStore((s) => s.setActive);
  const openAdd = () => useUIStore.getState().setRightPanel('add-node');

  useEffect(() => {
    if (!activeId && list.length > 0) {
      setActive((list.find((w) => w.status === 'live') ?? list[0]).id);
    }
  }, [activeId, list, setActive]);

  if (!activeId) return <div className="p-6 text-text-secondary">No workflows for this product.</div>;

  return (
    <div className="relative flex h-full">
      <div className="relative min-w-0 flex-1">
        <FlowCanvas workflowId={activeId} />
        <button
          onClick={openAdd}
          className="absolute right-4 top-4 z-10 inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-white shadow-card hover:bg-primary-hover"
        >
          <Plus size={13} />
          Add a node
        </button>
      </div>
      <RightPanel />
      <ResultsDrawer />
    </div>
  );
}
