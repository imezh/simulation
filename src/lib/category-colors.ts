import type { NodeCategory } from '@/engine/workflow-types';

export const CATEGORY_PASTEL: Record<NodeCategory, string> = {
  flow: 'bg-pastel-flow text-violet-700',
  compute: 'bg-pastel-compute text-pink-700',
  integration: 'bg-pastel-integration text-sky-700',
  model: 'bg-pastel-model text-emerald-700',
  output: 'bg-pastel-output text-amber-700',
};
