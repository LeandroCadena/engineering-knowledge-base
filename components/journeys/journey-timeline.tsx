import Link from 'next/link';
import { topics, topicHref } from '@/lib/catalog';
import { codeHref, type Journey } from '@/lib/journeys';

import { diagramAtStep, technologyReading } from '@/lib/journeys/model';
import { SystemMap } from './system-map';

export function JourneyTimeline({ journey }: { journey: Journey }) {
  return (
    <ol className="journey-timeline" aria-label="Implementation milestones">
      {journey.steps.map((step) => {
        return (
          <li key={step.id} id={step.id} className="journey-step">
            <div className="journey-step-heading">
              <span className="journey-step-dot" aria-hidden="true" />
              <h2>
                <a href={`#${step.id}`}>{step.title}</a>
              </h2>
            </div>
            <div className="journey-step-body">
              <p className="journey-step-summary">{step.need}</p>
              <p className="journey-step-decision">{step.decision}</p>
              <p>{step.solution}</p>
              <ul className="journey-tags" aria-label="Technologies used in this milestone">
                {step.technologies.map((technology) => {
                  const topic = technologyReading(technology, topics);
                  return (
                    <li key={technology.name}>
                      {topic ? (
                        <Link href={topicHref(topic)}>{technology.name}</Link>
                      ) : (
                        <span>
                          {technology.name} <small>(pending)</small>
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
              <SystemMap diagram={diagramAtStep(journey, step.id)} title={step.diagram.title} />
              {step.codeFiles.length > 0 && (
                <div className="journey-step-links journey-source-links">
                  <ul>
                    {step.codeFiles.map((file) => (
                      <li key={`${file.path}:${file.line ?? 0}`}>
                        <a
                          href={codeHref(journey, file.path, file.line)}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Code · {file.label}
                          <span className="sr-only"> (GitHub, opens in a new tab)</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
