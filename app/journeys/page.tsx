import type { Metadata } from 'next';
import Link from 'next/link';
import { JourneyCard } from '@/components/journeys/journey-card';
import { journeys } from '@/lib/journeys';

export const metadata: Metadata = {
  title: 'Practical journeys | Engineering Knowledge Base',
  description:
    'Follow projects and implementation guides through decisions, code and connected readings.',
};

export default function JourneysPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <nav aria-label="Breadcrumb" className="journey-breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span>Journeys</span>
      </nav>
      <header className="journey-index-header">
        <p className="journey-eyebrow">Learn through implementation</p>
        <h1>Practical journeys</h1>
        <p>
          Follow a project or a focused process. Each milestone connects a decision to its
          implementation and the foundations behind it.
        </p>
      </header>
      <section aria-label="Available journeys" className="journey-grid">
        {journeys.map((journey) => (
          <JourneyCard key={journey.slug} journey={journey} headingLevel={2} />
        ))}
      </section>
      <p className="journey-index-footer">
        <Link href="/#knowledge">Browse the knowledge base</Link>
      </p>
    </main>
  );
}
