import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { indexCatalog } from '../src/catalog/manifest.js';
import { catalog } from '../src/courses.js';
import os from '../src/courses/os/course.js';
import { fileStep, initialFiles, linkCounts } from '../src/courses/os/labs/inodeModel.js';
import { accessMemory, effectiveAccessTime, initialMemory, parseAddress } from '../src/courses/os/labs/memoryModel.js';
import { initialTree, processStep } from '../src/courses/os/labs/processModel.js';
import { earliestEligible, simulateSchedule, workloads } from '../src/courses/os/labs/schedulerModel.js';

test('OS assessment, lab and preparation routes match the course plan and preflight', () => {
  const course = indexCatalog([os]).coursesById.get('os');
  const plan = readFileSync(new URL('../docs/linux-operating-systems-course-plan.md', import.meta.url), 'utf8');
  const units = course.curriculum.flatMap(group => group.units);
  const labLessons = course.lessons.filter(lesson => lesson.lab);
  assert.equal(course.curriculum.length, 3);
  assert.equal(units.length, 7);
  assert.equal(course.lessons.length, 18);
  assert.equal(labLessons.length, 5);
  assert.equal(new Set(labLessons.map(lesson => lesson.lab)).size, 4);
  assert.equal(course.assessments.size, 26);
  for (const unit of units) assert.ok(unit.assessment.task && unit.assessment.criteria.length >= 2);
  for (const lesson of course.lessons) {
    assert.ok(plan.includes(`\`${lesson.id}\``));
    assert.ok(lesson.sources.every(source => source.url.startsWith('https://')));
    assert.equal(lesson.knowledgeCheck.questions.length, 2);
  }
  for (const [courseId, lessonId] of [
    ['containerization', 'kernel-isolation'],
    ['security-plus', 'objective-4-5'],
    ['computer-networking', 'socket-programming'],
    ['concurrency-parallel-programming', 'conc-threads-virtual-coroutines'],
    ['devsecops-ci-cd', 'restricted-delivery'],
  ]) {
    assert.ok(plan.includes(`\`${courseId}\` | \`${lessonId}\``));
    assert.ok(catalog.coursesById.get(courseId).lessonsById.has(lessonId));
  }
});

test('fork and exec preserve distinct identity rules and wait reaps only an exited child', () => {
  const original = initialTree();
  for (const action of ['fork', 'exec', 'exit', 'wait']) {
    const blocked = processStep(original, 3, action);
    assert.equal(blocked.processes, original.processes);
    assert.match(blocked.message, /Wake the sleeping process/);
  }
  assert.equal(processStep(original, 3, 'terminate').processes[2].state, 'Z');
  let tree = processStep(original, 2, 'fork');
  assert.deepEqual(tree.processes.at(-1), { pid: 4, parent: 2, image: 'gateway', state: 'R' });
  assert.equal(original.processes.length, 3);
  tree = processStep(tree, 4, 'exec');
  assert.deepEqual(tree.processes.at(-1), { pid: 4, parent: 2, image: 'spool-check', state: 'R' });
  tree = processStep(tree, 4, 'exit');
  assert.equal(tree.processes.at(-1).state, 'Z');
  assert.deepEqual(processStep(tree, 1, 'wait').processes, tree.processes);
  tree = processStep(tree, 2, 'wait');
  assert.deepEqual(tree.processes, original.processes);
});

test('exit reparents living children to init and forced termination still leaves status', () => {
  let tree = processStep(initialTree(), 2, 'terminate');
  assert.deepEqual(tree.processes.at(-1), { pid: 3, parent: 1, image: 'decoder', state: 'S' });
  assert.equal(tree.processes[1].state, 'Z');
  assert.deepEqual(processStep(tree, 2, 'fork').processes, tree.processes);
  tree = processStep(processStep(tree, 1, 'wake'), 1, 'wait');
  assert.deepEqual(tree.processes.map(process => process.pid), [1, 3]);
  assert.equal(processStep(tree, 3, 'wake').processes[1].state, 'R');
});

const config = { quantum: 2, switchCost: 0, computeWeight: 1 };

test('FIFO exposes a convoy and both preemptive policies improve poll response', () => {
  const fifo = simulateSchedule(workloads.mixed, { ...config, policy: 'fifo' });
  const rr = simulateSchedule(workloads.mixed, { ...config, policy: 'rr' });
  const fair = simulateSchedule(workloads.mixed, { ...config, policy: 'eevdf' });
  assert.deepEqual(fifo.metrics[1], { name: 'Poll', response: 7, turnaround: 12, switchIns: 2 });
  assert.deepEqual(rr.metrics[1], { name: 'Poll', response: 1, turnaround: 9, switchIns: 2 });
  assert.equal(fair.metrics[1].response, 1);
  for (const result of [fifo, rr, fair]) {
    assert.equal(result.elapsed, 13);
    assert.equal(result.metrics.reduce((sum, task) => sum + task.switchIns, 0), result.switches);
    for (const task of workloads.mixed) {
      const duration = result.timeline.filter(interval => interval.label === task.name)
        .reduce((sum, { start, end }) => sum + end - start, 0);
      assert.equal(duration, task.bursts.filter((_, index) => index % 2 === 0).reduce((a, b) => a + b, 0));
    }
  }
});

test('the fair selector ignores ineligible deadlines and respects the weight control', () => {
  const tasks = [
    { order: 0, lag: -1, deadline: 2 },
    { order: 1, lag: 0, deadline: 5 },
    { order: 2, lag: 1, deadline: 4 },
  ];
  assert.equal(earliestEligible(tasks), tasks[2]);
  const equal = simulateSchedule(workloads.simultaneous, { ...config, policy: 'eevdf' });
  const weighted = simulateSchedule(workloads.simultaneous, { ...config, policy: 'eevdf', computeWeight: 4 });
  assert.equal(equal.timeline[0].label, 'Poll');
  assert.equal(weighted.timeline[0].label, 'Compute');
  assert.equal(equal.elapsed, weighted.elapsed);
});

test('switch cost delays dispatch and idle intervals do not charge switches', () => {
  const scheduled = simulateSchedule(workloads.mixed, { ...config, policy: 'rr', switchCost: 1 });
  assert.deepEqual(scheduled.timeline.slice(0, 3), [
    { label: 'Compute', start: 0, end: 2 },
    { label: 'Switch', start: 2, end: 3 },
    { label: 'Poll', start: 3, end: 4 },
  ]);
  assert.equal(scheduled.metrics[1].response, 2);
  assert.equal(scheduled.switchTime, scheduled.switches);
  const idle = simulateSchedule([{ name: 'Poll', arrival: 2, bursts: [1, 3, 2] }], { ...config, policy: 'rr', switchCost: 2 });
  assert.deepEqual(idle.timeline.map(interval => interval.label), ['Idle', 'Poll', 'Idle', 'Poll']);
  assert.deepEqual(idle.metrics[0], { name: 'Poll', response: 0, turnaround: 6, switchIns: 0 });
  assert.equal(idle.switches, 0);
});

test('paging splits 16-bit addresses and refreshes a cached translation across CoW', () => {
  const address = parseAddress('0x3abc');
  const parent = initialMemory(true);
  const read = accessMemory(parent, address);
  assert.deepEqual(read.last, { vpn: 3, offset: 0xabc, physical: 0x7abc, hit: false, fault: 'None' });
  const write = accessMemory(read, address, true);
  assert.deepEqual(write.last, { vpn: 3, offset: 0xabc, physical: 0x9abc, hit: true, fault: 'Minor · copy-on-write' });
  assert.equal(write.parent[3], 7);
  assert.deepEqual(write.pages[3], { frame: 9, kind: 'anonymous', dirty: true, cow: false });
  assert.equal(accessMemory(write, address, true).last.fault, 'None');
  assert.equal(parent.pages[3].frame, 7);
});

test('paging distinguishes invalid inputs, page-ins, LRU misses and serial EMAT bounds', () => {
  let memory = initialMemory();
  assert.equal(parseAddress('12345'), null);
  assert.match(accessMemory(memory, 0xffff).last.error, /unmapped/);
  assert.match(accessMemory(memory, null).last.error, /hexadecimal/);
  for (const address of [0, 0x1000, 0x2000, 0x3000, 0]) memory = accessMemory(memory, address);
  assert.deepEqual(memory.tlb, [0, 3, 2, 1]);
  assert.equal(memory.hits, 1);
  memory = accessMemory(memory, 0x4000);
  assert.equal(memory.last.fault, 'Minor · demand-zero');
  assert.deepEqual(memory.tlb, [4, 0, 3, 2]);
  assert.equal(accessMemory(memory, 0x1000).last.hit, false);
  const loaded = accessMemory(memory, 0x5000);
  assert.equal(loaded.last.fault, 'Major · file read');
  assert.equal(accessMemory(loaded, 0x5030).last.fault, 'None');
  assert.equal(effectiveAccessTime(0.95, 1), 106);
  assert.equal(effectiveAccessTime(1, 4), 101);
  assert.equal(effectiveAccessTime(0, 4), 501);
});

test('hard links and dup hold different references until the last close', () => {
  let files = fileStep(initialFiles(), 'hard', { name: 'copy', target: 'spool' });
  files = fileStep(files, 'open', { name: 'spool' });
  files = fileStep(files, 'dup', { fd: 3 });
  assert.deepEqual(files.descriptors, { 3: 1, 4: 1 });
  assert.deepEqual(linkCounts(files, 1), { names: 2, opens: 1 });
  files = fileStep(files, 'unlink', { name: 'spool' });
  assert.deepEqual(linkCounts(files, 1), { names: 1, opens: 1 });
  files = fileStep(files, 'unlink', { name: 'copy' });
  assert.deepEqual(linkCounts(files, 1), { names: 0, opens: 1 });
  assert.equal(files.inodes[1].bytes, 4096);
  files = fileStep(files, 'close', { fd: 3 });
  assert.deepEqual(files.descriptors, { 4: 1 });
  assert.equal(files.inodes[1].bytes, 4096);
  files = fileStep(files, 'close', { fd: 4 });
  assert.deepEqual(files.inodes, {});
});

test('independent opens get separate descriptions and symlinks can become dangling', () => {
  let files = fileStep(initialFiles(), 'symbolic', { name: 'pointer', target: 'spool' });
  assert.notEqual(files.names.pointer, files.names.spool);
  files = fileStep(files, 'open', { name: 'spool' });
  files = fileStep(files, 'open', { name: 'pointer' });
  assert.deepEqual(files.descriptions, { 1: 1, 2: 1 });
  files = fileStep(files, 'unlink', { name: 'spool' });
  assert.match(fileStep(files, 'open', { name: 'pointer' }).message, /dangling/);
  assert.equal(files.inodes[files.names.pointer].target, 'spool');
  files = fileStep(files, 'touch', { name: 'spool' });
  files = fileStep(files, 'open', { name: 'pointer' });
  assert.equal(files.descriptions[3], files.names.spool);
  assert.notEqual(files.descriptions[3], files.descriptions[1]);
});
