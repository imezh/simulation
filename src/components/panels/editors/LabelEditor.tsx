import { LabelField } from './LabelField';
import type { EditorProps } from './index';

export function LabelEditor({ workflowId, node }: EditorProps) {
  return (
    <>
      <LabelField workflowId={workflowId} node={node} />
      <div className="text-xs text-text-tertiary">No configurable options for this node type.</div>
    </>
  );
}
