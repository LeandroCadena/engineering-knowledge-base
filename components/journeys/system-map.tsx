'use client';

import { useId, useRef } from 'react';
import type { diagramAtStep } from '@/lib/journeys/model';

type Snapshot = ReturnType<typeof diagramAtStep>;
function Graph({ diagram, title }: { diagram: Snapshot; title: string }) {
  const id = useId();
  const height = Math.max(...diagram.nodes.map((node) => node.y + 120), 180);
  const port = (node: Snapshot['nodes'][number], side: string) => ({
    x: node.x + (side === 'left' ? 0 : side === 'right' ? 240 : 120),
    y: node.y + (side === 'top' ? 0 : side === 'bottom' ? 80 : 40),
  });
  return (
    <svg viewBox={`0 0 960 ${height}`} role="img" aria-labelledby={`${id}-title`}>
      <title id={`${id}-title`}>
        {title}. {diagram.nodes.map((node) => node.label).join(', ')}
      </title>
      <defs>
        <marker
          id={`${id}-arrow`}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="context-stroke" />
        </marker>
      </defs>
      {diagram.edges.map((edge) => {
        const source = diagram.nodes.find((node) => node.id === edge.source)!;
        const target = diagram.nodes.find((node) => node.id === edge.target)!;
        const points = [
          port(source, edge.sourceSide),
          ...(edge.via ?? []),
          port(target, edge.targetSide),
        ];
        return (
          <g key={edge.id} className={edge.added ? 'graph-edge is-added' : 'graph-edge'}>
            <polyline
              points={points.map((point) => `${point.x},${point.y}`).join(' ')}
              markerEnd={`url(#${id}-arrow)`}
            />
            {edge.labelPosition && (
              <text x={edge.labelPosition.x} y={edge.labelPosition.y} textAnchor="middle">
                {edge.label}
              </text>
            )}
          </g>
        );
      })}
      {diagram.nodes.map((node) => (
        <g
          key={node.id}
          transform={`translate(${node.x} ${node.y})`}
          className={node.added ? 'graph-node is-added' : 'graph-node'}
        >
          <rect width="240" height="80" rx="10" />
          <text x="16" y="32">
            {node.label}
          </text>
          <text className="graph-detail" x="16" y="56">
            {node.detail}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function SystemMap({ diagram, title }: { diagram: Snapshot; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  return (
    <figure className="journey-growth-map">
      <Graph diagram={diagram} title={title} />
      <figcaption>
        <span>
          <i aria-hidden="true" /> Added in this step · Earlier components stay in place
        </span>
        <button type="button" onClick={() => dialog.current?.showModal()}>
          Expand diagram
        </button>
      </figcaption>
      <dialog ref={dialog} className="journey-map-dialog" aria-labelledby={titleId}>
        <div className="journey-map-toolbar">
          <h2 id={titleId}>{title}</h2>
          <button type="button" onClick={() => dialog.current?.close()}>
            Close
          </button>
        </div>
        <div className="journey-map-scroll">
          <Graph diagram={diagram} title={title} />
        </div>
      </dialog>
    </figure>
  );
}
