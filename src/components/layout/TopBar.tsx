import { ChevronRight, Search, History, Share2, Play } from 'lucide-react';

export function TopBar() {
  return (
    <header className="flex h-12 items-center justify-between border-b border-border bg-surface px-4">
      <div className="flex items-center gap-2 text-sm text-text-secondary">
        <span>B2C</span>
        <ChevronRight size={14} />
        <span>Credit Card</span>
        <ChevronRight size={14} />
        <span className="font-medium text-text-primary">Origination v3</span>
        <span className="ml-3 flex items-center gap-1.5 text-xs text-text-tertiary">
          <span className="h-1.5 w-1.5 rounded-full bg-warning" />
          Saved a few seconds ago
        </span>
      </div>
      <div className="flex items-center gap-1">
        <button className="rounded-md p-1.5 text-text-tertiary hover:bg-slate-100" title="Search">
          <Search size={16} />
        </button>
        <button className="rounded-md p-1.5 text-text-tertiary hover:bg-slate-100" title="Share">
          <Share2 size={16} />
        </button>
        <button className="rounded-md p-1.5 text-text-tertiary hover:bg-slate-100" title="History">
          <History size={16} />
        </button>
        <div className="mx-2 h-5 w-px bg-border" />
        <button className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-primary-hover">
          <Play size={13} />
          Run simulation
        </button>
      </div>
    </header>
  );
}
