import type { WorkflowEdge, WorkflowNode } from '@/engine/workflow-types';

type Options = {
  colGap?: number;
  rowGap?: number;
  originX?: number;
  originY?: number;
};

export function beautifyLayout(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
  opts: Options = {},
): WorkflowNode[] {
  const { colGap = 260, rowGap = 120, originX = 120, originY = 40 } = opts;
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
  for (const bucket of byRank.values()) {
    bucket.sort((a, b) => a.position.x - b.position.x || a.id.localeCompare(b.id));
  }

  const maxWidth = Math.max(...Array.from(byRank.values()).map((b) => b.length));
  const canvasWidth = (maxWidth - 1) * colGap;

  const positions = new Map<string, { x: number; y: number }>();
  for (const [r, bucket] of byRank.entries()) {
    const rowWidth = (bucket.length - 1) * colGap;
    const leftOffset = originX + (canvasWidth - rowWidth) / 2;
    bucket.forEach((n, i) => {
      positions.set(n.id, { x: Math.round(leftOffset + i * colGap), y: originY + r * rowGap });
    });
  }

  return nodes.map((n) => ({ ...n, position: positions.get(n.id) ?? n.position }));
}
