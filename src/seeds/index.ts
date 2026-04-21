import { creditCardV2, creditCardV3 } from './credit-card';
import { unsecuredLoanV1, unsecuredLoanV2 } from './unsecured-loan';
import { bnplV1 } from './bnpl';
import { defaultConstants } from './default-constants';
import type { Workflow } from '@/engine/workflow-types';
import type { ConstantsSet } from '@/store/constants';

export const SEED_WORKFLOWS: Workflow[] = [
  creditCardV2,
  creditCardV3,
  unsecuredLoanV1,
  unsecuredLoanV2,
  bnplV1,
];

export const SEED_CONSTANTS: ConstantsSet[] = [defaultConstants];
