import { useMemo, useState } from 'react';
import { Save } from 'lucide-react';
import type { ConstantSpec } from './catalog';
import { ConstantsTree } from './ConstantsTree';
import { ConstantEditor } from './ConstantEditor';
import { ImpactPreview } from './ImpactPreview';
import { useConstantsStore } from '@/store/constants';
import { Button } from '@/components/ui/button';

type Group = ConstantSpec['group'];

export default function ConstantsPage() {
  const [group, setGroup] = useState<Group>('policy');
  const activeSetId = useConstantsStore((s) => s.activeSetId);
  const sets = useConstantsStore((s) => s.sets);
  const upsertSet = useConstantsStore((s) => s.upsertSet);
  const setActive = useConstantsStore((s) => s.setActive);

  const activeSet = activeSetId ? sets[activeSetId] : null;
  const allSets = useMemo(
    () => Object.values(sets).sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [sets],
  );

  const saveAs = () => {
    if (!activeSet) return;
    const name = window.prompt('Name for the new set', `${activeSet.name} (copy)`);
    if (!name) return;
    const id = `const_${crypto.randomUUID().slice(0, 8)}`;
    upsertSet({
      id,
      name,
      description: `Forked from ${activeSet.name}`,
      values: { ...activeSet.values },
      createdAt: new Date().toISOString(),
    });
    setActive(id);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wide text-text-secondary">Set</span>
          <select
            className="rounded-md border border-border bg-surface px-2 py-1 text-sm focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary-ring"
            value={activeSetId ?? ''}
            onChange={(e) => setActive(e.target.value || null)}
          >
            {allSets.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
            {allSets.length === 0 && <option value="">(none)</option>}
          </select>
        </div>
        <Button variant="secondary" size="sm" onClick={saveAs} disabled={!activeSet}>
          <Save size={12} className="mr-1" /> Save as new set
        </Button>
      </div>
      <div className="flex min-h-0 flex-1">
        <ConstantsTree selected={group} onSelect={setGroup} />
        <div className="min-w-0 flex-1 overflow-y-auto">
          <ConstantEditor group={group} />
        </div>
        <ImpactPreview />
      </div>
    </div>
  );
}
