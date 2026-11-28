import Link from 'next/link';
import { categories, topics } from '@/lib/catalog';
import { CategoryCard } from '@/components/catalog/cards';
import { ContinueReading } from '@/components/catalog/reading-progress';
import { JourneyCard } from '@/components/journeys/journey-card';
import { journeys } from '@/lib/journeys';

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <header className="home-intro">
        <p className="journey-eyebrow">Engineering in practice</p>
        <h1>
          From concepts to
          <br />
          <span>working systems.</span>
        </h1>
        <p>
          Follow implementation journeys, explore the decisions behind them, and deepen your
          understanding through connected readings.
        </p>
        <nav aria-label="Explore the knowledge base" className="home-section-links">
          <a href="#journeys">Explore journeys</a>
          <a href="#knowledge">Browse readings</a>
        </nav>
      </header>

      <section id="journeys" aria-labelledby="journeys-title" className="home-section">
        <div className="home-section-heading">
          <div>
            <h2 id="journeys-title">Practical journeys</h2>
            <p>See how the pieces come together, one milestone at a time.</p>
          </div>
          <Link href="/journeys">View all journeys</Link>
        </div>
        <div className="journey-grid">
          {journeys.map((journey) => (
            <JourneyCard key={journey.slug} journey={journey} />
          ))}
        </div>
      </section>

      <section
        id="knowledge"
        aria-labelledby="knowledge-title"
        className="home-section home-knowledge"
      >
        <div className="home-section-heading">
          <div>
            <h2 id="knowledge-title">Knowledge base</h2>
            <p>Explore the foundations, tools and technologies behind each implementation.</p>
          </div>
          <p className="home-catalog-count">
            {topics.filter((topic) => topic.contentPath).length} readings ·{' '}
            {categories.filter((category) => !category.parent).length} areas
          </p>
        </div>
        <ContinueReading
          topics={topics
            .filter((topic) => topic.contentPath)
            .map((topic) => ({
              id: topic.id,
              title: topic.title,
              href: `/docs/${topic.contentPath}`,
              unified: !!topic.readingFile,
            }))}
        />
        <div className="mt-6 grid grid-cols-1 gap-4">
          {categories
            .filter((category) => !category.parent)
            .map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
        </div>
      </section>
    </main>
  );
}
