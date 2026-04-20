import { ChevronRight, Search, History, Share2, Play } from 'lucide-react';
import { useWorkflowStore } from '@/store/workflows';
import { useUIStore } from '@/store/ui';
import type { Product } from '@/engine/workflow-types';
import { ProductSwitcher } from './ProductSwitcher';
import { WorkflowActions } from './WorkflowActions';

const PRODUCT_LABEL: Record<Product, string> = {
  credit_card: 'Credit Card',
  unsecured_loan: 'Unsecured Loan',
  bnpl: 'BNPL',
};

export function TopBar() {
  const wf = useWorkflowStore((s) => (s.activeWorkflowId ? s.workflows[s.activeWorkflowId] : null));
  const product = useUIStore((s) => s.activeProduct);
  return (
    <header className="flex h-12 items-center justify-between border-b border-border bg-surface px-4">
      <div className="flex items-center gap-2 text-sm text-text-secondary">
        <span>B2C</span>
        <ChevronRight size={14} />
        <span>{PRODUCT_LABEL[product]}</span>
        <ChevronRight size={14} />
        <span className="font-medium text-text-primary">
          {wf ? `${wf.name} v${wf.version}` : '—'}
        </span>
        {wf && (
          <span className="ml-3 flex items-center gap-1.5 text-xs text-text-tertiary">
            <span className={`h-1.5 w-1.5 rounded-full ${wf.status === 'live' ? 'bg-positive' : 'bg-warning'}`} />
            {wf.status === 'live' ? 'Live' : 'Draft'}
          </span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <ProductSwitcher />
        <div className="mx-1 h-5 w-px bg-border" />
        <button className="rounded-md p-1.5 text-text-tertiary hover:bg-slate-100" title="Search">
          <Search size={16} />
        </button>
        <button className="rounded-md p-1.5 text-text-tertiary hover:bg-slate-100" title="Share">
          <Share2 size={16} />
        </button>
        <button className="rounded-md p-1.5 text-text-tertiary hover:bg-slate-100" title="History">
          <History size={16} />
        </button>
        <WorkflowActions />
        <div className="mx-2 h-5 w-px bg-border" />
        <button className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-primary-hover">
          <Play size={13} />
          Run simulation
        </button>
      </div>
    </header>
  );
}
