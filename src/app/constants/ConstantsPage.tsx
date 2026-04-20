import { useState } from 'react';
import type { ConstantSpec } from './catalog';
import { ConstantsTree } from './ConstantsTree';
import { ConstantEditor } from './ConstantEditor';
import { ImpactPreview } from './ImpactPreview';

type Group = ConstantSpec['group'];

export default function ConstantsPage() {
  const [group, setGroup] = useState<Group>('policy');
  return (
    <div className="flex h-full">
      <ConstantsTree selected={group} onSelect={setGroup} />
      <div className="min-w-0 flex-1 overflow-y-auto">
        <ConstantEditor group={group} />
      </div>
      <ImpactPreview />
    </div>
  );
}
