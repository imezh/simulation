import { useWorkflowStore } from '@/store/workflows';
import { Field, inputCls } from './common';
import type { WorkflowNode } from '@/engine/workflow-types';

export function LabelField({ workflowId, node }: { workflowId: string; node: WorkflowNode }) {
  const upsert = useWorkflowStore((s) => s.upsertWorkflow);
  const wf = useWorkflowStore((s) => s.workflows[workflowId]);
  return (
    <Field label="Label">
      <input
        className={inputCls}
        value={node.data.label}
        onChange={(e) => {
          if (!wf) return;
          upsert({
            ...wf,
            nodes: wf.nodes.map((n) =>
              n.id === node.id ? { ...n, data: { ...n.data, label: e.target.value } } : n,
            ),
          });
        }}
      />
    </Field>
  );
}
