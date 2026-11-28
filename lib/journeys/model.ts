export type JourneyStep = {
  id: string;
  title: string;
  summary: string;
  details: string;
  technologies: string[];
  readingIds: string[];
  codeFiles: { label: string; path: string }[];
};

export type Journey = {
  slug: string;
  title: string;
  kind: 'project' | 'guide';
  summary: string;
  outcome: string;
  context: string;
  technologies: string[];
  topicIds: string[];
  repository?: { name: string; revision: string };
  references: { label: string; url: string }[];
  diagram: {
    title: string;
    nodes: { title: string; detail: string }[];
    connections: string[];
  };
  steps: JourneyStep[];
};

export const journeyKindLabels = {
  project: 'Project walkthrough',
  guide: 'Practical guide',
};

export function journeyHref(journey: Journey) {
  return `/journeys/${journey.slug}`;
}

export function journeyMinutes(journey: Journey) {
  const text = [
    journey.summary,
    journey.outcome,
    journey.context,
    ...journey.steps.flatMap((step) => [step.title, step.summary, step.details]),
  ].join(' ');
  return Math.max(1, Math.ceil(text.split(/\s+/).length / 180 + 1));
}

export function codeHref(journey: Journey, filePath: string) {
  if (!journey.repository) throw new Error('Code references require a repository');
  const path = filePath.split('/').map(encodeURIComponent).join('/');
  return `https://github.com/${journey.repository.name}/blob/${journey.repository.revision}/${path}`;
}

export function journeySearchEntries(journeys: Journey[]) {
  return journeys.map((journey) => ({
    id: `journey:${journey.slug}`,
    title: journey.title,
    part: 'Journey',
    href: journeyHref(journey),
    status: 'complete',
    text: [
      journey.title,
      journey.summary,
      journey.context,
      ...journey.technologies,
      ...journey.steps.flatMap((step) => [step.title, step.summary, step.details]),
    ].join(' '),
  }));
}
