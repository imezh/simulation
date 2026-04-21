import { BaseEdge, EdgeLabelRenderer, getSmoothStepPath, type EdgeProps } from '@xyflow/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useUIStore } from '@/store/ui';

export function InsertableEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style,
  label,
  labelStyle,
  labelBgStyle,
  labelBgPadding,
  markerEnd,
}: EdgeProps) {
  const [hover, setHover] = useState(false);
  const openInsert = useUIStore((s) => s.openInsertForEdge);

  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  });

  return (
    <>
      <BaseEdge id={id} path={edgePath} style={style} markerEnd={markerEnd} />
      {/* Invisible wide hit area so hover doesn't require pixel-perfect aim */}
      <path
        d={edgePath}
        fill="none"
        strokeWidth={20}
        stroke="transparent"
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        style={{ pointerEvents: 'stroke' }}
      />
      <EdgeLabelRenderer>
        <div
          className="pointer-events-none absolute"
          style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` }}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
        >
          {label !== undefined && (
            <div
              className="rounded px-1.5 py-0.5 text-[11px]"
              style={{
                ...labelBgStyle,
                ...labelStyle,
                paddingTop: labelBgPadding?.[1],
                paddingBottom: labelBgPadding?.[1],
                paddingLeft: labelBgPadding?.[0],
                paddingRight: labelBgPadding?.[0],
              }}
            >
              {label}
            </div>
          )}
          {hover && (
            <button
              type="button"
              aria-label="Insert node"
              onMouseEnter={() => setHover(true)}
              onMouseLeave={() => setHover(false)}
              onClick={(e) => {
                e.stopPropagation();
                openInsert(id);
              }}
              className="pointer-events-auto mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-primary bg-white text-primary shadow-card hover:bg-primary hover:text-white"
            >
              <Plus size={12} strokeWidth={2.5} />
            </button>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
