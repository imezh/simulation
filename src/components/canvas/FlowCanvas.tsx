import { useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  type Node,
  type Edge,
  type Connection,
  type NodeChange,
  type EdgeChange,
  ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useWorkflowStore } from '@/store/workflows';
import { useUIStore } from '@/store/ui';
import type { WorkflowNode } from '@/engine/workflow-types';
import { nodeTypes } from './nodes';

type Props = { workflowId: string };

export function FlowCanvas({ workflowId }: Props) {
  const wf = useWorkflowStore((s) => s.workflows[workflowId]);
  const updateNodes = useWorkflowStore((s) => s.updateNodes);
  const updateEdges = useWorkflowStore((s) => s.updateEdges);
  const setSelectedNode = useUIStore((s) => s.setSelectedNode);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      if (!wf) return;
      const rfNodes = wf.nodes.map((n) => ({
        id: n.id,
        type: n.type,
        position: n.position,
        data: n.data,
      })) as Node[];
      const next = applyNodeChanges(changes, rfNodes);
      updateNodes(
        workflowId,
        next.map((n) => ({
          id: n.id,
          type: n.type as WorkflowNode['type'],
          position: n.position,
          data: n.data as WorkflowNode['data'],
        })),
      );
    },
    [wf, workflowId, updateNodes],
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      if (!wf) return;
      const next = applyEdgeChanges(changes, wf.edges as unknown as Edge[]);
      updateEdges(workflowId, next as unknown as typeof wf.edges);
    },
    [wf, workflowId, updateEdges],
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      if (!wf) return;
      const next = addEdge(
        { ...connection, id: `e_${crypto.randomUUID().slice(0, 8)}` },
        wf.edges as unknown as Edge[],
      );
      updateEdges(workflowId, next as unknown as typeof wf.edges);
    },
    [wf, workflowId, updateEdges],
  );

  const rfNodes = useMemo(
    () =>
      wf
        ? wf.nodes.map((n) => ({
            id: n.id,
            type: n.type,
            position: n.position,
            data: n.data,
            selected: false,
          }))
        : [],
    [wf],
  );

  const rfEdges = useMemo(
    () =>
      wf
        ? wf.edges.map((e) => ({
            id: e.id,
            source: e.source,
            target: e.target,
            sourceHandle: e.sourceHandle,
            label: e.label,
            type: 'smoothstep',
            style: { stroke: '#CBD5E1', strokeWidth: 1.5 },
            labelBgStyle: { fill: '#FFFFFF', fillOpacity: 1 },
            labelStyle: { fill: '#64748B', fontSize: 11, fontWeight: 500 },
            labelBgPadding: [6, 3] as [number, number],
          }))
        : [],
    [wf],
  );

  if (!wf) return <div className="p-6 text-text-secondary">Workflow not found.</div>;

  return (
    <ReactFlowProvider>
      <div className="h-full w-full">
        <ReactFlow
          nodes={rfNodes}
          edges={rfEdges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={(_, n) => setSelectedNode(n.id)}
          onPaneClick={() => setSelectedNode(null)}
          fitView
          minZoom={0.3}
          maxZoom={1.5}
          defaultEdgeOptions={{ type: 'smoothstep' }}
          proOptions={{ hideAttribution: true }}
        >
          <Background variant={BackgroundVariant.Dots} gap={16} size={1} color="#E2E4EB" />
          <Controls className="!bg-surface !shadow-card" showInteractive={false} />
          <MiniMap pannable zoomable className="!bg-surface !shadow-card" />
        </ReactFlow>
      </div>
    </ReactFlowProvider>
  );
}
