import { useEffect } from 'react';
import { useWorkflowStore } from '@/store/workflows';
import { useUIStore } from '@/store/ui';
import { FlowCanvas } from '@/components/canvas/FlowCanvas';

export default function WorkflowsPage() {
  const activeProduct = useUIStore((s) => s.activeProduct);
  const list = useWorkflowStore((s) => s.listByProduct(activeProduct));
  const activeId = useWorkflowStore((s) => s.activeWorkflowId);
  const setActive = useWorkflowStore((s) => s.setActive);

  useEffect(() => {
    if (!activeId && list.length > 0) {
      const live = list.find((w) => w.status === 'live') ?? list[0];
      setActive(live.id);
    }
  }, [activeId, list, setActive]);

  if (!activeId) return <div className="p-6 text-text-secondary">No workflows for this product.</div>;
  return <FlowCanvas workflowId={activeId} />;
}
