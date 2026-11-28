import type { Journey } from '@/lib/journeys';

export function SystemMap({ diagram }: { diagram: Journey['diagram'] }) {
  return (
    <figure className="journey-system-map">
      <figcaption>{diagram.title}</figcaption>
      <ol>
        {diagram.nodes.map((node, index) => (
          <li key={node.title}>
            <div className="journey-system-node">
              <strong>{node.title}</strong>
              <span>{node.detail}</span>
            </div>
            {diagram.connections[index] && (
              <p className="journey-system-connection">{diagram.connections[index]}</p>
            )}
          </li>
        ))}
      </ol>
    </figure>
  );
}
