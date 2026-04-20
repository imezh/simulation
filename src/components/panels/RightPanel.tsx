import { useUIStore } from '@/store/ui';
import { AddNodePanel } from './AddNodePanel';
import { NodeSettingsPanel } from './NodeSettingsPanel';

export function RightPanel() {
  const mode = useUIStore((s) => s.rightPanel);
  if (mode === 'closed') return null;
  if (mode === 'add-node') return <AddNodePanel />;
  return <NodeSettingsPanel />;
}
