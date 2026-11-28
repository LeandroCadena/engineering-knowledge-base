import data from './journeys.json';
import { topics } from '@/lib/catalog';
import type { Journey } from './model';

export { codeHref, journeyHref, journeyKindLabels, journeyMinutes } from './model';
export type { Journey, JourneyStep } from './model';

export const journeys = data as Journey[];
export const getJourney = (slug: string) => journeys.find((journey) => journey.slug === slug);

export function journeyReadings(ids: string[]) {
  return ids.flatMap((id) => {
    const topic = topics.find((item) => item.id === id && item.contentPath);
    return topic ? [topic] : [];
  });
}
