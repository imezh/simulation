import { FlaskConical } from 'lucide-react';

type Experiment = {
  id: string;
  name: string;
  hypothesis: string;
  splitLabel: string;
  guardrail: string;
  status: 'Running' | 'Paused' | 'Completed';
  statusColor: 'positive' | 'warning' | 'tertiary';
};

const MOCK_EXPERIMENTS: Experiment[] = [
  {
    id: 'exp_1',
    name: 'CC v3 champion/challenger',
    hypothesis:
      'Tightening DTI cutoff at 0.42 lowers bad rate by ≥30bp without dropping approval rate below 62%.',
    splitLabel: '70% v2 · 30% v3',
    guardrail: 'Bad rate ≤ v2 + 50bp',
    status: 'Running',
    statusColor: 'positive',
  },
  {
    id: 'exp_2',
    name: 'Loan v2 aggressive pricing',
    hypothesis:
      'Raising APR ceiling for score-band D adds RA-revenue without pushing early-default above 3%.',
    splitLabel: '90% v1 · 10% v2',
    guardrail: 'Early default ≤ 3%',
    status: 'Paused',
    statusColor: 'warning',
  },
  {
    id: 'exp_3',
    name: 'BNPL alt-data boost',
    hypothesis: 'Adding open-banking tx features raises Gini by ≥4pp without increasing manual-review queue.',
    splitLabel: '50% control · 50% treatment',
    guardrail: 'Manual queue ≤ 8%',
    status: 'Completed',
    statusColor: 'tertiary',
  },
];

const dotColor: Record<Experiment['statusColor'], string> = {
  positive: 'bg-positive',
  warning: 'bg-warning',
  tertiary: 'bg-slate-400',
};

export default function ExperimentsPage() {
  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="mb-5">
        <h1 className="text-lg font-semibold text-text-primary">Experiments</h1>
        <p className="mt-0.5 text-sm text-text-secondary">
          Champion/challenger tests and traffic splits. Authoring UI coming soon.
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {MOCK_EXPERIMENTS.map((e) => (
          <button
            key={e.id}
            onClick={() => alert('Experiment authoring coming soon')}
            className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-left transition hover:border-border-strong hover:shadow-card"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-pastel-model text-emerald-700">
                  <FlaskConical size={16} />
                </div>
                <div className="text-sm font-semibold text-text-primary">{e.name}</div>
              </div>
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-text-secondary">
                <span className={`h-1.5 w-1.5 rounded-full ${dotColor[e.statusColor]}`} />
                {e.status}
              </span>
            </div>
            <p className="text-xs text-text-secondary">{e.hypothesis}</p>
            <div className="mt-auto grid grid-cols-2 gap-3 border-t border-border pt-3 text-xs">
              <div>
                <div className="text-[10px] uppercase tracking-wide text-text-tertiary">Split</div>
                <div className="font-mono text-text-primary">{e.splitLabel}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wide text-text-tertiary">Guardrail</div>
                <div className="font-mono text-text-primary">{e.guardrail}</div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
