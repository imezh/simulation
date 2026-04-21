import { useCallback, useEffect, useRef } from 'react';
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  Panel,
  Position,
  addEdge,
  useNodesState,
  useEdgesState,
  useReactFlow,
  type Node,
  type Edge,
  type Connection,
  ReactFlowProvider,
} from '@xyflow/react';
import { Sparkles } from 'lucide-react';
import '@xyflow/react/dist/style.css';
import { useWorkflowStore } from '@/store/workflows';
import { useUIStore } from '@/store/ui';
import type { WorkflowNode, WorkflowEdge } from '@/engine/workflow-types';
import { nodeTypes } from './nodes';
import { InsertableEdge } from './InsertableEdge';
import { beautifyLayout } from './beautify';

const edgeTypes = { insertable: InsertableEdge };

function BeautifyButton({ workflowId }: { workflowId: string }) {
  const rf = useReactFlow();
  const onClick = () => {
    const store = useWorkflowStore.getState();
    const wf = store.workflows[workflowId];
    if (!wf) return;
    const next = beautifyLayout(wf.nodes, wf.edges);
    store.updateNodes(workflowId, next);
    setTimeout(() => rf.fitView({ padding: 0.2, duration: 400 }), 60);
  };
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-[26px] items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 text-xs font-medium text-text-primary shadow-card hover:border-primary hover:text-primary"
    >
      <Sparkles size={13} />
      Beautify
    </button>
  );
}

type Props = { workflowId: string };

function toRFNodes(nodes: WorkflowNode[]): Node[] {
  return nodes.map((n) => ({
    id: n.id,
    type: n.type,
    position: n.position,
    data: n.data,
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
  }));
}

function toRFEdges(edges: WorkflowEdge[]): Edge[] {
  return edges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    sourceHandle: e.sourceHandle,
    label: e.label,
    type: 'insertable',
    style: { stroke: '#CBD5E1', strokeWidth: 1.5 },
    labelBgStyle: { fill: '#FFFFFF', fillOpacity: 1 },
    labelStyle: { fill: '#64748B', fontSize: 11, fontWeight: 500 },
    labelBgPadding: [6, 3] as [number, number],
  }));
}

function fromRFNodes(nodes: Node[]): WorkflowNode[] {
  return nodes.map((n) => ({
    id: n.id,
    type: n.type as WorkflowNode['type'],
    position: n.position,
    data: n.data as WorkflowNode['data'],
  }));
}

function fromRFEdges(edges: Edge[]): WorkflowEdge[] {
  return edges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    sourceHandle: typeof e.sourceHandle === 'string' ? e.sourceHandle : undefined,
    label: typeof e.label === 'string' ? e.label : undefined,
  }));
}

export function FlowCanvas({ workflowId }: Props) {
  const wf = useWorkflowStore((s) => s.workflows[workflowId]);
  const updateNodes = useWorkflowStore((s) => s.updateNodes);
  const updateEdges = useWorkflowStore((s) => s.updateEdges);
  const setSelectedNode = useUIStore((s) => s.setSelectedNode);

  const [rfNodes, setRfNodes, onNodesChange] = useNodesState<Node>(
    wf ? toRFNodes(wf.nodes) : [],
  );
  const [rfEdges, setRfEdges, onEdgesChange] = useEdgesState<Edge>(
    wf ? toRFEdges(wf.edges) : [],
  );

  const lastStoreNodes = useRef(wf?.nodes);
  const lastStoreEdges = useRef(wf?.edges);

  useEffect(() => {
    if (!wf) return;
    if (wf.nodes !== lastStoreNodes.current) {
      setRfNodes(toRFNodes(wf.nodes));
      lastStoreNodes.current = wf.nodes;
    }
    if (wf.edges !== lastStoreEdges.current) {
      setRfEdges(toRFEdges(wf.edges));
      lastStoreEdges.current = wf.edges;
    }
  }, [wf, setRfNodes, setRfEdges]);

  const persistNodes = useCallback(
    (nodes: Node[]) => {
      const next = fromRFNodes(nodes);
      lastStoreNodes.current = next;
      updateNodes(workflowId, next);
    },
    [workflowId, updateNodes],
  );

  const persistEdges = useCallback(
    (edges: Edge[]) => {
      const next = fromRFEdges(edges);
      lastStoreEdges.current = next;
      updateEdges(workflowId, next);
    },
    [workflowId, updateEdges],
  );

  const onNodeDragStop = useCallback(() => persistNodes(rfNodes), [rfNodes, persistNodes]);

  const onNodesDelete = useCallback(
    (deleted: Node[]) => {
      const ids = new Set(deleted.map((n) => n.id));
      persistNodes(rfNodes.filter((n) => !ids.has(n.id)));
      const ui = useUIStore.getState();
      if (ui.selectedNodeId && ids.has(ui.selectedNodeId)) ui.setSelectedNode(null);
    },
    [rfNodes, persistNodes],
  );

  const onEdgesDelete = useCallback(
    (deleted: Edge[]) => {
      const ids = new Set(deleted.map((e) => e.id));
      persistEdges(rfEdges.filter((e) => !ids.has(e.id)));
    },
    [rfEdges, persistEdges],
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      const next = addEdge(
        {
          ...connection,
          id: `e_${crypto.randomUUID().slice(0, 8)}`,
          type: 'insertable',
        },
        rfEdges,
      );
      setRfEdges(next);
      persistEdges(next);
    },
    [rfEdges, setRfEdges, persistEdges],
  );

  if (!wf) return <div className="p-6 text-text-secondary">Workflow not found.</div>;

  return (
    <ReactFlowProvider>
      <div className="h-full w-full">
        <ReactFlow
          nodes={rfNodes}
          edges={rfEdges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeDragStop={onNodeDragStop}
          onNodesDelete={onNodesDelete}
          onEdgesDelete={onEdgesDelete}
          onConnect={onConnect}
          deleteKeyCode={['Delete', 'Backspace']}
          onNodeClick={(_, n) => setSelectedNode(n.id)}
          onPaneClick={() => setSelectedNode(null)}
          fitView
          minZoom={0.3}
          maxZoom={1.5}
          defaultEdgeOptions={{ type: 'insertable' }}
          proOptions={{ hideAttribution: true }}
        >
          <Background variant={BackgroundVariant.Dots} gap={16} size={1} color="#E2E4EB" />
          <Controls className="!bg-surface !shadow-card" showInteractive={false} />
          <MiniMap pannable zoomable className="!bg-surface !shadow-card" />
          <Panel position="bottom-left" style={{ left: 34 }}>
            <BeautifyButton workflowId={workflowId} />
          </Panel>
        </ReactFlow>
      </div>
    </ReactFlowProvider>
  );
}
