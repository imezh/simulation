import { useWorkflowStore } from '@/store/workflows';
import { Field, inputCls } from './common';
import { LabelField } from './LabelField';
import type { EditorProps } from './index';

type LimitConfig = { expression: string; output_var: string; max_cap_var?: string };

export function LimitCalcEditor({ workflowId, node }: EditorProps) {
  const update = useWorkflowStore((s) => s.updateNodeConfig);
  const cfg = node.data.config as LimitConfig;
  const patch = (delta: Partial<LimitConfig>) => update(workflowId, node.id, { ...cfg, ...delta });

  return (
    <>
      <LabelField workflowId={workflowId} node={node} />
      <Field label="Expression" hint="JS expression returning a numeric limit.">
        <input
          className={inputCls + ' font-mono'}
          value={cfg.expression ?? ''}
          onChange={(e) => patch({ expression: e.target.value })}
        />
      </Field>
      <Field label="Output variable">
        <input
          className={inputCls}
          value={cfg.output_var ?? ''}
          onChange={(e) => patch({ output_var: e.target.value })}
        />
      </Field>
      <Field label="Max cap variable" hint="Optional. Name of variable holding the maximum cap.">
        <input
          className={inputCls}
          value={cfg.max_cap_var ?? ''}
          onChange={(e) => patch({ max_cap_var: e.target.value || undefined })}
        />
      </Field>
    </>
  );
}
