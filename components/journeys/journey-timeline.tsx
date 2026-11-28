import Link from 'next/link';
import { topicHref } from '@/lib/catalog';
import { codeHref, journeyReadings, type Journey } from '@/lib/journeys';

export function JourneyTimeline({ journey }: { journey: Journey }) {
  return (
    <ol className="journey-timeline" aria-label="Implementation milestones">
      {journey.steps.map((step) => {
        const readings = journeyReadings(step.readingIds);
        return (
          <li key={step.id} id={step.id} className="journey-step">
            <div className="journey-step-heading">
              <span className="journey-step-dot" aria-hidden="true" />
              <h2>
                <a href={`#${step.id}`}>{step.title}</a>
              </h2>
            </div>
            <div className="journey-step-body">
              <p className="journey-step-summary">{step.summary}</p>
              <p>{step.details}</p>
              <ul className="journey-tags" aria-label="Technologies used in this milestone">
                {step.technologies.map((technology) => (
                  <li key={technology}>{technology}</li>
                ))}
              </ul>
              {readings.length > 0 && (
                <div className="journey-step-links">
                  <h3>Explore the foundations</h3>
                  <ul>
                    {readings.map((topic) => (
                      <li key={topic.id}>
                        <Link href={topicHref(topic)}>{topic.title}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {step.codeFiles.length > 0 && (
                <div className="journey-step-links journey-source-links">
                  <h3>See it in the code</h3>
                  <ul>
                    {step.codeFiles.map((file) => (
                      <li key={file.path}>
                        <a
                          href={codeHref(journey, file.path)}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {file.label}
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
