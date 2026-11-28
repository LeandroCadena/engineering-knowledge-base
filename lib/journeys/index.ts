import data from './journeys.json';
import type { Journey } from './model';

export { codeHref, journeyHref, journeyKindLabels, journeyMinutes } from './model';
export type { Journey, JourneyStep } from './model';

export const journeys = data as Journey[];
export const getJourney = (slug: string) => journeys.find((journey) => journey.slug === slug);
