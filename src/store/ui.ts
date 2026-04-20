import { create } from 'zustand';
import type { Product } from '@/engine/workflow-types';

type State = {
  activeProduct: Product;
  rightPanel: 'add-node' | 'node-settings' | 'closed';
  selectedNodeId: string | null;
  resultsDrawerOpen: boolean;
};
type Actions = {
  setActiveProduct: (p: Product) => void;
  setRightPanel: (r: State['rightPanel']) => void;
  setSelectedNode: (id: string | null) => void;
  setResultsDrawerOpen: (open: boolean) => void;
};

export const useUIStore = create<State & Actions>((set) => ({
  activeProduct: 'credit_card',
  rightPanel: 'closed',
  selectedNodeId: null,
  resultsDrawerOpen: false,
  setActiveProduct: (p) => set({ activeProduct: p }),
  setRightPanel: (r) => set({ rightPanel: r }),
  setSelectedNode: (id) =>
    set({ selectedNodeId: id, rightPanel: id ? 'node-settings' : 'closed' }),
  setResultsDrawerOpen: (open) => set({ resultsDrawerOpen: open }),
}));
