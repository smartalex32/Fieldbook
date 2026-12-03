import test from 'node:test';
import assert from 'node:assert/strict';
import { createCatalog } from '../src/catalog.js';
import hpc from '../src/courses/hpc/course.js';
import { cacheTrace, haloBudget, logPoint, multiplyRow, rooflinePoint,
  sparseFormats, stencilMatrix } from '../src/courses/hpc/labs/models.js';

test('HPC catalog covers every lesson with sources, worked practice and a scored check', () => {
  const catalog = createCatalog([hpc]);
  const course = catalog.coursesById.get('hpc');
  assert.equal(course.lessons.length, 16);
  assert.equal(course.assessments.size, 24);
  assert.equal(catalog.resolveRoute('#course/hpc').lesson.id, 'hpc-scientific-workflows-models');
  const units = course.curriculum.flatMap(group => group.units);
  assert.ok(units.every(unit => unit.assessment.task && unit.assessment.criteria.length === 3));
  assert.deepEqual(course.lessons.flatMap(lesson => lesson.lab ?? []).sort(), Object.keys(course.labs).sort());
  for (const lesson of course.lessons) {
    assert.equal(lesson.knowledgeCheck.questions.length, 2, lesson.id);
    assert.ok(lesson.questions.length >= 2 && lesson.examples.length && lesson.sources.length, lesson.id);
    assert.ok(lesson.sources.every(source => new URL(source.url).protocol === 'https:'), lesson.id);
  }
});

test('canonical COO, CSR and CSC preserve entries and empty offsets', () => {
  // Independently: row 0 has two terms, row 1 zero, row 2 one.
  // The values sit in different orders when read by column.
  const matrix = [[2, 0, 3], [0, 0, 0], [0, 4, 0]];
  const actual = sparseFormats(matrix);
  assert.deepEqual(actual.entries, [{ i: 0, j: 0, value: 2 }, { i: 0, j: 2, value: 3 }, { i: 2, j: 1, value: 4 }]);
  assert.deepEqual(actual.csr, { pointers: [0, 2, 2, 3], indices: [0, 2, 1], values: [2, 3, 4] });
  assert.deepEqual(actual.csc, { pointers: [0, 1, 2, 3], indices: [0, 2, 0], values: [2, 4, 3] });
  assert.deepEqual(actual.bytes, { dense: 72, coo: 48, csr: 52, csc: 52 });
  const vector = [1, 2, 3];
  assert.deepEqual(matrix.map((_, row) => multiplyRow(actual.csr, row, vector).total), [11, 0, 8]);
  assert.deepEqual(multiplyRow(actual.csr, 0, vector).terms.map(term => term.subtotal), [2, 11]);
  assert.deepEqual(multiplyRow(actual.csr, 1, vector), { terms: [], total: 0 });
});

test('sparse stencil has no wrap across row ends and empty rectangular matrices keep sentinel offsets', () => {
  const stencil = stencilMatrix(2, 2);
  assert.deepEqual(stencil[1], [-1, 4, 0, -1]);
  assert.deepEqual(sparseFormats(stencil).csr.pointers, [0, 3, 6, 9, 12]);
  const empty = sparseFormats([[0, 0, 0], [0, 0, 0]]);
  assert.deepEqual(empty.csr.pointers, [0, 0, 0]);
  assert.deepEqual(empty.csc.pointers, [0, 0, 0, 0]);
  assert.deepEqual(empty.bytes, { dense: 48, coo: 0, csr: 12, csc: 16 });
});

test('four-line LRU cache gives 48, 0 and 48 hits in independent traversal counts', () => {
  // Row and tile sweeps visit four consecutive addresses per aligned line.
  // A column revisits a line only after touching seven other lines.
  for (const [traversal, hits] of [['row', 48], ['column', 0], ['tile', 48]]) {
    const trace = cacheTrace(traversal, 4, 'lru');
    assert.equal(new Set(trace.map(access => access.address)).size, 64);
    assert.equal(trace[63].hits, hits, traversal);
    assert.equal(trace[63].misses, 64 - hits, traversal);
  }
  assert.equal(cacheTrace('column', 8, 'lru')[63].hits, 48);
});

test('direct mapping creates conflicts and LRU evicts the oldest line', () => {
  // Column lines start 0, 2, 4, 6. In a 4-slot direct cache, 0 and 4 alias.
  const direct = cacheTrace('column', 4, 'direct');
  assert.deepEqual(direct[2].slots, [4, null, 2, null]);
  assert.equal(direct[2].evicted, 0);
  const lru = cacheTrace('column', 4, 'lru');
  assert.deepEqual(lru[3].slots, [0, 2, 4, 6]);
  assert.deepEqual(lru[4].slots, [8, 2, 4, 6]);
  assert.equal(lru[4].evicted, 0);
  assert.equal(cacheTrace('column', 8, 'direct')[63].hits, 0);
});

test('halo payload and messages count both directions with explicit exterior convention', () => {
  // At 16 ranks over 64² cells, fixed slabs cut 15 full faces.
  // 4×4 blocks cut six full faces but 24 pairs of neighbours.
  const slab = haloBudget(64, 16, 'slab', 1, false);
  const block = haloBudget(64, 16, 'block', 1, false);
  assert.deepEqual([slab.elements, block.elements], [1920, 768]);
  assert.deepEqual([slab.messages, block.messages], [30, 48]);
  assert.deepEqual([slab.bytes, block.bytes], [15360, 6144]);
  assert.equal(block.updatesPerValue, 16 / 3);
  // Periodic wrap adds one cut per decomposed axis; width two doubles payload.
  const periodicSlab = haloBudget(64, 16, 'slab', 2, true);
  const periodicBlock = haloBudget(64, 16, 'block', 2, true);
  assert.deepEqual([periodicSlab.elements, periodicBlock.elements], [4096, 2048]);
  assert.deepEqual([periodicSlab.messages, periodicBlock.messages], [32, 64]);
  assert.equal(haloBudget(64, 1, 'block', 1, true).updatesPerValue, null);
  assert.throws(() => haloBudget(64, 16, 'slab', 5, false), RangeError);
});

test('Roofline fixture has exact ridge and separates the ceiling from an input timing', () => {
  const cpu = { compute: 1000, bandwidth: 100 };
  const sparse = rooflinePoint({ ...cpu, operations: 80, bytes: 500, milliseconds: 10 });
  assert.deepEqual(sparse, { intensity: 0.16, ridge: 10, ceiling: 16, observed: 8, regime: 'Bandwidth ceiling' });
  const dense = rooflinePoint({ ...cpu, operations: 10000, bytes: 200, milliseconds: 5 });
  assert.deepEqual(dense, { intensity: 50, ridge: 10, ceiling: 1000, observed: 2000, regime: 'Compute ceiling' });
  const ridge = rooflinePoint({ ...cpu, operations: 1000, bytes: 100, milliseconds: 1 });
  assert.equal(ridge.regime, 'Ridge');
  assert.equal(ridge.ceiling, 1000);
  for (const invalid of [
    { operations: 0 }, { bytes: 0 }, { milliseconds: -1 }, { bandwidth: Infinity },
  ]) {
    assert.throws(() => rooflinePoint({ ...cpu, operations: 1, bytes: 1, milliseconds: 1, ...invalid }), RangeError);
  }
});

test('Roofline plot projects equal decades at equal intervals before and after the ridge', () => {
  const point = intensity => logPoint(intensity, Math.min(1000, intensity * 100));
  assert.deepEqual([0.01, 0.1, 1, 10, 100].map(point), [[-2, 0], [-1, 1], [0, 2], [1, 3], [2, 3]]);
});
