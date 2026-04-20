import { useWorkflowStore } from '@/store/workflows';
import { Field, inputCls } from './common';
import { LabelField } from './LabelField';
import type { EditorProps } from './index';

type Assignment = { var: string; expression: string };
type AssignmentConfig = { assignments: Assignment[] };

export function AssignmentEditor({ workflowId, node }: EditorProps) {
  const update = useWorkflowStore((s) => s.updateNodeConfig);
  const cfg = node.data.config as AssignmentConfig;
  const rows = cfg.assignments ?? [];
  const patch = (delta: Partial<AssignmentConfig>) => update(workflowId, node.id, { ...cfg, ...delta });

  const setRow = (idx: number, r: Partial<Assignment>) =>
    patch({ assignments: rows.map((row, i) => (i === idx ? { ...row, ...r } : row)) });

  return (
    <>
      <LabelField workflowId={workflowId} node={node} />
      <Field label="Assignments">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-left text-text-tertiary">
              <th className="pb-1 pr-1 font-medium">Variable</th>
              <th className="pb-1 pr-1 font-medium">Expression</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={idx}>
                <td className="pr-1 pb-1">
                  <input
                    className={inputCls}
                    value={r.var}
                    onChange={(e) => setRow(idx, { var: e.target.value })}
                  />
                </td>
                <td className="pr-1 pb-1">
                  <input
                    className={inputCls + ' font-mono'}
                    value={r.expression}
                    onChange={(e) => setRow(idx, { expression: e.target.value })}
                  />
                </td>
                <td className="pb-1">
                  <button
                    className="text-text-tertiary hover:text-red-500"
                    onClick={() => patch({ assignments: rows.filter((_, i) => i !== idx) })}
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button
          className="mt-1 text-xs text-primary hover:underline"
          onClick={() => patch({ assignments: [...rows, { var: '', expression: '' }] })}
        >
          + Add assignment
        </button>
      </Field>
    </>
  );
}
