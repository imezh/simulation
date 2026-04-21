import { create } from 'zustand';
import type { Product } from '@/engine/workflow-types';

type State = {
  activeProduct: Product;
  rightPanel: 'add-node' | 'node-settings' | 'closed';
  selectedNodeId: string | null;
  resultsDrawerOpen: boolean;
  insertEdgeId: string | null;
};
type Actions = {
  setActiveProduct: (p: Product) => void;
  setRightPanel: (r: State['rightPanel']) => void;
  setSelectedNode: (id: string | null) => void;
  setResultsDrawerOpen: (open: boolean) => void;
  openInsertForEdge: (edgeId: string) => void;
  clearInsertEdge: () => void;
};

export const useUIStore = create<State & Actions>((set) => ({
  activeProduct: 'credit_card',
  rightPanel: 'closed',
  selectedNodeId: null,
  resultsDrawerOpen: false,
  insertEdgeId: null,
  setActiveProduct: (p) => set({ activeProduct: p }),
  setRightPanel: (r) => set({ rightPanel: r, insertEdgeId: r === 'add-node' ? null : null }),
  setSelectedNode: (id) =>
    set({ selectedNodeId: id, rightPanel: id ? 'node-settings' : 'closed', insertEdgeId: null }),
  setResultsDrawerOpen: (open) => set({ resultsDrawerOpen: open }),
  openInsertForEdge: (edgeId) =>
    set({ insertEdgeId: edgeId, rightPanel: 'add-node', selectedNodeId: null }),
  clearInsertEdge: () => set({ insertEdgeId: null }),
}));
