import { useWorkflowStore } from '@/store/workflows';
import { Field, inputCls } from './common';
import { LabelField } from './LabelField';
import type { EditorProps } from './index';

type SplitConfig = { expression: string };

export function SplitEditor({ workflowId, node }: EditorProps) {
  const update = useWorkflowStore((s) => s.updateNodeConfig);
  const cfg = node.data.config as SplitConfig;
  const patch = (delta: Partial<SplitConfig>) => update(workflowId, node.id, { ...cfg, ...delta });

  return (
    <>
      <LabelField workflowId={workflowId} node={node} />
      <Field
        label="Expression"
        hint="Boolean JS expression. Returns true → 'yes' handle, false → 'no' handle."
      >
        <input
          className={inputCls + ' font-mono'}
          value={cfg.expression ?? ''}
          onChange={(e) => patch({ expression: e.target.value })}
        />
      </Field>
    </>
  );
}
