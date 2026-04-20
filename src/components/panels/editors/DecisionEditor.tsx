import { useWorkflowStore } from '@/store/workflows';
import { Field, inputCls } from './common';
import { LabelField } from './LabelField';
import type { EditorProps } from './index';

type DecisionConfig = { outcome: 'approve' | 'decline' | 'refer'; reason_code?: string };

export function DecisionEditor({ workflowId, node }: EditorProps) {
  const update = useWorkflowStore((s) => s.updateNodeConfig);
  const cfg = node.data.config as DecisionConfig;
  const patch = (delta: Partial<DecisionConfig>) => update(workflowId, node.id, { ...cfg, ...delta });

  return (
    <>
      <LabelField workflowId={workflowId} node={node} />
      <Field label="Outcome">
        <select
          className={inputCls}
          value={cfg.outcome ?? 'approve'}
          onChange={(e) => patch({ outcome: e.target.value as DecisionConfig['outcome'] })}
        >
          <option value="approve">Approve</option>
          <option value="decline">Decline</option>
          <option value="refer">Refer</option>
        </select>
      </Field>
      {cfg.outcome !== 'approve' && (
        <Field label="Reason code">
          <input
            className={inputCls}
            value={cfg.reason_code ?? ''}
            onChange={(e) => patch({ reason_code: e.target.value })}
          />
        </Field>
      )}
    </>
  );
}
