export type ConstantSpec = {
  key: string;
  group: 'policy' | 'scorecard' | 'pricing' | 'limits';
  label: string;
  type: 'number' | 'money' | 'percentage' | 'int';
  min?: number;
  max?: number;
  step?: number;
  description?: string;
};

export const CONSTANT_SPECS: ConstantSpec[] = [
  { key: 'policy.min_age', group: 'policy', label: 'Min age', type: 'int', min: 18, max: 25, step: 1 },
  {
    key: 'policy.min_income',
    group: 'policy',
    label: 'Min annual income',
    type: 'money',
    min: 15000,
    max: 75000,
    step: 1000,
  },
  {
    key: 'policy.max_dti',
    group: 'policy',
    label: 'Max DTI',
    type: 'percentage',
    min: 0.3,
    max: 0.7,
    step: 0.01,
  },
  {
    key: 'policy.min_fico_hard_cutoff',
    group: 'policy',
    label: 'Min FICO (hard)',
    type: 'int',
    min: 500,
    max: 680,
    step: 5,
  },
  {
    key: 'scorecard.intercept',
    group: 'scorecard',
    label: 'Intercept',
    type: 'number',
    min: -5,
    max: 5,
    step: 0.1,
  },
  { key: 'scorecard.pdo', group: 'scorecard', label: 'PDO', type: 'int', min: 10, max: 40, step: 1 },
  {
    key: 'scorecard.base_score',
    group: 'scorecard',
    label: 'Base score',
    type: 'int',
    min: 500,
    max: 700,
    step: 10,
  },
  {
    key: 'pricing.risk_markup_bp',
    group: 'pricing',
    label: 'Risk markup (bp)',
    type: 'int',
    min: 0,
    max: 500,
    step: 10,
  },
  {
    key: 'limits.base_multiplier',
    group: 'limits',
    label: 'Base multiplier',
    type: 'percentage',
    min: 0.1,
    max: 0.6,
    step: 0.01,
  },
  {
    key: 'limits.affordability_haircut',
    group: 'limits',
    label: 'Affordability haircut',
    type: 'percentage',
    min: 0.5,
    max: 1,
    step: 0.01,
  },
  {
    key: 'limits.max_exposure',
    group: 'limits',
    label: 'Max exposure',
    type: 'money',
    min: 5000,
    max: 200000,
    step: 1000,
  },
];

export const GROUP_LABELS: Record<ConstantSpec['group'], string> = {
  policy: 'Policy',
  scorecard: 'Scorecard',
  pricing: 'Pricing',
  limits: 'Limits',
};
