import type { NodeExecutor } from '../workflow-types';

type Tier = { band: string; min_apr: number; max_apr: number };
type PricingConfig = { band_var: string; tiers: Tier[]; output_var: string };

const pricing_tier: NodeExecutor = (ctx, node) => {
  const cfg = node.data.config as PricingConfig;
  const vars = { ...ctx.applicant, ...ctx.vars };
  const band = String(vars[cfg.band_var] ?? '');
  const tier = cfg.tiers.find((t) => t.band === band);
  const apr = tier ? (tier.min_apr + tier.max_apr) / 2 : 0;
  return { vars: { [cfg.output_var]: apr } };
};

export default pricing_tier;
