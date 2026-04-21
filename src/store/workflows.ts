import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Workflow, WorkflowNode, WorkflowEdge, Product } from '@/engine/workflow-types';

type State = {
  workflows: Record<string, Workflow>;
  activeWorkflowId: string | null;
};

type Actions = {
  setActive: (id: string | null) => void;
  upsertWorkflow: (wf: Workflow) => void;
  deleteWorkflow: (id: string) => void;
  updateNodes: (id: string, nodes: WorkflowNode[]) => void;
  updateEdges: (id: string, edges: WorkflowEdge[]) => void;
  updateNodeConfig: (wfId: string, nodeId: string, config: Record<string, unknown>) => void;
  forkWorkflow: (id: string) => string | null;
  insertNodeBetween: (
    wfId: string,
    edgeId: string,
    newNode: WorkflowNode,
  ) => void;
  listByProduct: (product: Product) => Workflow[];
};

export const useWorkflowStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      workflows: {},
      activeWorkflowId: null,
      setActive: (id) => set({ activeWorkflowId: id }),
      upsertWorkflow: (wf) =>
        set((s) => ({
          workflows: { ...s.workflows, [wf.id]: { ...wf, updatedAt: new Date().toISOString() } },
        })),
      deleteWorkflow: (id) =>
        set((s) => ({
          workflows: Object.fromEntries(Object.entries(s.workflows).filter(([k]) => k !== id)),
        })),
      updateNodes: (id, nodes) =>
        set((s) => {
          const wf = s.workflows[id];
          if (!wf) return {};
          return {
            workflows: { ...s.workflows, [id]: { ...wf, nodes, updatedAt: new Date().toISOString() } },
          };
        }),
      updateEdges: (id, edges) =>
        set((s) => {
          const wf = s.workflows[id];
          if (!wf) return {};
          return {
            workflows: { ...s.workflows, [id]: { ...wf, edges, updatedAt: new Date().toISOString() } },
          };
        }),
      updateNodeConfig: (wfId, nodeId, config) =>
        set((s) => {
          const wf = s.workflows[wfId];
          if (!wf) return {};
          const nodes = wf.nodes.map((n) => (n.id === nodeId ? { ...n, data: { ...n.data, config } } : n));
          return {
            workflows: { ...s.workflows, [wfId]: { ...wf, nodes, updatedAt: new Date().toISOString() } },
          };
        }),
      insertNodeBetween: (wfId, edgeId, newNode) =>
        set((s) => {
          const wf = s.workflows[wfId];
          if (!wf) return {};
          const edge = wf.edges.find((e) => e.id === edgeId);
          if (!edge) return {};
          const src = wf.nodes.find((n) => n.id === edge.source);
          const tgt = wf.nodes.find((n) => n.id === edge.target);
          if (!src || !tgt) return {};
          const midPos = {
            x: Math.round((src.position.x + tgt.position.x) / 2),
            y: Math.round((src.position.y + tgt.position.y) / 2),
          };
          const inserted: WorkflowNode = { ...newNode, position: midPos };
          const leftId = `e_${crypto.randomUUID().slice(0, 8)}`;
          const rightId = `e_${crypto.randomUUID().slice(0, 8)}`;
          const leftEdge: WorkflowEdge = {
            id: leftId,
            source: edge.source,
            target: inserted.id,
            sourceHandle: edge.sourceHandle,
            label: edge.label,
          };
          const rightEdge: WorkflowEdge = {
            id: rightId,
            source: inserted.id,
            target: edge.target,
          };
          const nextEdges = wf.edges.flatMap((e) =>
            e.id === edgeId ? [leftEdge, rightEdge] : [e],
          );
          const nextNodes = [...wf.nodes, inserted];
          return {
            workflows: {
              ...s.workflows,
              [wfId]: { ...wf, nodes: nextNodes, edges: nextEdges, updatedAt: new Date().toISOString() },
            },
          };
        }),
      forkWorkflow: (id) => {
        const src = get().workflows[id];
        if (!src) return null;
        const newId = crypto.randomUUID();
        const fork: Workflow = {
          ...src,
          id: newId,
          parentVersionId: src.id,
          version: src.version + 1,
          status: 'draft',
          name: `${src.name} (v${src.version + 1})`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((s) => ({ workflows: { ...s.workflows, [newId]: fork } }));
        return newId;
      },
      listByProduct: (product) => Object.values(get().workflows).filter((w) => w.product === product),
    }),
    { name: 'sg-workflows' },
  ),
);
