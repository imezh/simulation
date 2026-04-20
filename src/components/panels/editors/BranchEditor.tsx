import { useWorkflowStore } from '@/store/workflows';
import { Field, inputCls } from './common';
import { LabelField } from './LabelField';
import type { EditorProps } from './index';

type Band = { label: string; min?: number; max?: number };
type BranchConfig = { var: string; bands: Band[] };

export function BranchEditor({ workflowId, node }: EditorProps) {
  const update = useWorkflowStore((s) => s.updateNodeConfig);
  const cfg = node.data.config as BranchConfig;
  const bands = cfg.bands ?? [];
  const patch = (delta: Partial<BranchConfig>) => update(workflowId, node.id, { ...cfg, ...delta });

  const setBand = (idx: number, b: Partial<Band>) =>
    patch({ bands: bands.map((row, i) => (i === idx ? { ...row, ...b } : row)) });

  return (
    <>
      <LabelField workflowId={workflowId} node={node} />
      <Field label="Variable">
        <input className={inputCls} value={cfg.var ?? ''} onChange={(e) => patch({ var: e.target.value })} />
      </Field>
      <Field label="Bands">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-left text-text-tertiary">
              <th className="pb-1 pr-1 font-medium">Label</th>
              <th className="pb-1 pr-1 font-medium">Min</th>
              <th className="pb-1 pr-1 font-medium">Max</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {bands.map((b, idx) => (
              <tr key={idx}>
                <td className="pr-1 pb-1">
                  <input
                    className={inputCls}
                    value={b.label}
                    onChange={(e) => setBand(idx, { label: e.target.value })}
                  />
                </td>
                <td className="pr-1 pb-1">
                  <input
                    className={inputCls}
                    type="number"
                    value={b.min ?? ''}
                    onChange={(e) =>
                      setBand(idx, { min: e.target.value === '' ? undefined : Number(e.target.value) })
                    }
                  />
                </td>
                <td className="pr-1 pb-1">
                  <input
                    className={inputCls}
                    type="number"
                    value={b.max ?? ''}
                    onChange={(e) =>
                      setBand(idx, { max: e.target.value === '' ? undefined : Number(e.target.value) })
                    }
                  />
                </td>
                <td className="pb-1">
                  <button
                    className="text-text-tertiary hover:text-red-500"
                    onClick={() => patch({ bands: bands.filter((_, i) => i !== idx) })}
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
          onClick={() => patch({ bands: [...bands, { label: '', min: undefined, max: undefined }] })}
        >
          + Add band
        </button>
      </Field>
    </>
  );
}
