export type Employment = 'full' | 'part' | 'self' | 'unemployed';
export type Housing = 'own' | 'rent' | 'other';

export type Applicant = {
  id: string;
  age: number;
  income_monthly: number;
  employment: Employment;
  housing: Housing;
  tenure_years: number;
  fico: number;
  dti: number;
  utilization: number;
  inquiries_6m: number;
  trade_lines: number;
  delinquencies_24m: number;
  bankruptcy_flag: boolean;
  true_pd_12m: number;
  true_default_12m: boolean;
};

export type DatasetPreset = 'historical_q4' | 'stress_macro' | 'current_sample';

export type Dataset = {
  preset: DatasetPreset;
  label: string;
  applicants: Applicant[];
  seed: number;
};
