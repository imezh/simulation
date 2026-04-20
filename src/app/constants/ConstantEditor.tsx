import { useConstantsStore } from '@/store/constants';
import { CONSTANT_SPECS } from './catalog';
import type { ConstantSpec } from './catalog';

type Group = ConstantSpec['group'];

type Props = {
  group: Group;
};

function formatDisplay(spec: ConstantSpec, value: unknown): string {
  const n = Number(value ?? 0);
  if (spec.type === 'percentage') return `${(n * 100).toFixed(0)}%`;
  if (spec.type === 'money') return `$${n.toLocaleString()}`;
  if (spec.type === 'int') return String(Math.round(n));
  return String(n);
}

export function ConstantEditor({ group }: Props) {
  const activeSetId = useConstantsStore((s) => s.activeSetId);
  const sets = useConstantsStore((s) => s.sets);
  const updateValue = useConstantsStore((s) => s.updateValue);

  const specs = CONSTANT_SPECS.filter((s) => s.group === group);

  if (!activeSetId) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <p className="text-sm text-text-secondary">Select a constants set to edit values.</p>
      </div>
    );
  }

  const activeSet = sets[activeSetId];
  if (!activeSet) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <p className="text-sm text-text-secondary">Constants set not found.</p>
      </div>
    );
  }

  const getValue = (key: string) => {
    const v = activeSet.values[key];
    return v !== undefined ? Number(v) : undefined;
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-md font-semibold text-text-primary">
          {group.charAt(0).toUpperCase() + group.slice(1)}
        </h2>
        <p className="text-xs text-text-secondary mt-0.5">Active set: {activeSet.name}</p>
      </div>

      <div className="space-y-5">
        {specs.map((spec) => {
          const raw = getValue(spec.key);
          const value = raw ?? spec.min ?? 0;
          const min = spec.min ?? 0;
          const max = spec.max ?? 100;
          const step = spec.step ?? 1;

          const handleChange = (v: number) => updateValue(activeSetId, spec.key, v);

          return (
            <div key={spec.key} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-text-primary">{spec.label}</label>
                <span className="text-sm text-text-secondary font-mono">{formatDisplay(spec, value)}</span>
              </div>

              <div className="flex items-center gap-3">
                {spec.type === 'money' ? (
                  <div className="relative flex-1 max-w-[140px]">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-text-secondary">
                      $
                    </span>
                    <input
                      type="number"
                      value={value}
                      min={min}
                      max={max}
                      step={step}
                      onChange={(e) => handleChange(Number(e.target.value))}
                      className="w-full rounded border border-border bg-surface pl-6 pr-2 py-1.5 text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                ) : (
                  <input
                    type="number"
                    value={spec.type === 'percentage' ? Number((value * 100).toFixed(4)) : value}
                    min={spec.type === 'percentage' ? min * 100 : min}
                    max={spec.type === 'percentage' ? max * 100 : max}
                    step={spec.type === 'percentage' ? step * 100 : step}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      handleChange(spec.type === 'percentage' ? v / 100 : v);
                    }}
                    className="w-[100px] rounded border border-border bg-surface px-2 py-1.5 text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                )}

                <input
                  type="range"
                  value={spec.type === 'percentage' ? Number((value * 100).toFixed(4)) : value}
                  min={spec.type === 'percentage' ? min * 100 : min}
                  max={spec.type === 'percentage' ? max * 100 : max}
                  step={spec.type === 'percentage' ? step * 100 : step}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    handleChange(spec.type === 'percentage' ? v / 100 : v);
                  }}
                  className="flex-1 accent-primary"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
