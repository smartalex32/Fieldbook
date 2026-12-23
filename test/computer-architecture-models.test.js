import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import course from '../src/courses/computer-architecture/course.js';
import { catalog } from '../src/courses.js';
import { indexCatalog } from '../src/catalog/manifest.js';
import { alu, bitsOf, fullAdder, readAddition, rippleDelay, signedValueOf, valueOf } from '../src/courses/computer-architecture/labs/logic.js';
import { assemble, averageInstructionDelay, decode, encode, hex, pathDelay, programFor, run, singleCycleClock } from '../src/courses/computer-architecture/labs/rv32.js';
import { grid, idealCycles, resolutionModes, runIndependent, runWorkload, simulate as pipeline, stageView, workloads } from '../src/courses/computer-architecture/labs/pipeline.js';
import { addedBranchCpi, historyBefore, patterns, predictors, runPredictor, tableAfter } from '../src/courses/computer-architecture/labs/branch.js';
import { dependences, programs, schedule, stateAt, waitReason } from '../src/courses/computer-architecture/labs/schedule.js';
import { traceCalls } from '../src/courses/computer-architecture/labs/calls.js';
import { clockTiming, gigahertz } from '../src/courses/computer-architecture/labs/clock.js';
import { encodeFields, formats } from '../src/courses/computer-architecture/labs/encoding.js';
import { diagrams } from '../src/courses/computer-architecture/content/diagrams.js';
import { amat, associativities, multilevelAmat, placements, simulate as cache, traces } from '../src/courses/computer-architecture/labs/cache.js';
import { bytesInFlight, evaluate, intensityAt, missFractions, presets, roofline, ridgePoint, rowRequests } from '../src/courses/computer-architecture/labs/memory.js';
import { runPattern, tlbSlots } from '../src/courses/computer-architecture/labs/translate.js';
import { applyLayout, invariantHolds, run as coherence, scenarios, wordTrace } from '../src/courses/computer-architecture/labs/coherence.js';
import { amdahl, amdahlLimit, breakEvenWork, cpuTime, fastestWithin, junctionTemperature, offload, operatingPoints, screenPlatforms, sustainablePower, taskEnergy } from '../src/courses/computer-architecture/labs/performance.js';
import { race } from '../src/courses/computer-architecture/labs/race.js';
import { vectorise } from '../src/courses/computer-architecture/labs/simd.js';
import { busyShare, divergence, warpsNeeded, warpTimeline } from '../src/courses/computer-architecture/labs/warps.js';

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-8, `Expected ${actual} to equal ${expected}`);
}

test('the standalone course indexes with backward preparation, working course links and explicit lab actions', () => {
  const indexed = indexCatalog([course]).coursesById.get(course.id);
  const { lessons, assessments } = indexed;
  const units = course.curriculum.flatMap(group => group.units);
  const labLessons = lessons.filter(lesson => lesson.lab);
  assert.equal(course.curriculum.length, 5);
  assert.equal(units.length, 10);
  assert.equal(lessons.length, 41);
  assert.equal(labLessons.length, 26);
  assert.equal(lessons.filter(lesson => lesson.knowledgeCheck).length, 8);
  assert.equal(assessments.size, 19);
  assert.equal(course.overview.minutes, 848);
  const figures = lessons.flatMap(lesson => [lesson.id, ...Object.values(lesson.conceptFigures).flat()]);
  assert.deepEqual(new Set(figures), new Set(Object.keys(diagrams)));
  assert.deepEqual(new Set(labLessons.map(lesson => lesson.lab)), new Set(Object.keys(course.labs)));
  const section = readFileSync(new URL('../docs/computer-architecture-course-plan.md', import.meta.url), 'utf8')
    .split('## Outline')[1].split('## Labs')[0];
  assert.deepEqual([...section.matchAll(/\| `([\w-]+)` ·/g)].map(match => match[1]), lessons.map(lesson => lesson.id));
  for (const { lessons: members, assessment } of units) {
    const [intro, practice] = members;
    assert.ok(intro.intro);
    assert.equal(intro.questions.length, 0);
    assert.equal(intro.examples, undefined);
    assert.equal(intro.lab, undefined);
    assert.ok(practice.prerequisites.includes(intro.id));
    assert.ok(assessment.questions.every(question => members.some(lesson => lesson.id === question.lessonId)));
  }
  const taught = new Set();
  for (const lesson of lessons) {
    assert.ok(lesson.sources.length > 0, lesson.id);
    for (const prerequisite of lesson.prerequisites ?? []) assert.ok(taught.has(prerequisite), lesson.id + ': ' + prerequisite);
    for (const [, courseId, lessonId] of JSON.stringify(lesson).matchAll(/#course\/([\w-]+)\/([\w-]+)/g)) {
      const target = courseId === course.id ? indexed : catalog.coursesById.get(courseId);
      assert.ok(target?.lessons.some(item => item.id === lessonId), lesson.id + ': ' + lessonId);
    }
    if (lesson.lab) assert.ok(lesson.labPrompt && lesson.labModelNote && lesson.examples.length, lesson.id);
    taught.add(lesson.id);
  }
});

test('gate-level witnesses cover the truth table, carry-out and signed overflow', () => {
  for (const a of [0, 1]) for (const b of [0, 1]) for (const c of [0, 1]) {
    assert.deepEqual(fullAdder(a, b, c), { sum: (a + b + c) % 2, carryOut: Math.floor((a + b + c) / 2) });
  }
  const addition = alu('add', bitsOf(90, 8), bitsOf(60, 8));
  assert.equal(signedValueOf(addition.result), -106);
  assert.equal(addition.flags.overflow, 1);
  assert.equal(addition.flags.carry, 0);
  assert.equal(valueOf(alu('slt', bitsOf(-128, 8), bitsOf(127, 8)).result), 1);
  assert.equal(rippleDelay(32), 65);
});

test('RV32I encodes textbook words and executes real register, memory and branch traces', () => {
  const words = [
    ['add x3, x1, x2', '0x002081B3'], ['lw x5, 8(x6)', '0x00832283'], ['sw x5, 8(x6)', '0x00532423'],
    ['beq x1, x2, 8', '0x00208463'], ['jal x1, 8', '0x008000EF'], ['addi x1, x0, 5', '0x00500093'],
  ];
  for (const [line, word] of words) {
    const [instruction] = assemble([line]);
    assert.equal(hex(encode(instruction)), word);
    assert.equal(encode(decode(Number(word))), Number(word));
  }
  for (const imm of [-4096, -2, 0, 4094]) assert.equal(decode(encode({ op: 'bne', rs1: 31, imm })).imm, imm);
  assert.throws(() => encode({ op: 'beq', imm: 4096 }), RangeError);
  assert.throws(() => encode({ op: 'slli', imm: 0.5 }), RangeError);
  assert.throws(() => run(assemble(['lw x1, 3(x0)'])), /Misaligned/);
  const storeLoad = run(programFor('memory'));
  assert.deepEqual(storeLoad.trace[2].stored, { address: 100, value: 42 });
  assert.equal(storeLoad.trace[2].signals.regWrite, false);
  assert.deepEqual(storeLoad.trace[3].written, { register: 3, value: 42 });
  assert.equal(storeLoad.state.registers[4], 84);
  const loop = run(programFor('loop'), { registers: { 0: 91 } });
  assert.equal(loop.state.registers[0], 0);
  assert.equal(loop.state.registers[2], 6);
  assert.deepEqual(loop.trace.filter(entry => entry.decoded.op === 'bne').map(entry => entry.nextPc), [8, 8, 20]);
  assert.equal(run(programFor('call')).state.registers[11], 13);
  const far = run(assemble(['addi x1, x0, -4', 'lw x2, 0(x1)']), { memory: { 4294967292: 7 } });
  assert.equal(far.trace[1].aluResult, 4294967292);
  assert.equal(far.trace[1].address, 4294967292);
  assert.equal(far.state.registers[2], 7);
  assert.equal(run(assemble(['loop: jal x0, loop']), {}, 5).finished, false);
});

test('single-cycle traces separate memory, write-back and next-PC values', () => {
  const [, , store, load] = run(programFor('memory')).trace;
  assert.equal(store.address, 100);
  assert.equal(store.rs2Value, 42);
  assert.equal(store.signals.writeBackSource, null);
  assert.equal(store.writeBackValue, null);
  assert.equal(load.address, 100);
  assert.equal(load.signals.writeBackSource, 'memory');
  assert.equal(load.writeBackValue, 42);

  const branches = run(programFor('loop')).trace.filter(entry => entry.signals.branch);
  assert.deepEqual(branches.map(entry => [entry.sequentialPc, entry.targetPc, entry.nextPcSource, entry.nextPc]), [
    [20, 8, 'target', 8], [20, 8, 'target', 8], [20, 8, 'sequential', 20],
  ]);
  const [, call, , ret] = run(programFor('call')).trace;
  assert.equal(call.aluResult, null);
  assert.equal(call.targetPc, 16);
  assert.equal(call.nextPc, call.targetPc);
  assert.equal(call.signals.writeBackSource, 'link');
  assert.deepEqual(call.written, { register: 1, value: 8 });
  assert.equal(ret.decoded.op, 'jalr');
  assert.equal(ret.aluResult, 8);
  assert.equal(ret.nextPc, 8);
  assert.equal(ret.writeBackValue, 24);
  assert.equal(ret.written, null);
  const [indirectCall] = run(assemble(['jalr x5, 1(x2)']), { registers: { 2: 8 } }).trace;
  assert.equal(indirectCall.aluResult, 9);
  assert.equal(indirectCall.nextPc, 8);
  assert.deepEqual(indirectCall.written, { register: 5, value: 4 });
});

test('weighted path times follow the stated instruction-class order', () => {
  const ops = ['add', 'lw', 'sw', 'beq'];
  assert.deepEqual(ops.map(pathDelay), [600, 800, 700, 500]);
  assert.equal(singleCycleClock(ops), 800);
  assert.equal(singleCycleClock([]), 0);
  close(averageInstructionDelay({ add: 0.20, lw: 0.10, sw: 0.15, beq: 0.55 }), 580);
  close(cpuTime(2e9, 3.55, 1 / (200e-12)), 1.42);
});

test('pipeline separates a true load-use stall from front-end holds and branch flushes', () => {
  assert.equal(idealCycles(5), 9);
  assert.equal(pipeline([]).total, 0);
  const countCells = (result, stage) => grid(result).cells.flatMap(cell => [...cell.map.values()]).filter(value => value === stage).length;
  assert.equal(runWorkload('independent').total, 9);
  assert.equal(runWorkload('chain', { forwarding: false }).total, 17);
  const forwarded = runWorkload('loaduse');
  assert.equal(forwarded.total, 10);
  assert.equal(countCells(forwarded, 'STALL'), 1);
  assert.deepEqual(forwarded.arcs.find(arc => arc.from === 1 && arc.to === 2),
    { from: 1, to: 2, reg: 2, producedStage: 'MEM', producedCycle: 5, source: 'MEM/WB', destination: 'EX', cycle: 6 });
  const pair = run(assemble(['lw x2, 0(x1)', 'add x3, x2, x4'])).trace;
  assert.equal(pipeline(pair, { forwarding: false }).bubbles, 2);
  assert.equal(countCells(runWorkload('loop', { resolution: 'mem' }), 'FLUSH'), 6);
  assert.equal(runWorkload('loop', { resolution: 'id' }).total, 17);
  assert.equal(runWorkload('loop', { resolution: 'btb' }).total, 19);
  for (const workload of Object.keys(workloads)) for (const resolution of Object.keys(resolutionModes)) for (const forwarding of [false, true]) {
    const result = runWorkload(workload, { forwarding, resolution });
    assert.ok(result.total > 0 && result.total <= 29);
    assert.equal(result.bubbles, result.total - idealCycles(result.rows.length));
    assert.equal(countCells(result, 'STALL') + countCells(result, 'FLUSH'), result.bubbles);
    for (const arc of result.arcs) {
      const producer = result.rows[arc.from];
      assert.equal(arc.cycle, arc.source === 'EX/MEM' ? producer.mem : producer.wb);
      assert.equal(arc.producedCycle, arc.producedStage === 'EX' ? producer.ex : producer.mem);
      assert.ok(arc.producedCycle < arc.cycle);
    }
  }
});

test('forwarding distinguishes consecutive and delayed bypasses and both store operands', () => {
  const chain = runWorkload('chain');
  assert.deepEqual(chain.arcs.filter(arc => arc.reg === 1).map(({ producedCycle, source, cycle }) =>
    [producedCycle, source, cycle]), [[3, 'EX/MEM', 4], [3, 'MEM/WB', 5]]);

  const load = 'lw x5, 0(x0)';
  const storeData = 'sw x5, 0(x2)';
  const store = pipeline(run(assemble([load, storeData])).trace);
  assert.equal(store.total, 6);
  assert.equal(store.bubbles, 0);
  assert.deepEqual(store.arcs[0], {
    from: 0, to: 1, reg: 5, producedStage: 'MEM', producedCycle: 4, source: 'MEM/WB', destination: 'MEM', cycle: 5,
  });
  const delayedStore = pipeline(run(assemble([load, 'addi x3, x0, 1', storeData])).trace);
  assert.deepEqual(delayedStore.arcs.map(({ source, destination, cycle }) => [source, destination, cycle]),
    [['MEM/WB', 'EX', 5]]);
  const address = pipeline(run(assemble([load, 'sw x1, 0(x5)'])).trace);
  assert.equal(address.total, 7);
  assert.equal(address.bubbles, 1);
  assert.equal(address.arcs[0].destination, 'EX');
});

test('branch predictor saturates, handles an empty stream and uses history on alternating outcomes', () => {
  const nested = patterns.nested.events;
  const oneBit = runPredictor('onebit', nested);
  const twoBit = runPredictor('twobit', nested);
  assert.deepEqual(oneBit.steps.slice(3, 6).map(item => item.correct), [true, false, false]);
  assert.equal(twoBit.steps[3].after, 3);
  assert.equal(twoBit.steps[4].after, 2);
  assert.equal(twoBit.correct, 20);
  assert.equal(oneBit.correct, 16);
  assert.equal(runPredictor('twobit', patterns.alternating.events).correct, 12);
  assert.equal(runPredictor('gshare', patterns.alternating.events).correct, 23);
  close(addedBranchCpi(0.95, 10), 0.1);
  for (const kind of Object.keys(predictors)) assert.equal(runPredictor(kind, []).accuracy, 0);
});

test('out-of-order issue and renaming shorten the trace without reordering commitment', () => {
  const stream = programs.hide.make(12);
  const result = schedule(stream, { width: 4, window: 16 });
  assert.equal(schedule(stream, { width: 4, inOrder: true }).cycles, 37);
  assert.equal(result.cycles, 14);
  assert.equal(schedule(stream, { width: 4, window: 2 }).cycles, 37);
  assert.ok(result.issued[2] < result.issued[1]);
  assert.ok(result.committed.every((cycle, index) => cycle >= result.completed[index] && (index === 0 || cycle >= result.committed[index - 1])));
  const reused = programs.reuse.make(12);
  assert.ok(schedule(reused).cycles < schedule(reused, { renaming: false }).cycles);
  assert.equal(schedule([]).cycles, 0);
});

test('cache separates compulsory, capacity and conflict misses and nests local AMAT', () => {
  const trace = traces.conflict.make();
  assert.deepEqual(cache({ trace }).counts, { hit: 0, compulsory: 2, capacity: 0, conflict: 62 });
  assert.deepEqual(cache({ trace, ways: '2' }).counts, { hit: 62, compulsory: 2, capacity: 0, conflict: 0 });
  assert.equal(cache({ trace: traces.capacity.make(), ways: 'full' }).counts.capacity, 32);
  assert.equal(cache({ trace: traces['matrix-row'].make() }).hitRate, 0.875);
  assert.equal(cache({ trace: traces['matrix-column'].make() }).hitRate, 0);
  assert.equal(cache({ trace: traces['matrix-column'].make(), ways: 'full' }).hitRate, 0.875);
  assert.equal(cache({ trace: [] }).missRate, 0);
  close(amat(1, 0.05, 42), 3.1);
  close(multilevelAmat([{ hit: 1, localMissRate: 0.05 }, { hit: 12, localMissRate: 0.2 }], 150), 3.1);
  const replacement = [0, 512, 0, 1024, 0];
  assert.equal(cache({ trace: replacement, ways: '2', policy: 'lru' }).counts.hit, 2);
  assert.equal(cache({ trace: replacement, ways: '2', policy: 'fifo' }).counts.hit, 1);
  for (const blockBytes of [16, 32, 64, 128]) for (const ways of Object.keys(associativities)) {
    const { geometry, counts } = cache({ trace, blockBytes, ways });
    assert.equal(geometry.lines * blockBytes, 512);
    assert.equal(geometry.tagBits + geometry.indexBits + geometry.offsetBits, 32);
    assert.equal(Object.values(counts).reduce((sum, count) => sum + count, 0), trace.length);
  }
});

test('roofline checks both limiting regimes, slider bounds, DRAM bandwidth and TLB reach', () => {
  assert.equal(intensityAt(0), 0.125);
  assert.equal(intensityAt(27), 64);
  assert.equal(roofline(0.25, 64, 32), 8);
  assert.equal(roofline(64, 64, 32), 64);
  assert.equal(roofline(0, 64, 32), 0);
  assert.equal(ridgePoint(64, 32), 2);
  assert.equal(bytesInFlight(32e9, 50e-9), 1600);
  const random = evaluate({ intensity: 0.25, peakGflops: 64, bandwidthGBs: 32, preset: 'random4k' });
  const huge = evaluate({ intensity: 0.25, peakGflops: 64, bandwidthGBs: 32, preset: 'huge2m' });
  const streaming = evaluate({ intensity: 0.25, peakGflops: 64, bandwidthGBs: 32, preset: 'stream4k' });
  assert.equal(random.reachBytes, 256 * 1024);
  assert.equal(huge.reachBytes, 128 * 1024 ** 2);
  assert.equal(huge.tlbMiss, 0);
  close(huge.effectiveBandwidth, 12.8);
  assert.ok(random.effectiveBandwidth < huge.effectiveBandwidth && huge.effectiveBandwidth < streaming.effectiveBandwidth);
});

test('Sv32 preserves the offset, covers fault cases and measures TLB thrash', () => {
  const noCache = runPattern('withinPage', 0);
  assert.equal(noCache.hits, 0);
  assert.equal(noCache.walkReads, 24);
  assert.equal(runPattern('thrash', 4).walkReads, 36);
  assert.equal(runPattern('thrash', 6).hits, 12);
  const huge = runPattern('thrash', 1, 'mega');
  assert.equal(huge.hits, 17);
  assert.equal(huge.walkReads, 1);
  assert.equal(huge.accesses[1].physical, 5 * 4096 * 1024 + 4096 + 16);
  assert.deepEqual(runPattern('faults', 4).accesses.map(item => item.outcome), ['walk', 'walk', 'page fault', 'protection fault', 'hit']);
});

test('MESI enforces exclusive ownership and padding avoids repeated bus traffic', () => {
  for (const { ops } of Object.values(scenarios)) for (const layout of ['same', 'padded']) {
    assert.ok(coherence(applyLayout(ops, layout)).steps.every(step => step.invariant));
  }
  assert.equal(invariantHolds([['M', 'S', 'I']]), false);
  assert.equal(coherence([]).totals.busTransactions, 0);
  const { ops } = scenarios.pingpong;
  assert.equal(coherence(ops).totals.busTransactions, 6);
  assert.equal(coherence(applyLayout(ops, 'padded')).totals.busTransactions, 2);
});

test('power, thermals, offload and Amdahl match worked examples and limiting cases', () => {
  close(amdahl(0.9, 10), 100 / 19);
  assert.equal(amdahl(0, 1000), 1);
  assert.equal(amdahl(1, 1000), 1000);
  assert.equal(amdahlLimit(1), Infinity);
  const best = staticWatts => operatingPoints.reduce((a, b) =>
    taskEnergy(4e9, a, { activity: 0.2, capacitanceNf: 12, staticWatts }).energy <
    taskEnergy(4e9, b, { activity: 0.2, capacitanceNf: 12, staticWatts }).energy ? a : b);
  assert.equal(best(2).ghz, 2);
  assert.equal(best(6).ghz, 3);
  assert.equal(sustainablePower(25, 85, 5), 12);
  assert.equal(sustainablePower(35, 85, 5), 10);
  close(junctionTemperature(25, taskEnergy(4e9, operatingPoints[2]).power, 5), 74.69);
  assert.equal(fastestWithin(12).ghz, 3);
  assert.equal(fastestWithin(sustainablePower(35, 85, 5)).ghz, 3);
  assert.equal(fastestWithin(sustainablePower(40, 85, 5)).ghz, 2);
  assert.equal(fastestWithin(0), null);
  const parameters = {
    work: 4e9, bytes: 2e9, hostRate: 50e9, acceleratorRate: 2000e9,
    linkBytesPerSecond: 16e9, accessBytesPerSecond: 500e9, launchSeconds: 20e-6,
  };
  const discrete = offload(parameters);
  assert.equal(discrete.worthwhile, false);
  close(discrete.host, 0.08);
  close(discrete.accelerator, 0.12902);
  close(discrete.copy, 0.125);
  close(offload({ ...parameters, bytes: 0.2e9 }).copy, 0.0125);
  const unified = offload({ ...parameters, unified: true, accessBytesPerSecond: 100e9 });
  assert.equal(unified.copy, 0);
  close(unified.accelerator, 0.02002);
  assert.equal(breakEvenWork({ ...parameters, bytesPerOperation: 0.5 }), Infinity);
});

test('one stored addition reads differently as signed and unsigned', () => {
  assert.deepEqual(readAddition(100, 100, true), { left: 100, right: 100, exact: 200, stored: -56, pattern: 200, carryOut: 0, wraps: true });
  assert.equal(readAddition(100, 100, false).wraps, false);
  assert.deepEqual(readAddition(200, 100, false), { left: 200, right: 100, exact: 300, stored: 44, pattern: 44, carryOut: 1, wraps: true });
  assert.equal(readAddition(-1 & 255, 1, true).wraps, false);
});

test('the clock lab reproduces the worked critical path', () => {
  const timing = clockTiming({ period: 440, paths: [160, 380] });
  assert.deepEqual(timing, { arrivals: [200, 420], deadline: 420, shortest: 440, slack: 0, late: [false, false] });
  assert.deepEqual(clockTiming({ period: 400, paths: [160, 380] }).late, [false, true]);
  assert.equal(clockTiming({ period: 440, paths: [80, 380] }).shortest, 440);
  close(gigahertz(500), 2);
});

test('a nested call returns to main only when ra is saved', () => {
  const saved = traceCalls(true).states;
  assert.equal(saved.at(-1).a0, 24);
  assert.equal(saved.at(-1).sp, saved[0].sp);
  assert.ok(saved.some(({ pc, ra }) => pc === 8 && ra === 8));
  const lost = traceCalls(false).states;
  assert.ok(lost.every(({ pc }) => pc !== 8));
  assert.equal(lost.at(-1).pc, lost.at(-1).ra);
});

test('encoded fields join to the instruction word and keep the source registers in place', () => {
  assert.equal(encodeFields({ op: 'add', rd: 3, rs1: 1, rs2: 2, imm: 0 }).word, 0x002081B3);
  assert.equal(encodeFields({ op: 'sw', rd: 0, rs1: 6, rs2: 5, imm: 8 }).word, 0x00532423);
  for (const [op, { fields }] of Object.entries(formats)) {
    const instruction = { op, rd: 3, rs1: 6, rs2: 5, imm: -8 };
    const encoded = encodeFields(instruction);
    assert.equal(parseInt(encoded.fields.map(({ bits }) => bits).join(''), 2), encoded.word);
    assert.equal(fields.find(({ name }) => name === 'rs1').high, 19);
    for (const { immediate, bits } of encoded.fields) if (immediate) immediate.forEach((bit, i) => assert.equal(Number(bits[i]), (instruction.imm >>> bit) & 1));
  }
});

test('the stage view agrees with the space-time table in every cycle', () => {
  assert.equal(runIndependent(8).total, 12);
  assert.deepEqual(stageView(runIndependent(5), 5).map(({ index }) => index), [4, 3, 2, 1, 0]);
  assert.deepEqual(stageView(runIndependent(5), 3).map(({ state }) => state), ['IF', 'ID', 'EX', 'FILLING', 'FILLING']);
  assert.equal(stageView(runWorkload('loaduse'), 5)[2].state, 'BUBBLE');
  assert.deepEqual(stageView(runWorkload('loop'), 7).slice(0, 3).map(({ state }) => state), ['FLUSH', 'FLUSH', 'FLUSH']);
  for (const workload of Object.keys(workloads)) for (const resolution of Object.keys(resolutionModes)) for (const forwarding of [false, true]) {
    const result = runWorkload(workload, { forwarding, resolution });
    for (let cycle = 1; cycle <= result.total; cycle++) {
      const active = grid(result).cells.filter(({ map }) => map.has(cycle)).length;
      const drawn = stageView(result, cycle).filter(({ index }) => index !== undefined).length;
      assert.equal(drawn, active, `${workload} ${resolution} ${forwarding} cycle ${cycle}`);
    }
  }
});

test('the predictor table and history match the states used by each step', () => {
  for (const kind of ['onebit', 'twobit', 'gshare']) for (const { events } of Object.values(patterns)) {
    const { steps } = runPredictor(kind, events);
    steps.forEach((step, i) => assert.equal(tableAfter(kind, steps.slice(0, i))[step.entry], step.before));
  }
  assert.deepEqual(historyBefore(patterns.nested.events, 5), [1, 0]);
  assert.deepEqual(historyBefore(patterns.nested.events, 0), [0, 0]);
});

test('schedule states and wait reasons explain each cycle', () => {
  const stream = programs.hide.make(12);
  const inOrder = { width: 4, window: 16, inOrder: true };
  const result = schedule(stream, inOrder);
  assert.deepEqual(stream.map((_, i) => stateAt(result, i, 6, 16)), ['running', ...Array(6).fill('waiting')]);
  assert.deepEqual(waitReason(stream, result, 1, 6, inOrder), { kind: 'value', by: 0, reg: 'r1' });
  assert.deepEqual(waitReason(stream, result, 2, 6, inOrder), { kind: 'order', by: 1 });
  const reuse = programs.reuse.make(12);
  const unnamed = { width: 4, window: 16, renaming: false };
  assert.equal(waitReason(reuse, schedule(reuse, unnamed), 2, 6, unnamed).kind, 'name');
  assert.equal(stateAt(schedule(stream, { width: 4, window: 2 }), 6, 6, 2), 'outside');
  assert.equal(dependences(programs.diamond.make()).longest, 3);
  assert.equal(schedule(programs.diamond.make(), { width: 4, window: 16 }).cycles, 3);
});

test('cache and TLB drawings hold exactly what the simulated accesses need', () => {
  for (const { make } of Object.values(traces)) for (const ways of Object.keys(associativities)) for (const policy of ['lru', 'fifo']) {
    const result = cache({ trace: make(), ways, policy });
    placements(result).forEach(({ lines, way }, i, all) => {
      const { tag, setIndex, hit, evicted } = result.records[i];
      const before = i ? all[i - 1].lines[setIndex] : lines[setIndex].map(() => null);
      assert.equal(lines[setIndex][way], tag);
      assert.equal(before.includes(tag), hit);
      if (!hit) assert.equal(before[way], evicted);
    });
  }
  const favourite = policy => cache({ trace: traces.favourite.make(), ways: '2', policy }).hitRate;
  assert.ok(favourite('lru') > favourite('fifo'));
  for (const capacity of [1, 4, 8]) for (const pattern of ['thrash', 'faults', 'withinPage']) {
    const result = runPattern(pattern, capacity);
    tlbSlots(result, capacity).forEach(({ slots }, i, all) => {
      const { vpn1, vpn0, tlbHit } = result.accesses[i];
      assert.equal(i > 0 && all[i - 1].slots.includes(vpn1 * 1024 + vpn0), tlbHit);
      assert.equal(slots.length, capacity);
    });
  }
  assert.equal(tlbSlots(runPattern('thrash', 4), 4)[6].evicted, 2);
});

test('DRAM requests and TLB reach follow the stated times', () => {
  assert.deepEqual(rowRequests('stream4k').map(({ ns }) => ns), [20, 20, 20, 20, 90, 20, 20, 20]);
  assert.ok(rowRequests('random4k').every(({ ns }) => ns === 90));
  assert.ok(rowRequests('huge2m').every(({ ns }) => ns === 50));
  for (const [id, { pageBytes, pattern }] of Object.entries(presets)) assert.deepEqual(missFractions(id), missFractions({ pageBytes, pattern }));
});

test('coherence words keep every write, and memory lags behind a modified copy', () => {
  for (const { ops } of Object.values(scenarios)) for (const layout of ['same', 'padded']) {
    const trace = applyLayout(ops, layout);
    const result = coherence(trace);
    const counts = new Map();
    wordTrace(trace, result).forEach(({ copies, memory, cancelled, writeback }, i) => {
      const { core, kind, line, word } = trace[i];
      const key = `${line} ${word}`;
      if (kind === 'write') counts.set(key, (counts.get(key) ?? 0) + 1);
      assert.equal(copies[line][core][word], [42, 7][word] + (counts.get(key) ?? 0));
      for (const index of cancelled) assert.equal(copies[line][index], null);
      copies.forEach((row, l) => row.forEach((copy, c) => {
        assert.equal(copy === null, result.steps[i].states[l][c] === 'I');
        if (copy && result.steps[i].states[l][c] !== 'M') assert.deepEqual(copy, memory[l]);
      }));
      if (writeback !== null) assert.notEqual(writeback, core);
    });
  }
});

test('two increments are lost only when both cores load before either stores', () => {
  assert.deepEqual([0, 1, 2, 3].map(delay => race({ method: 'plain', delay }).counter), [43, 43, 44, 44]);
  for (const delay of [0, 1, 2, 3]) assert.equal(race({ method: 'retry', delay }).counter, 44);
  assert.equal(race({ method: 'retry' }).steps.filter(({ failed }) => failed).length, 1);
  assert.equal(race({ method: 'atomic' }).steps.length, 2);
});

test('vector rows, tails and masks add every needed value once', () => {
  assert.equal(vectorise({ elements: 1003, lanes: 8 }).issued, 126);
  assert.equal(vectorise({ elements: 1003, lanes: 8, tail: 'scalar' }).issued, 128);
  assert.equal(vectorise({ elements: 35, lanes: 8 }).speedup, 7);
  assert.equal(vectorise({ elements: 32, lanes: 8, every: 2 }).laneUse, 0.5);
  for (const elements of [1, 7, 16, 35]) for (const lanes of [4, 8, 16]) for (const tail of ['mask', 'scalar']) for (const every of [1, 2]) {
    const { rows, scalar, useful } = vectorise({ elements, lanes, tail, every });
    assert.equal(rows.flatMap(({ cells }) => cells).filter(cell => cell === 'work').length + scalar.length, useful);
    assert.equal(useful, Math.ceil(elements / every));
  }
});

test('divergence and warp switching reproduce the GPU lesson', () => {
  const mixed = { share: 16, lengthA: 12, lengthB: 8 };
  assert.deepEqual([divergence(mixed).steps, divergence(mixed).laneUse], [40, 0.5]);
  assert.deepEqual([divergence({ ...mixed, sorted: true }).steps, divergence({ ...mixed, sorted: true }).laneUse], [20, 1]);
  assert.equal(divergence({ ...mixed, share: 0 }).laneUse, 1);
  assert.equal(warpsNeeded(400, 20), 21);
  close(busyShare({ warps: 8, work: 20, latency: 400 }), 8 / 21);
  const spans = warpTimeline({ warps: 8, work: 20, latency: 400, until: 840 });
  close(spans.reduce((sum, { start, end }) => sum + end - start, 0) / 840, 8 / 21);
  assert.ok(spans.every(({ start }, i) => i === 0 || start >= spans[i - 1].end));
});

test('the platform screen agrees with the worked decision and its reversal', () => {
  const ceilings = intensity => screenPlatforms(intensity, 135).map(({ ceiling }) => ceiling);
  assert.deepEqual(ceilings(12), [120, 144, 60]);
  assert.deepEqual(ceilings(4), [100, 48, 60]);
  assert.deepEqual(screenPlatforms(12, 135).map(({ passes }) => passes), [false, true, false]);
});
