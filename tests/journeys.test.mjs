import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  diagramAtStep,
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
      assert(step.need && step.solution);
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
  assert.equal(result.length, 1);
  assert.equal(result[0].href, journeyHref(peak));
  assert.equal(result[0].part, 'Journey');
  assert.equal(searchCatalog(entries, 'PKCE')[0].href, '/journeys/oauth-ecommerce');
  assert.equal(searchCatalog(entries, 'unmatched-term').length, 0);
});

test('architecture snapshots grow without moving components or exposing future connections', () => {
  for (const journey of journeys) {
    let previous = [];
    for (const step of journey.steps) {
      const snapshot = diagramAtStep(journey, step.id);
      for (const node of previous)
        assert.deepEqual(
          snapshot.nodes.find((item) => item.id === node.id),
          { ...node, added: false },
        );
      for (const edge of snapshot.edges) {
        assert(snapshot.nodes.some((node) => node.id === edge.source));
        assert(snapshot.nodes.some((node) => node.id === edge.target));
      }
      previous = snapshot.nodes;
    }
    assert.equal(previous.length, journey.diagram.nodes.length);
    assert.equal(
      diagramAtStep(journey, journey.steps.at(-1).id).edges.length,
      journey.diagram.edges.length,
    );
    assert.throws(() => diagramAtStep(journey, 'missing'));
  }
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
