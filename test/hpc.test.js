import test from 'node:test';
import assert from 'node:assert/strict';
import { createCatalog } from '../src/catalog.js';
import { catalog as registry } from '../src/courses.js';
import hpc from '../src/courses/hpc/course.js';
import { branchSlots, cacheTrace, chunkCost, haloBudget, haloRun, heatRun, logPoint, loopOffsets, multiplyMisses, multiplyRow,
  offloadTime, placeJob, rooflinePoint, rowWork, scalingTime, scheduleRows, sparseFormats, stencilMatrix, sumTenths, waveError } from '../src/courses/hpc/labs/models.js';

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

test('the scaffolded HPC walks reproduce their stencil, sparse, Roofline and order calculations', () => {
  const lessons = new Map(registry.coursesById.get('hpc').lessons.map(lesson => [lesson.id, lesson]));
  const concept = (id, title) => lessons.get(id).concepts.find(item => item.title === title).text;
  const titles = id => lessons.get(id).concepts.map(item => item.title);

  // Five labelled cells with fixed boundaries, then an unstable step with r = 0.75.
  const update = (old, r) => old.map((value, i) => i === 0 || i === old.length - 1
    ? value : value + r * (old[i - 1] - 2 * value + old[i + 1]));
  assert.deepEqual(update([280, 280, 288, 280, 280], 1 / 8), [280, 281, 286, 281, 280]);
  const first = update([280, 280, 288, 280, 280], 0.75);
  assert.deepEqual(first, [280, 286, 276, 286, 280]);
  assert.deepEqual(update(first, 0.75), [280, 274, 291, 274, 280]);
  const walk = concept('hpc-scientific-workflows-models', 'Update five labelled cells by hand');
  for (const row of ['| c1 | interior | 280 |', '| c2 | interior | 288 |', '| 2 | 274 | 291 | 274 |', 'u[1:-1]']) assert.ok(walk.includes(row), row);
  assert.ok(titles('hpc-scientific-workflows-models').indexOf('Update five labelled cells by hand')
    > titles('hpc-scientific-workflows-models').indexOf('One step as an executable specification'));

  // A 4 by 4 matrix with an empty row, in CSR, against the dense product.
  const matrix = [[5, 0, 0, 2], [0, 0, 0, 0], [0, 3, 0, 0], [1, 0, 4, 0]];
  const csr = sparseFormats(matrix).csr;
  assert.deepEqual(csr, { pointers: [0, 2, 2, 3, 5], indices: [0, 3, 1, 0, 2], values: [5, 2, 3, 1, 4] });
  const x = [1, 2, 3, 4];
  const dense = matrix.map(row => row.reduce((sum, value, j) => sum + value * x[j], 0));
  assert.deepEqual(dense, [13, 0, 6, 13]);
  assert.deepEqual(matrix.map((_, row) => multiplyRow(csr, row, x).total), dense);
  const sparseText = concept('hpc-sparse-matrix-formats', 'Encode a matrix with an empty row');
  for (const row of ['[5, 2, 3, 1, 4]', '[0, 3, 1, 0, 2]', '[0, 2, 2, 3, 5]', '| Dense |', '| CSR |']) assert.ok(sparseText.includes(row), row);
  assert.equal(titles('hpc-sparse-matrix-formats')[0], 'Encode a matrix with an empty row');
  const decoded = sparseFormats([[0, 2, 0], [7, 0, 1], [0, 0, 0]]).csr;
  assert.deepEqual(decoded.pointers, [0, 1, 3, 3]);
  assert.equal(multiplyRow(decoded, 1, [3, 4, 5]).total, 26);

  // Vector update y = a x + y on 1e7 elements, operations in FLOP, bytes in B, time in ms.
  const point = rooflinePoint({ compute: 1000, bandwidth: 100, operations: 20e6 / 1e9, bytes: 240e6 / 1e9, milliseconds: 3 / 1e3 });
  assert.equal(point.regime, 'Bandwidth ceiling');
  assert.ok(Math.abs(point.intensity - 1 / 12) < 1e-12);
  assert.ok(Math.abs(point.ceiling - 100 / 12) < 1e-9);
  assert.ok(Math.abs(point.observed / point.ceiling - 0.8) < 1e-3);
  const roofline = concept('hpc-roofline-bottlenecks', 'Count one kernel before using the plot');
  for (const text of ['0.083 FLOP/B', '8.3 GFLOP/s', '6.7 GFLOP/s', '80%']) assert.ok(roofline.includes(text), text);
  assert.equal(titles('hpc-roofline-bottlenecks')[0], 'Count one kernel before using the plot');

  // Observed order from one refinement table, before the combined error discussion.
  const orders = [[0.048, 0.0125], [0.0125, 0.0032]].map(([coarse, fine]) => Math.log2(coarse / fine));
  assert.deepEqual(orders.map(order => order.toFixed(2)), ['1.94', '1.97']);
  const verification = titles('hpc-verification-reproducibility-tradeoffs');
  assert.ok(verification.indexOf('Compute observed order from one refinement table') < verification.indexOf('Isolate spatial and time errors'));

  const links = registry.coursesById.get('hpc').lessons.flatMap(lesson => [...JSON.stringify(lesson).matchAll(/#course\/([a-z-]+)\/([a-z-]+)/g)]);
  for (const wanted of ['partial-differential-equations', 'error-and-convergence', 'binary-floating-point', 'matrix-models', 'verify-a-numerical-result']) {
    const match = links.find(link => link[2] === wanted);
    assert.ok(match && registry.coursesById.get(match[1]).lessonsById.has(wanted), wanted);
  }
});

test('heat steps keep every value inside its old range up to a ratio of one half', () => {
  for (const ratio of [0.05, 0.25, 0.5]) for (const row of heatRun(ratio, 24)) {
    assert.ok(row.every(value => value >= 280 - 1e-9 && value <= 288 + 1e-9), `ratio ${ratio}`);
  }
  const firstCold = ratio => heatRun(ratio, 24).findIndex(row => row.some(value => value < 279.999));
  assert.equal(firstCold(0.6), 4);
  assert.equal(firstCold(0.525), 12);
});

test('binary32 sums lose digits in a running total and keep them in pairs or with a correction', () => {
  let total = Math.fround(0);
  for (let count = 0; count < 131072; count++) total = Math.fround(total + Math.fround(0.1));
  const naive = sumTenths(131072, 'naive', 1);
  assert.equal(naive.total, total);
  assert.equal(naive.error.toFixed(2), '-13.58');
  assert.notEqual(sumTenths(131072, 'naive', 2).error, naive.error);
  assert.equal(sumTenths(131072, 'pairwise', 1).error, 0);
  assert.equal(sumTenths(131072, 'kahan', 1).error, 0);
});

test('each loop order visits every address once and only one order moves eight bytes', () => {
  for (const order of ['row', 'column']) for (const inner of ['col', 'row']) {
    const visits = loopOffsets(3, 4, order, inner).map(visit => visit.offset);
    assert.deepEqual([...visits].sort((a, b) => a - b), Array.from({ length: 12 }, (_, k) => 8 * k));
    assert.equal(visits[1] - visits[0], (order === 'row') === (inner === 'col') ? 8 : order === 'row' ? 32 : 24);
  }
});

test('tiles change the traffic of a matrix product but never its arithmetic', () => {
  const runs = capacity => [1, 2, 4, 8, 16, 32].map(tile => multiplyMisses(32, tile, capacity));
  assert.ok(runs(32).every(run => run.flops === 2 * 32 ** 3));
  const best = capacity => { const all = runs(capacity); return all.indexOf(all.reduce((a, b) => b.bytes < a.bytes ? b : a)); };
  assert.equal(best(16), 2);
  assert.equal(best(32), 3);
  assert.deepEqual([branchSlots(8, 0, 4, 4).slots, branchSlots(8, 1, 4, 4).slots, branchSlots(8, 8, 4, 4).slots], [4, 8, 4]);
  assert.equal(branchSlots(8, 4, 4, 4).share, 0.5);
});

test('schedules do all the work once and never beat the longest row', () => {
  const total = rowWork.reduce((sum, work) => sum + work, 0);
  for (const threads of [1, 3, 8]) for (const kind of ['static', 'dynamic']) for (const chunk of [1, 5, 8]) {
    const plan = scheduleRows(threads, kind, chunk, 0);
    assert.equal(plan.chunks.reduce((sum, part) => sum + part.work, 0), total);
    assert.deepEqual(plan.chunks.flatMap(part => part.rows).sort((a, b) => a - b), rowWork.map((_, row) => row));
    assert.ok(plan.finish >= Math.max(total / threads, ...rowWork));
  }
  assert.equal(scheduleRows(4, 'static', 1).finish, 68);
  assert.equal(scheduleRows(4, 'dynamic', 1, 1).finish, 34);
});

test('fresh edge values give the single-computer field and stale ones lose or gain heat', () => {
  const sum = values => values.reduce((total, value) => total + value, 0);
  for (const { split, whole, error } of haloRun(24, true)) {
    assert.ok(error < 1e-12);
    assert.ok(Math.abs(sum(split) - sum(whole)) < 1e-12);
  }
  assert.deepEqual(haloRun(24, false).map(row => row.error > 0).indexOf(true), 3);
});

test('resident data shares one round trip and scaling tests keep their stated work', () => {
  assert.equal(offloadTime(24, 10, false).copy, 40);
  assert.equal(offloadTime(24, 10, true).copy, 4);
  assert.deepEqual(offloadTime(24, 1, true), offloadTime(24, 1, false));
  for (const ranks of [1, 4, 64, 256]) {
    assert.ok(Math.abs(scalingTime(ranks, 'strong', 0).work * ranks - 64) < 1e-9);
    assert.equal(scalingTime(ranks, 'weak', 0).work, 64);
  }
});

test('chunk costs match the lesson and ranks never share the cores they own', () => {
  assert.deepEqual([chunkCost(1, 64, 'map').amplification, chunkCost(1, 64, 'point').amplification], [1, 4096]);
  assert.deepEqual([chunkCost(16, 8, 'map').amplification, chunkCost(16, 8, 'point').amplification], [16, 64]);
  assert.equal(placeJob({ nodes: 2, tasks: 2, cpus: 4, threads: 4 }).busiest, 1);
  assert.equal(placeJob({ nodes: 2, tasks: 2, cpus: 4, threads: 8 }).busiest, 2);
  assert.deepEqual(placeJob({ nodes: 2, tasks: 2, cpus: 2, threads: 4 }).load, [2, 2, 2, 2, 0, 0, 0, 0]);
  assert.equal(placeJob({ nodes: 1, tasks: 3, cpus: 4, threads: 1 }).fits, false);
});

test('refinement separates a second-order program from its two faults', () => {
  const errors = fault => [8, 16, 32, 64].map(count => waveError(count, fault).error);
  const orders = fault => errors(fault).slice(1).map((error, k) => Math.log2(errors(fault)[k] / error));
  assert.ok(orders('none').every(order => order > 1.9 && order < 2.1));
  assert.ok(orders('upwind').every(order => order > 0.85 && order < 1.1));
  assert.ok(errors('halo')[3] > errors('halo')[1]);
});
