import type { ConstantsSet } from '@/store/constants';

export const defaultConstants: ConstantsSet = {
  id: 'const_default_cc',
  name: 'Credit Card Baseline 2026',
  description: 'Default risk constants for credit card origination.',
  createdAt: '2026-01-01T00:00:00Z',
  values: {
    'policy.min_age': 21,
    'policy.min_income': 25000,
    'policy.max_dti': 0.45,
    'policy.min_fico_hard_cutoff': 580,
    'scorecard.intercept': -2.3,
    'scorecard.pdo': 20,
    'scorecard.base_score': 600,
    'pricing.risk_markup_bp': 250,
    'limits.base_multiplier': 0.30,
    'limits.affordability_haircut': 0.85,
    'limits.max_exposure': 50000,
  },
};
