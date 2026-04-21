import { useWorkflowStore } from '@/store/workflows';
import { Field, inputCls } from './common';
import { LabelField } from './LabelField';
import type { EditorProps } from './index';

type Rule = { var: string; op: '>=' | '<=' | '==' | '!=' | '>' | '<'; value: number | boolean };
type PolicyConfig = { rules: Rule[]; output_var: string };

const OPS = ['>=', '<=', '>', '<', '==', '!='] as const;

export function PolicyRuleEditor({ workflowId, node }: EditorProps) {
  const update = useWorkflowStore((s) => s.updateNodeConfig);
  const cfg = node.data.config as PolicyConfig;
  const rules = cfg.rules ?? [];
  const patch = (delta: Partial<PolicyConfig>) => update(workflowId, node.id, { ...cfg, ...delta });

  const setRule = (idx: number, r: Partial<Rule>) =>
    patch({ rules: rules.map((row, i) => (i === idx ? { ...row, ...r } : row)) });

  return (
    <>
      <LabelField workflowId={workflowId} node={node} />
      <Field label="Rules">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-left text-text-tertiary">
              <th className="pb-1 pr-1 font-medium">Variable</th>
              <th className="pb-1 pr-1 font-medium">Op</th>
              <th className="pb-1 pr-1 font-medium">Value</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rules.map((r, idx) => (
              <tr key={idx}>
                <td className="pr-1 pb-1">
                  <input
                    className={inputCls}
                    value={r.var}
                    onChange={(e) => setRule(idx, { var: e.target.value })}
                  />
                </td>
                <td className="pr-1 pb-1">
                  <select
                    className={inputCls}
                    value={r.op}
                    onChange={(e) => setRule(idx, { op: e.target.value as Rule['op'] })}
                  >
                    {OPS.map((op) => (
                      <option key={op}>{op}</option>
                    ))}
                  </select>
                </td>
                <td className="pr-1 pb-1">
                  <input
                    className={inputCls}
                    value={String(r.value)}
                    onChange={(e) => setRule(idx, { value: Number(e.target.value) })}
                  />
                </td>
                <td className="pb-1">
                  <button
                    className="text-text-tertiary hover:text-red-500"
                    onClick={() => patch({ rules: rules.filter((_, i) => i !== idx) })}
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
          onClick={() => patch({ rules: [...rules, { var: '', op: '>=', value: 0 }] })}
        >
          + Add rule
        </button>
      </Field>
      <Field label="Output variable">
        <input
          className={inputCls}
          value={cfg.output_var ?? ''}
          onChange={(e) => patch({ output_var: e.target.value })}
        />
      </Field>
    </>
  );
}
