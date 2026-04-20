import { useWorkflowStore } from '@/store/workflows';
import { Field, inputCls } from './common';
import { LabelField } from './LabelField';
import type { EditorProps } from './index';

type Matrix2DConfig = {
  x_var: string;
  y_var: string;
  x_bins: number[];
  y_bins: number[];
  values: number[][];
  output_var: string;
};

export function Matrix2DEditor({ workflowId, node }: EditorProps) {
  const update = useWorkflowStore((s) => s.updateNodeConfig);
  const cfg = node.data.config as Matrix2DConfig;
  const patch = (delta: Partial<Matrix2DConfig>) => update(workflowId, node.id, { ...cfg, ...delta });

  const xBinsStr = (cfg.x_bins ?? []).join(', ');
  const yBinsStr = (cfg.y_bins ?? []).join(', ');

  const parseBins = (s: string) =>
    s
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean)
      .map(Number)
      .filter((n) => !isNaN(n));

  const setCellValue = (row: number, col: number, val: number) => {
    const next = (cfg.values ?? []).map((r, ri) =>
      ri === row ? r.map((c, ci) => (ci === col ? val : c)) : r,
    );
    patch({ values: next });
  };

  return (
    <>
      <LabelField workflowId={workflowId} node={node} />
      <Field label="X variable">
        <input
          className={inputCls}
          value={cfg.x_var ?? ''}
          onChange={(e) => patch({ x_var: e.target.value })}
        />
      </Field>
      <Field label="Y variable">
        <input
          className={inputCls}
          value={cfg.y_var ?? ''}
          onChange={(e) => patch({ y_var: e.target.value })}
        />
      </Field>
      <Field label="X bins (comma-separated thresholds)" hint="e.g. 0.1, 0.3, 0.6">
        <input
          className={inputCls}
          value={xBinsStr}
          onChange={(e) => patch({ x_bins: parseBins(e.target.value) })}
        />
      </Field>
      <Field label="Y bins (comma-separated thresholds)">
        <input
          className={inputCls}
          value={yBinsStr}
          onChange={(e) => patch({ y_bins: parseBins(e.target.value) })}
        />
      </Field>
      <Field label="Values matrix">
        {cfg.values && cfg.values.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="text-xs">
              <tbody>
                {cfg.values.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => (
                      <td key={ci} className="pr-1 pb-1">
                        <input
                          className="w-14 rounded border border-border bg-surface px-1.5 py-1 text-xs font-mono focus:outline-none"
                          type="number"
                          value={cell}
                          onChange={(e) => setCellValue(ri, ci, Number(e.target.value))}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-xs text-text-tertiary">No values defined.</div>
        )}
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
