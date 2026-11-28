import Link from 'next/link';
import { journeyHref, journeyKindLabels, journeyMinutes, type Journey } from '@/lib/journeys';

export function JourneyCard({
  journey,
  headingLevel = 3,
}: {
  journey: Journey;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <Link href={journeyHref(journey)} className={`journey-card journey-${journey.kind}`}>
      <p className="journey-eyebrow">{journeyKindLabels[journey.kind]}</p>
      <div className="journey-card-route" aria-hidden="true">
        {journey.steps.slice(0, 3).map((step) => (
          <span key={step.id} />
        ))}
      </div>
      <Heading>{journey.title}</Heading>
      <p className="journey-card-summary">{journey.summary}</p>
      <ul className="journey-tags" aria-label="Technologies">
        {journey.technologies.map((technology) => (
          <li key={technology}>{technology}</li>
        ))}
      </ul>
      <p className="journey-card-meta">
        {journey.steps.length} milestones · ~{journeyMinutes(journey)} min
      </p>
    </Link>
  );
}
