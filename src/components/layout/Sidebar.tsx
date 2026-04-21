import { NavLink } from 'react-router-dom';
import { GitBranch, PlayCircle, SlidersHorizontal, FlaskConical, Database } from 'lucide-react';
import { cn } from '@/lib/utils';

const items = [
  { to: '/workflows', label: 'Workflows', icon: GitBranch },
  { to: '/simulations', label: 'Simulations', icon: PlayCircle },
  { to: '/constants', label: 'Risk constants', icon: SlidersHorizontal },
  { to: '/experiments', label: 'Experiments', icon: FlaskConical },
  { to: '/data', label: 'Data', icon: Database },
];

export function Sidebar() {
  return (
    <nav className="flex h-full w-14 flex-col items-center border-r border-border bg-surface py-3">
      <div className="mb-4 flex h-8 w-8 items-center justify-center rounded-md bg-primary text-white">
        <span className="font-mono text-xs font-semibold">SG</span>
      </div>
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          title={label}
          className={({ isActive }) =>
            cn(
              'mt-1 flex h-10 w-10 items-center justify-center rounded-md transition',
              isActive
                ? 'bg-primary/10 text-primary'
                : 'text-text-tertiary hover:bg-slate-100 hover:text-text-primary',
            )
          }
        >
          <Icon size={18} />
        </NavLink>
      ))}
    </nav>
  );
}
