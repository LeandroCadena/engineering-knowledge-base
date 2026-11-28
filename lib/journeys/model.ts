export type JourneyStep = {
  id: string;
  title: string;
  need: string;
  solution: string;
  technologies: { name: string; topicId?: string }[];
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
    nodes: {
      id: string;
      label: string;
      detail: string;
      introducedAt: string;
      x: number;
      y: number;
    }[];
    edges: {
      id: string;
      source: string;
      target: string;
      label: string;
      introducedAt: string;
      sourceSide: 'left' | 'right' | 'top' | 'bottom';
      targetSide: 'left' | 'right' | 'top' | 'bottom';
      via?: { x: number; y: number }[];
      labelPosition?: { x: number; y: number };
    }[];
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
    ...journey.steps.flatMap((step) => [
      step.title,
      step.need,
      step.solution,
      ...step.technologies.map((technology) => technology.name),
    ]),
  ].join(' ');
  return Math.max(1, Math.ceil(text.split(/\s+/).length / 180 + journey.steps.length * 0.5));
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
      ...journey.steps.flatMap((step) => [
        step.title,
        step.need,
        step.solution,
        ...step.technologies.map((technology) => technology.name),
      ]),
    ].join(' '),
  }));
}

export function diagramAtStep(journey: Journey, stepId: string) {
  const index = journey.steps.findIndex((step) => step.id === stepId);
  if (index < 0) throw new Error(`Unknown milestone: ${stepId}`);
  const visible = (introducedAt: string) => {
    const position = journey.steps.findIndex((step) => step.id === introducedAt);
    return position >= 0 && position <= index;
  };
  return {
    nodes: journey.diagram.nodes
      .filter((node) => visible(node.introducedAt))
      .map((node) => ({ ...node, added: node.introducedAt === stepId })),
    edges: journey.diagram.edges
      .filter((edge) => visible(edge.introducedAt))
      .map((edge) => ({ ...edge, added: edge.introducedAt === stepId })),
  };
}

export function technologyReading<T extends { id: string; contentPath: string | null }>(
  technology: { topicId?: string },
  topics: T[],
) {
  return topics.find((topic) => topic.id === technology.topicId && Boolean(topic.contentPath));
}
