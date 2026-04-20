import { useWorkflowStore } from '@/store/workflows';
import { Field, inputCls } from './common';
import { LabelField } from './LabelField';
import type { EditorProps } from './index';

type Tier = { band: string; min_apr: number; max_apr: number };
type PricingConfig = { band_var: string; tiers: Tier[]; output_var: string };

export function PricingTierEditor({ workflowId, node }: EditorProps) {
  const update = useWorkflowStore((s) => s.updateNodeConfig);
  const cfg = node.data.config as PricingConfig;
  const tiers = cfg.tiers ?? [];
  const patch = (delta: Partial<PricingConfig>) => update(workflowId, node.id, { ...cfg, ...delta });

  const setTier = (idx: number, t: Partial<Tier>) =>
    patch({ tiers: tiers.map((row, i) => (i === idx ? { ...row, ...t } : row)) });

  return (
    <>
      <LabelField workflowId={workflowId} node={node} />
      <Field label="Band variable">
        <input
          className={inputCls}
          value={cfg.band_var ?? ''}
          onChange={(e) => patch({ band_var: e.target.value })}
        />
      </Field>
      <Field label="Tiers">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-left text-text-tertiary">
              <th className="pb-1 pr-1 font-medium">Band</th>
              <th className="pb-1 pr-1 font-medium">Min APR</th>
              <th className="pb-1 pr-1 font-medium">Max APR</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {tiers.map((t, idx) => (
              <tr key={idx}>
                <td className="pr-1 pb-1">
                  <input
                    className={inputCls}
                    value={t.band}
                    onChange={(e) => setTier(idx, { band: e.target.value })}
                  />
                </td>
                <td className="pr-1 pb-1">
                  <input
                    className={inputCls}
                    type="number"
                    value={t.min_apr}
                    onChange={(e) => setTier(idx, { min_apr: Number(e.target.value) })}
                  />
                </td>
                <td className="pr-1 pb-1">
                  <input
                    className={inputCls}
                    type="number"
                    value={t.max_apr}
                    onChange={(e) => setTier(idx, { max_apr: Number(e.target.value) })}
                  />
                </td>
                <td className="pb-1">
                  <button
                    className="text-text-tertiary hover:text-red-500"
                    onClick={() => patch({ tiers: tiers.filter((_, i) => i !== idx) })}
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
          onClick={() => patch({ tiers: [...tiers, { band: '', min_apr: 0, max_apr: 0 }] })}
        >
          + Add tier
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
