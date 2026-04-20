import { useState } from 'react';
import { Folder, ChevronDown, ChevronRight } from 'lucide-react';
import { CONSTANT_SPECS, GROUP_LABELS } from './catalog';
import type { ConstantSpec } from './catalog';

type Group = ConstantSpec['group'];
const GROUPS = Object.keys(GROUP_LABELS) as Group[];

type Props = {
  selected: Group;
  onSelect: (g: Group) => void;
};

export function ConstantsTree({ selected, onSelect }: Props) {
  const [expanded, setExpanded] = useState<Record<Group, boolean>>({
    policy: true,
    scorecard: true,
    pricing: true,
    limits: true,
  });

  const toggle = (g: Group) => setExpanded((prev) => ({ ...prev, [g]: !prev[g] }));

  return (
    <aside className="w-56 shrink-0 border-r border-border bg-surface overflow-y-auto">
      <div className="px-3 py-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2">
          Groups
        </p>
        {GROUPS.map((g) => {
          const specs = CONSTANT_SPECS.filter((s) => s.group === g);
          const isOpen = expanded[g];
          const isSelected = selected === g;

          return (
            <div key={g} className="mb-1">
              <button
                onClick={() => {
                  toggle(g);
                  onSelect(g);
                }}
                className={`w-full flex items-center gap-2 rounded px-2 py-1.5 text-sm font-medium transition-colors ${
                  isSelected
                    ? 'bg-primary/10 text-primary'
                    : 'text-text-secondary hover:bg-canvas hover:text-text-primary'
                }`}
              >
                {isOpen ? (
                  <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                )}
                <Folder className="h-3.5 w-3.5 shrink-0" />
                <span>{GROUP_LABELS[g]}</span>
              </button>
              {isOpen && (
                <ul className="ml-6 mt-0.5 space-y-0.5">
                  {specs.map((spec) => (
                    <li key={spec.key}>
                      <button
                        onClick={() => onSelect(g)}
                        className="w-full text-left rounded px-2 py-1 text-xs text-text-secondary hover:text-text-primary hover:bg-canvas transition-colors truncate"
                      >
                        {spec.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
