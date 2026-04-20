import { ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useUIStore } from '@/store/ui';
import { useWorkflowStore } from '@/store/workflows';
import type { Product } from '@/engine/workflow-types';
import { cn } from '@/lib/utils';

const LABELS: Record<Product, string> = {
  credit_card: 'Credit Card',
  unsecured_loan: 'Unsecured Loan',
  bnpl: 'BNPL',
};

export function ProductSwitcher() {
  const product = useUIStore((s) => s.activeProduct);
  const setProduct = useUIStore((s) => s.setActiveProduct);
  const setActive = useWorkflowStore((s) => s.setActive);
  const listByProduct = useWorkflowStore((s) => s.listByProduct);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [open]);

  const choose = (p: Product) => {
    setProduct(p);
    const list = listByProduct(p);
    const live = list.find((w) => w.status === 'live') ?? list[0] ?? null;
    setActive(live?.id ?? null);
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((x) => !x)}
        className="inline-flex items-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs font-medium text-text-primary hover:border-border-strong"
      >
        {LABELS[product]}
        <ChevronDown size={12} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-20 mt-1 w-44 rounded-md border border-border bg-surface shadow-card">
          {(Object.keys(LABELS) as Product[]).map((p) => (
            <button
              key={p}
              onClick={() => choose(p)}
              className={cn(
                'flex w-full items-center justify-between px-3 py-2 text-xs hover:bg-slate-50',
                p === product && 'font-semibold text-primary',
              )}
            >
              {LABELS[p]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
