export type JourneyDiagram = {
  title: string;
  nodes: {
    id: string;
    label: string;
    detail: string;
    kind: 'client' | 'service' | 'database' | 'queue' | 'external';
    x: number;
    y: number;
  }[];
  edges: {
    id: string;
    source: string;
    target: string;
    label: string;
    style?: 'response' | 'failure';
    sourceSide: 'left' | 'right' | 'top' | 'bottom';
    targetSide: 'left' | 'right' | 'top' | 'bottom';
    via?: { x: number; y: number }[];
    labelPosition?: { x: number; y: number };
  }[];
};

export type JourneyStep = {
  id: string;
  title: string;
  need: string;
  decision: string;
  solution: string;
  technologies: { name: string; topicId?: string }[];
  codeFiles: { label: string; path: string; line?: number }[];
  diagram: JourneyDiagram;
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
  relatedJourneySlugs?: string[];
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
      step.decision,
      step.solution,
      step.diagram.title,
      ...step.diagram.edges.map((edge) => edge.label),
      ...step.technologies.map((technology) => technology.name),
    ]),
  ].join(' ');
  return Math.max(1, Math.ceil(text.split(/\s+/).length / 180 + journey.steps.length * 0.5));
}

export function codeHref(journey: Journey, filePath: string, line?: number) {
  if (!journey.repository) throw new Error('Code references require a repository');
  const path = filePath.split('/').map(encodeURIComponent).join('/');
  return `https://github.com/${journey.repository.name}/blob/${journey.repository.revision}/${path}${line ? `#L${line}` : ''}`;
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
        step.decision,
        step.solution,
        step.diagram.title,
        ...step.diagram.edges.map((edge) => edge.label),
        ...step.technologies.map((technology) => technology.name),
      ]),
    ].join(' '),
  }));
}

export function diagramAtStep(journey: Journey, stepId: string) {
  const step = journey.steps.find((step) => step.id === stepId);
  if (!step) throw new Error(`Unknown milestone: ${stepId}`);
  return step.diagram;
}

export function technologyReading<T extends { id: string; contentPath: string | null }>(
  technology: { topicId?: string },
  topics: T[],
) {
  return topics.find((topic) => topic.id === technology.topicId && Boolean(topic.contentPath));
}

// Include routed connectors and labels, not only node boxes, in the SVG viewport.
export function diagramFrame(diagram: JourneyDiagram) {
  let left = 0,
    top = 0,
    right = 960,
    bottom = 180;
  for (const node of diagram.nodes) {
    left = Math.min(left, node.x - 24);
    top = Math.min(top, node.y - 24);
    right = Math.max(right, node.x + 264);
    bottom = Math.max(bottom, node.y + 112);
  }
  for (const edge of diagram.edges) {
    for (const point of edge.via ?? []) {
      left = Math.min(left, point.x - 24);
      top = Math.min(top, point.y - 24);
      right = Math.max(right, point.x + 24);
      bottom = Math.max(bottom, point.y + 24);
    }
    if (edge.labelPosition) {
      const halfWidth = edge.label.length * 3.6;
      left = Math.min(left, edge.labelPosition.x - halfWidth - 16);
      top = Math.min(top, edge.labelPosition.y - 28);
      right = Math.max(right, edge.labelPosition.x + halfWidth + 16);
      bottom = Math.max(bottom, edge.labelPosition.y + 16);
    }
  }
  return { x: left, y: top, width: right - left, height: bottom - top };
}
