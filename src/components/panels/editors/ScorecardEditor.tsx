import { useWorkflowStore } from '@/store/workflows';
import { Field, inputCls } from './common';
import { LabelField } from './LabelField';
import type { EditorProps } from './index';

type ScorecardConfig = {
  weights: Record<string, number>;
  intercept: number;
  pdo?: number;
  base_score?: number;
  output_var: string;
};

export function ScorecardEditor({ workflowId, node }: EditorProps) {
  const update = useWorkflowStore((s) => s.updateNodeConfig);
  const cfg = node.data.config as ScorecardConfig;
  const weights = cfg.weights ?? {};
  const patch = (delta: Partial<ScorecardConfig>) => update(workflowId, node.id, { ...cfg, ...delta });

  const entries = Object.entries(weights);

  const setWeight = (key: string, newKey: string, val: number) => {
    // Guard: renaming to an existing, different key would silently merge.
    if (newKey !== key && newKey !== '' && Object.prototype.hasOwnProperty.call(weights, newKey)) return;
    const next: Record<string, number> = {};
    for (const [k, v] of Object.entries(weights)) {
      next[k === key ? newKey : k] = k === key ? val : v;
    }
    patch({ weights: next });
  };

  const addFactor = () => {
    // Use unique placeholder so repeated clicks don't collide on empty-string key.
    let i = 1;
    let placeholder = 'new_factor';
    while (Object.prototype.hasOwnProperty.call(weights, placeholder)) {
      i += 1;
      placeholder = `new_factor_${i}`;
    }
    patch({ weights: { ...weights, [placeholder]: 0 } });
  };

  const removeWeight = (key: string) => {
    const next = { ...weights };
    delete next[key];
    patch({ weights: next });
  };

  return (
    <>
      <LabelField workflowId={workflowId} node={node} />
      <Field label="Weights">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-left text-text-tertiary">
              <th className="pb-1 pr-1 font-medium">Factor</th>
              <th className="pb-1 pr-1 font-medium">Weight</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {entries.map(([k, v]) => (
              <tr key={k}>
                <td className="pr-1 pb-1">
                  <input
                    className={inputCls}
                    value={k}
                    onChange={(e) => setWeight(k, e.target.value, v)}
                  />
                </td>
                <td className="pr-1 pb-1">
                  <input
                    className={inputCls}
                    type="number"
                    value={v}
                    onChange={(e) => setWeight(k, k, Number(e.target.value))}
                  />
                </td>
                <td className="pb-1">
                  <button className="text-text-tertiary hover:text-red-500" onClick={() => removeWeight(k)}>
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button
          className="mt-1 text-xs text-primary hover:underline"
          onClick={addFactor}
        >
          + Add factor
        </button>
      </Field>
      <Field label="Intercept">
        <input
          className={inputCls}
          type="number"
          value={cfg.intercept ?? 0}
          onChange={(e) => patch({ intercept: Number(e.target.value) })}
        />
      </Field>
      <Field label="PDO">
        <input
          className={inputCls}
          type="number"
          value={cfg.pdo ?? ''}
          onChange={(e) => patch({ pdo: e.target.value === '' ? undefined : Number(e.target.value) })}
        />
      </Field>
      <Field label="Base score">
        <input
          className={inputCls}
          type="number"
          value={cfg.base_score ?? ''}
          onChange={(e) => patch({ base_score: e.target.value === '' ? undefined : Number(e.target.value) })}
        />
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
