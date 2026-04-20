import { useWorkflowStore } from '@/store/workflows';
import { useConstantsStore } from '@/store/constants';
import { SEED_WORKFLOWS, SEED_CONSTANTS } from './index';

/** Populate the stores on first boot; does not overwrite user edits. */
export function seedStoresIfEmpty(): void {
  const wfStore = useWorkflowStore.getState();
  if (Object.keys(wfStore.workflows).length === 0) {
    for (const wf of SEED_WORKFLOWS) wfStore.upsertWorkflow(wf);
  }
  const cStore = useConstantsStore.getState();
  if (Object.keys(cStore.sets).length === 0) {
    for (const c of SEED_CONSTANTS) cStore.upsertSet(c);
    cStore.setActive(SEED_CONSTANTS[0].id);
  }
}
