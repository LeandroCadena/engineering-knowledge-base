import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  diagramAtStep,
  diagramFrame,
  technologyReading,
  codeHref,
  journeyHref,
  journeyMinutes,
  journeySearchEntries,
} from '../lib/journeys/model.ts';
import { searchCatalog } from '../lib/catalog/search.ts';

const journeys = JSON.parse(
  await readFile(new URL('../lib/journeys/journeys.json', import.meta.url)),
);
const catalog = JSON.parse(await readFile(new URL('../lib/catalog/catalog.json', import.meta.url)));

// Authored data drives routes, anchors, code links and reading links in the same UI.
test('journeys have unique routes, unique anchors and available reading targets', () => {
  assert.equal(new Set(journeys.map((journey) => journey.slug)).size, journeys.length);
  const readings = new Set(
    catalog.topics.filter((topic) => topic.contentPath).map((topic) => topic.id),
  );
  for (const journey of journeys) {
    assert.match(journey.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert(journey.steps.length > 0);
    assert.equal(new Set(journey.steps.map((step) => step.id)).size, journey.steps.length);

    assert(journeyMinutes(journey) <= 30);
    for (const id of [
      ...journey.topicIds,
      ...journey.steps.flatMap((step) =>
        step.technologies.flatMap((technology) => (technology.topicId ? [technology.topicId] : [])),
      ),
    ]) {
      assert(readings.has(id), `Unavailable reading ${id} in ${journey.slug}`);
    }
    for (const step of journey.steps) {
      assert.match(step.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      assert(step.need && step.decision && step.solution);
      assert(step.decision.split(/\s+/).length <= 50);
      for (const file of step.codeFiles) {
        assert(journey.repository, 'A code reference needs a repository snapshot');
        assert(!file.path.startsWith('/') && !file.path.split('/').includes('..'));
      }
    }
  }
});

test('project references remain pinned while guides do not invent repository links', () => {
  for (const journey of journeys) {
    if (journey.kind === 'project') {
      assert.match(journey.repository.revision, /^[a-f0-9]{40}$/);
      const file = journey.steps.flatMap((step) => step.codeFiles)[0];
      assert(file);
      assert.equal(
        codeHref(journey, file.path),
        `https://github.com/${journey.repository.name}/blob/${journey.repository.revision}/${file.path}`,
      );
    } else {
      assert.equal(journey.repository, undefined);
      assert(journey.steps.every((step) => step.codeFiles.length === 0));
      assert.throws(() => codeHref(journey, 'fiction.ts'));
    }
  }
});

test('global search finds a renamed project and implementation details as journey results', () => {
  const entries = journeySearchEntries(journeys);
  const peak = journeys.find((journey) => journey.slug === 'peak-progress');
  const result = searchCatalog(entries, 'Gym Time');
  assert(result.some((item) => item.href === '/journeys/peak-progress-polish'));
  assert.equal(result[0].href, journeyHref(peak));
  assert.equal(result[0].part, 'Journey');
  assert(searchCatalog(entries, 'PKCE').some((item) => item.href === '/journeys/oauth-ecommerce'));
  assert.equal(searchCatalog(entries, 'unmatched-term').length, 0);
});

test('each milestone has a focused process with resolvable interactions', () => {
  for (const journey of journeys) {
    const diagrams = new Set();
    for (const step of journey.steps) {
      const diagram = diagramAtStep(journey, step.id);
      assert(diagram.title && diagram.nodes.length >= 3 && diagram.edges.length >= 2);
      const ids = new Set(diagram.nodes.map((node) => node.id));
      assert.equal(ids.size, diagram.nodes.length);
      for (const edge of diagram.edges) {
        assert(ids.has(edge.source) && ids.has(edge.target));
        assert(edge.label && edge.source !== edge.target);
      }
      for (const node of diagram.nodes) {
        assert(diagram.edges.some((edge) => edge.source === node.id || edge.target === node.id));
        assert(node.kind);
      }
      diagrams.add(JSON.stringify(diagram));
    }
    assert.equal(diagrams.size, journey.steps.length);
    assert.throws(() => diagramAtStep(journey, 'missing'));
  }
});

test('project references link to calling code and exact implementation lines', () => {
  const project = journeys.find((journey) => journey.kind === 'project');
  for (const step of project.steps) {
    assert(step.codeFiles.length >= 3);
    for (const file of step.codeFiles) {
      assert(Number.isInteger(file.line) && file.line > 0);
      assert(codeHref(project, file.path, file.line).endsWith(`#L${file.line}`));
    }
  }
  const migration = project.steps.find((step) => step.id === 'store-local-data');
  assert(migration.codeFiles.some((file) => file.path === 'src/database/database.ts'));
  assert(migration.codeFiles.some((file) => file.path === 'src/database/DatabaseProvider.tsx'));
  assert.match(migration.solution, /execAsync/);
  assert.match(migration.solution, /not Sync APIs/);
});

test('technology links require an available reading', () => {
  assert(technologyReading({ topicId: 'typescript' }, catalog.topics));
  assert.equal(technologyReading({ name: 'Expo' }, catalog.topics), undefined);
  assert.equal(technologyReading({ topicId: 'missing' }, catalog.topics), undefined);
  assert.equal(
    technologyReading({ topicId: 'planned' }, [{ id: 'planned', contentPath: null }]),
    undefined,
  );
});

test('diagram viewport contains routed arrows and labels, including guest return path', () => {
  for (const journey of journeys)
    for (const step of journey.steps) {
      const frame = diagramFrame(step.diagram);
      for (const edge of step.diagram.edges) {
        for (const point of edge.via ?? []) {
          assert(point.x > frame.x && point.x < frame.x + frame.width, step.id);
          assert(point.y > frame.y && point.y < frame.y + frame.height, step.id);
        }
        if (edge.labelPosition) {
          const p = edge.labelPosition;
          const width = edge.label.length * 7.2;
          assert(p.x - width / 2 >= frame.x && p.x + width / 2 <= frame.x + frame.width, step.id);
          assert(p.y - 16 >= frame.y && p.y + 4 <= frame.y + frame.height, step.id);
        }
      }
      const labels = step.diagram.edges.filter((edge) => edge.labelPosition);
      for (let i = 0; i < labels.length; i++)
        for (const next of labels.slice(i + 1)) {
          const a = labels[i],
            b = next;
          const verticalGap = Math.abs(a.labelPosition.y - b.labelPosition.y);
          const horizontalGap = Math.abs(a.labelPosition.x - b.labelPosition.x);
          assert(
            verticalGap >= 20 || horizontalGap >= (a.label.length + b.label.length) * 3.6,
            `Overlapping labels in ${step.id}: ${a.label} / ${b.label}`,
          );
        }
    }
});

test('project walkthrough includes user-facing features, not only storage and sync', () => {
  const project = journeys.find((journey) => journey.kind === 'project');
  for (const id of [
    'choose-language',
    'choose-theme',
    'confirm-account',
    'configure-preferences',
    'record-workout',
    'rest-timers',
    'rest-alerts',
    'history-and-progress',
    'profile-and-weight',
  ]) {
    const step = project.steps.find((step) => step.id === id);
    assert(step?.decision && step.codeFiles.length >= 3, id);
  }
  assert.equal(
    searchCatalog(journeySearchEntries(journeys), 'deadline')[0].href,
    journeyHref(project),
  );
});

test('current PeakProgress readings share a pinned branch revision and expose related coverage', () => {
  const core = journeys.find((journey) => journey.slug === 'peak-progress');
  const polish = journeys.find((journey) => journey.slug === 'peak-progress-polish');
  assert.equal(core.repository.revision, polish.repository.revision);
  assert.notEqual(core.repository.revision, 'bb570bac995bc057fb783abb772dd518c693a5b2');
  assert(core.relatedJourneySlugs.includes(polish.slug));
  assert(polish.relatedJourneySlugs.includes(core.slug));
  for (const journey of journeys)
    for (const slug of journey.relatedJourneySlugs ?? []) {
      assert(journeys.some((item) => item.slug === slug));
      assert.notEqual(slug, journey.slug);
    }
  const google = core.steps.find((step) => step.id === 'google-sign-in');
  assert(google.technologies.some((technology) => technology.topicId === 'oauth-2'));
  assert.match(google.solution, /signInWithIdToken/);
  assert.match(google.solution, /Cancellation/);
  assert(google.codeFiles.some((file) => file.path === 'src/services/googleSignIn.ts'));
  for (const journey of [core, polish])
    for (const step of journey.steps)
      for (const file of step.codeFiles) {
        assert.notEqual(file.path, 'src/screens/RegisterScreen.tsx');
        assert(file.line > 0);
      }
  for (const id of [
    'body-profile-and-media',
    'routine-covers-and-overview',
    'reset-personal-records',
    'gesture-safe-set-editing',
  ]) {
    assert(polish.steps.some((step) => step.id === id));
  }
});
