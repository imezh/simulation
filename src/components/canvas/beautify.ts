import type { WorkflowEdge, WorkflowNode } from '@/engine/workflow-types';

type Options = {
  rankGap?: number;
  laneGap?: number;
  originX?: number;
  originY?: number;
};

export function beautifyLayout(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
  opts: Options = {},
): WorkflowNode[] {
  const { rankGap = 280, laneGap = 110, originX = 80, originY = 80 } = opts;
  if (nodes.length === 0) return nodes;

  const byId = new Map(nodes.map((n) => [n.id, n]));
  const outgoing = new Map<string, string[]>();
  const indeg = new Map<string, number>();
  for (const n of nodes) {
    outgoing.set(n.id, []);
    indeg.set(n.id, 0);
  }
  for (const e of edges) {
    if (!byId.has(e.source) || !byId.has(e.target)) continue;
    outgoing.get(e.source)!.push(e.target);
    indeg.set(e.target, (indeg.get(e.target) ?? 0) + 1);
  }

  // Rank = longest path length from any root. Kahn's algorithm over the DAG;
  // cycles get rank 0 so the layout still renders deterministically.
  const rank = new Map<string, number>();
  const queue: string[] = [];
  for (const n of nodes) {
    if ((indeg.get(n.id) ?? 0) === 0) {
      rank.set(n.id, 0);
      queue.push(n.id);
    }
  }
  while (queue.length > 0) {
    const id = queue.shift()!;
    const r = rank.get(id) ?? 0;
    for (const next of outgoing.get(id) ?? []) {
      rank.set(next, Math.max(rank.get(next) ?? 0, r + 1));
      indeg.set(next, (indeg.get(next) ?? 0) - 1);
      if ((indeg.get(next) ?? 0) === 0) queue.push(next);
    }
  }
  // Any node not reached (cycle member) defaults to 0.
  for (const n of nodes) if (!rank.has(n.id)) rank.set(n.id, 0);

  // Preserve original left-to-right ordering within a rank so layouts don't
  // shuffle randomly between runs.
  const byRank = new Map<number, WorkflowNode[]>();
  for (const n of nodes) {
    const r = rank.get(n.id)!;
    const bucket = byRank.get(r) ?? [];
    bucket.push(n);
    byRank.set(r, bucket);
  }
  // Preserve original top-to-bottom ordering within a rank so lanes don't
  // shuffle randomly between runs.
  for (const bucket of byRank.values()) {
    bucket.sort((a, b) => a.position.y - b.position.y || a.id.localeCompare(b.id));
  }

  const maxLanes = Math.max(...Array.from(byRank.values()).map((b) => b.length));
  const canvasHeight = (maxLanes - 1) * laneGap;

  const positions = new Map<string, { x: number; y: number }>();
  for (const [r, bucket] of byRank.entries()) {
    const colHeight = (bucket.length - 1) * laneGap;
    const topOffset = originY + (canvasHeight - colHeight) / 2;
    bucket.forEach((n, i) => {
      positions.set(n.id, { x: originX + r * rankGap, y: Math.round(topOffset + i * laneGap) });
    });
  }

  return nodes.map((n) => ({ ...n, position: positions.get(n.id) ?? n.position }));
}
