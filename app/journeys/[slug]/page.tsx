import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JourneyTimeline } from '@/components/journeys/journey-timeline';
import {
  getJourney,
  journeys,
  journeyKindLabels,
  journeyMinutes,
  journeyHref,
} from '@/lib/journeys';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return journeys.map((journey) => ({ slug: journey.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const journey = getJourney((await params).slug);
  if (!journey) return { title: 'Journey not found' };
  return { title: `${journey.title} | Engineering Knowledge Base`, description: journey.summary };
}

export default async function JourneyPage({ params }: Props) {
  const journey = getJourney((await params).slug);
  if (!journey) notFound();
  return (
    <main
      className={`journey-page journey-${journey.kind} mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14`}
    >
      <nav aria-label="Breadcrumb" className="journey-breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/journeys">Journeys</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{journey.title}</span>
      </nav>
      <header className="journey-detail-header">
        <p className="journey-eyebrow">
          {journeyKindLabels[journey.kind]} · {journey.steps.length} milestones · ~
          {journeyMinutes(journey)} min
        </p>
        <h1>{journey.title}</h1>
        <p className="journey-outcome">{journey.outcome}</p>
        <p className="journey-context">{journey.context}</p>
        {journey.repository && (
          <a
            className="journey-repository"
            href={`https://github.com/${journey.repository.name}/tree/${journey.repository.revision}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            View the repository snapshot
            <span className="sr-only"> (GitHub, opens in a new tab)</span>
          </a>
        )}
      </header>
      {journey.relatedJourneySlugs && (
        <nav className="journey-related" aria-label="Related walkthroughs">
          {journey.relatedJourneySlugs.map((slug) => {
            const related = getJourney(slug);
            return related ? (
              <Link key={slug} href={journeyHref(related)}>
                Related walkthrough · {related.title}
              </Link>
            ) : null;
          })}
        </nav>
      )}
      <details className="journey-contents">
        <summary>Milestones in this journey</summary>
        <nav aria-label="Milestones">
          <ol>
            {journey.steps.map((step) => (
              <li key={step.id}>
                <a href={`#${step.id}`}>{step.title}</a>
              </li>
            ))}
          </ol>
        </nav>
      </details>
      <JourneyTimeline journey={journey} />
      {journey.references.length > 0 && (
        <section className="journey-references" aria-labelledby="journey-references">
          <h2 id="journey-references">Protocol references</h2>
          <ul>
            {journey.references.map((reference) => (
              <li key={reference.url}>
                <a href={reference.url} target="_blank" rel="noopener noreferrer">
                  {reference.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      <nav className="journey-footer" aria-label="Continue exploring">
        <Link href="/journeys">All journeys</Link>
        <Link href="/#knowledge">Knowledge base</Link>
      </nav>
    </main>
  );
}
