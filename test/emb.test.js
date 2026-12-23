import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { indexCatalog } from '../src/catalog/manifest.js';
import { catalog } from '../src/courses.js';
import emb from '../src/courses/emb/course.js';
import { diagrams } from '../src/courses/emb/content/diagrams.js';
import { arbitrate } from '../src/courses/emb/labs/can-model.js';
import { halfBuffers } from '../src/courses/emb/labs/dma-model.js';
import { energyBudget } from '../src/courses/emb/labs/energy-model.js';
import { gpioPwm, quantize } from '../src/courses/emb/labs/gpio-model.js';
import { simulateInterrupts } from '../src/courses/emb/labs/interrupt-model.js';
import { lockTrace } from '../src/courses/emb/labs/lock-model.js';
import { clearingWrites, writeRegister } from '../src/courses/emb/labs/register-model.js';
import { serialFrame } from '../src/courses/emb/labs/serial-model.js';
import { analyseTasks, scheduleTasks, schedulerPresets } from '../src/courses/emb/labs/scheduler-model.js';
import { watchdogRun } from '../src/courses/emb/labs/watchdog-model.js';

const plan = readFileSync(new URL('../docs/embedded-real-time-systems-course-plan.md', import.meta.url), 'utf8');
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-10);

test('emb publishes the preflight syllabus in prerequisite order with complete assessment and lab routes', () => {
  const [course] = indexCatalog([emb]).courses;
  assert.deepEqual(course.lessons.map(lesson => lesson.id), [
    'emb-architecture-mcu-mpu',
    'emb-cpu-registers-mmio',
    'emb-memory-flash-ram-nvm',
    'emb-gpio-adc-dac',
    'emb-timers-counters-pwm',
    'emb-interrupts-polling-latency',
    'emb-dma-zero-copy',
    'emb-buses-uart-spi-i2c',
    'emb-can-bus-sensors-actuators',
    'emb-bare-metal-firmware-arch',
    'emb-rtos-real-time-taxonomy',
    'emb-scheduling-rm-edf',
    'emb-wcet-schedulability',
    'emb-priority-inversion-jitter',
    'emb-watchdogs-fault-safety',
    'emb-power-low-power-modes',
    'emb-hil-sil-debugging',
    'emb-embedded-linux',
  ]);
  assert.equal(course.curriculum.length, 3);
  const units = course.curriculum.flatMap(group => group.units);
  assert.equal(units.length, 7);
  for (const unit of units) {
    assert.equal(unit.assessment.questions.length, 2);
    assert.ok(unit.assessment.task && unit.assessment.criteria.length >= 3);
    for (const { lessonId } of unit.assessment.questions) {
      assert.ok(unit.lessons.some(lesson => lesson.id === lessonId), lessonId);
    }
  }

  const labUses = {};
  for (const lesson of course.lessons) {
    assert.equal(lesson.knowledgeCheck.questions.length, 2, lesson.id);
    assert.ok(lesson.questions.length >= 2, lesson.id);
    assert.ok(lesson.examples.length && lesson.concepts.length >= 3, lesson.id);
    assert.ok(lesson.sources.every(({ url }) => url.startsWith('https://')), lesson.id);
    if (lesson.lab) {
      assert.ok(lesson.labPrompt && lesson.labModelNote, lesson.id);
      labUses[lesson.lab] = (labUses[lesson.lab] ?? 0) + 1;
    }
  }
  assert.deepEqual(labUses, {
    'register-write': 1, 'pin-and-adc': 1, 'timer-pwm': 1, 'interrupt-latency': 1, 'dma-halves': 1, 'serial-bus': 1,
    'can-arbitration': 1, 'real-time-scheduler': 2, 'priority-inversion': 1, 'watchdog-window': 1, 'energy-budget': 1,
  });
  assert.equal(course.assessments.size, 26);
  assert.equal(course.capstone.criteria.length, 6);
});

test('emb places every captioned figure beside a concept that exists', () => {
  const [course] = indexCatalog([emb]).courses;
  const used = [];
  for (const lesson of course.lessons) {
    const titles = lesson.concepts.map(concept => concept.title);
    assert.ok(lesson.intuition && titles.includes(lesson.figureAfter), lesson.id);
    used.push(lesson.id);
    for (const [title, ids] of Object.entries(lesson.conceptFigures ?? {})) {
      assert.ok(titles.includes(title), title);
      used.push(...[ids].flat());
    }
  }
  assert.deepEqual(used.toSorted(), Object.keys(diagrams).toSorted());
});

test('emb documents five live preparation routes for registry integration', () => {
  const routes = [
    ['guidance-navigation-control', 'sampled-control'],
    ['concurrency-parallel-programming', 'conc-mutual-exclusion-primitives'],
    ['computer-networking', 'latency-and-capacity'],
    ['systems-engineering', 'interface-contracts'],
    ['digital-signal-processing', 'sampling-and-aliasing'],
  ];
  for (const [course, lesson] of routes) {
    assert.ok(plan.includes(course + '/' + lesson));
    assert.ok(catalog.coursesById.get(course)?.lessonsById.has(lesson));
  }
});

test('LAB-EMB-01 ADC follows the endpoint floor convention and reports signed error', () => {
  const reference = 3.3;
  assert.equal(quantize(2.30, 10).code, 713);
  close(quantize(2.30, 10).errorVolts, 0);
  for (const bits of [8, 10, 12]) {
    const max = 2 ** bits - 1;
    const half = quantize(1.65, bits);
    assert.equal(quantize(0, bits).code, 0);
    assert.equal(quantize(reference, bits).code, max);
    assert.equal(half.code, (max - 1) / 2);
    close(half.stepVolts, reference / max);
    close(half.errorVolts, -half.stepVolts / 2);
  }
});

test('LAB-EMB-01 separates pin direction, output latch and PWM saturation', () => {
  const input = { modeBit: false, outputBit: true, periodTicks: 50, compareTicks: 25 };
  const square = gpioPwm(input);
  assert.equal(square.ledOn, false);
  assert.equal(square.duty, 0.5);
  assert.deepEqual(square.points, [[0, 1], [25, 1], [25, 0], [50, 0], [50, 1], [75, 1], [75, 0], [100, 0]]);
  const high = gpioPwm({ ...input, modeBit: true, compareTicks: 100 });
  assert.equal(high.ledOn, true);
  assert.equal(high.duty, 1);
  assert.deepEqual(high.points, [[0, 1], [100, 1]]);
  assert.deepEqual(gpioPwm({ ...input, compareTicks: 0 }).points, [[0, 0], [100, 0]]);
});

test('LAB-EMB-02 charges entry latency and accounts for nested handler completion', () => {
  const { pulses, spans } = simulateInterrupts();
  assert.deepEqual(pulses.map(pulse => [pulse.firstService, pulse.latency, pulse.complete]),
    [[32, 12, 100], [52, 12, 80]]);
  assert.deepEqual(spans.slice(1, 6), [
    { start: 20, end: 32, state: 'Entry 1' },
    { start: 32, end: 40, state: 'Service 1' },
    { start: 40, end: 52, state: 'Entry 2' },
    { start: 52, end: 80, state: 'Service 2' },
    { start: 80, end: 100, state: 'Service 1' },
  ]);
  const equal = simulateInterrupts({ priorities: [3, 3] }).pulses;
  assert.deepEqual(equal.map(pulse => pulse.firstService), [32, 72]);
  const duringEntry = simulateInterrupts({ arrivals: [20, 25] }).pulses;
  assert.deepEqual(duringEntry.map(pulse => pulse.firstService), [72, 44]);
});

test('LAB-EMB-02 polls an unlatched pulse only within its high interval', () => {
  assert.deepEqual(simulateInterrupts({ mode: 'polling' }).pulses.map(pulse => pulse.latency), [null, null]);
  assert.deepEqual(simulateInterrupts({ mode: 'polling', pollCycles: 24 }).pulses.map(pulse => pulse.latency), [4, null]);
  assert.deepEqual(simulateInterrupts({ mode: 'polling', pollCycles: 28 }).pulses.map(pulse => pulse.latency), [null, null]);
});

function levelAt({ edges }, instant) {
  return edges.findLast(([time]) => time <= instant)[1];
}

test('LAB-EMB-03 UART frames 8N1 and keeps LSB-first order visible with a non-palindromic byte', () => {
  const frame = serialFrame({ byte: 0x96, baud: 9600 });
  assert.deepEqual(frame.samples.map(sample => sample.value), [0, 0, 1, 1, 0, 1, 0, 0, 1, 1]);
  close(frame.frameTime, 10e6 / 9600);
  assert.ok(frame.samples.every(sample => levelAt(frame.lines[0], sample.time) === sample.value));
  assert.deepEqual(frame.lines[1].edges, [[0, 1]]);
});

test('LAB-EMB-03 SPI supports all four polarity/phase modes and MSB-first bits', () => {
  for (const cpol of [0, 1]) {
    for (const cpha of [0, 1]) {
      const { lines: [cs, clock, mosi], samples } = serialFrame({ protocol: 'SPI', byte: 0x96, cpol, cpha });
      assert.equal(levelAt(clock, 0), cpol);
      assert.deepEqual(samples.map(sample => sample.value), [1, 0, 0, 1, 0, 1, 1, 0]);
      for (const sample of samples) {
        assert.equal(levelAt(cs, sample.time), 0);
        assert.equal(levelAt(clock, sample.time), cpha ? cpol : 1 - cpol);
        assert.equal(levelAt(mosi, sample.time), sample.value);
      }
      assert.equal(levelAt(cs, 9.5), 1);
    }
  }
});

test('LAB-EMB-03 I²C START, STOP and ninth-clock NACK preserve wire direction and device ownership', () => {
  for (const acknowledge of ['ack', 'address-nack', 'data-nack']) {
    const frame = serialFrame({ protocol: 'I²C', address: 0x48, byte: 0x96, acknowledge });
    const [clock, data] = frame.lines;
    assert.ok(frame.stop - clock.edges.at(-1)[0] >= 4);
    assert.equal(levelAt(clock, frame.start), 1);
    assert.equal(levelAt(data, frame.start - 0.01), 1);
    assert.equal(levelAt(data, frame.start), 0);
    assert.equal(levelAt(clock, frame.stop), 1);
    assert.equal(levelAt(data, frame.stop - 0.01), 0);
    assert.equal(levelAt(data, frame.stop), 1);
    assert.deepEqual(frame.samples.slice(0, 8).map(sample => sample.value), [1, 0, 0, 1, 0, 0, 0, 0]);
    const addressNack = acknowledge === 'address-nack';
    assert.equal(frame.samples.length, addressNack ? 9 : 18);
    assert.equal(frame.samples[8].value, Number(addressNack));
    assert.equal(frame.samples.at(-1).value, Number(acknowledge !== 'ack'));
    assert.ok(frame.samples.every(({ time, value }) => levelAt(clock, time) === 1 && levelAt(data, time) === value));
  }
});

test('LAB-EMB-04 distinguishes the sufficient RM bound from exact RM response analysis', () => {
  const pairs = schedulerPresets['rta-pass'];
  const analysis = analyseTasks(pairs);
  close(analysis.utilisation, 47 / 60);
  close(analysis.rmBound, 3 * (2 ** (1 / 3) - 1));
  assert.equal(analysis.rmPass, false);
  assert.equal(analysis.edfPass, true);
  assert.deepEqual(analysis.responses.map(response => response.value), [1, 3, 6]);
  assert.deepEqual(analysis.responses[2].iterations, [2, 5, 6]);
  assert.ok(analysis.responses.every(response => response.meets));
  assert.deepEqual(scheduleTasks(pairs, 'RM', 60).misses, []);
  const worked = analyseTasks(schedulerPresets['proof-example']);
  close(worked.utilisation, 0.82);
  assert.deepEqual(worked.responses.map(response => response.value), [2, 3, 18]);
});

test('LAB-EMB-04 shows a deadline miss under RM but not EDF at the policy split', () => {
  const pairs = schedulerPresets['policy-split'];
  const analysis = analyseTasks(pairs);
  close(analysis.utilisation, 34 / 35);
  assert.deepEqual(analysis.responses[1].iterations, [4, 6, 8]);
  assert.equal(analysis.responses[1].meets, false);
  assert.equal(analysis.edfPass, true);
  assert.deepEqual(scheduleTasks(pairs, 'RM', 7).misses, [{ task: 'B', release: 0, time: 7, remaining: 1 }]);
  const edf = scheduleTasks(pairs, 'EDF', 35);
  assert.deepEqual(edf.misses, []);
  assert.equal(edf.spans.find(({ start, end }) => start <= 5 && end > 5).state, 'B');
});

test('LAB-EMB-04 uses inclusive completion deadlines and handles overload and period ties', () => {
  const pairs = [[1, 3], [2, 3]];
  const analysis = analyseTasks(pairs);
  assert.equal(analysis.edfPass, true);
  assert.deepEqual(analysis.responses.map(({ task, value }) => [task, value]), [['A', 1], ['B', 3]]);
  assert.deepEqual(scheduleTasks(pairs, 'EDF', 3).misses, []);
  assert.equal(analyseTasks([[1, 2], [2, 3]]).edfPass, false);
  assert.equal(analyseTasks([[3, 2], [1, 3]]).responses[0].meets, false);
});

test('emb teaches register bits, circuit paths, aliasing samples and release counts before their rules', () => {
  const [course] = indexCatalog([emb]).courses;
  const text = id => {
    const lesson = course.lessonsById.get(id);
    return { lesson, concepts: lesson.concepts.map(concept => concept.text), titles: lesson.concepts.map(concept => concept.title) };
  };

  const registers = text('emb-cpu-registers-mmio');
  assert.equal(registers.titles[0], 'Read an 8-bit register as a row of bits');
  assert.equal(registers.titles[1], 'Compare an ordinary register with a write-one-to-clear register');
  // The tabulated results follow the C statements in the lesson.
  let reg = 0xA5;
  reg |= 1 << 3; assert.equal(reg, 0xAD);
  reg &= ~(1 << 0) & 0xFF; assert.equal(reg, 0xAC);
  reg ^= 1 << 7; assert.equal(reg, 0x2C);
  assert.equal((reg >> 2) & 1, 1);
  reg = (reg & ~(3 << 4) & 0xFF) | (1 << 4); assert.equal(reg, 0x1C);
  for (const hex of ['0xAD', '0xAC', '0x2C', '0x1C']) assert.ok(registers.concepts[0].includes(hex), hex);
  assert.ok(registers.concepts[0].includes('volatile') && registers.concepts[0].includes('1u << 3'));
  const pending = 0b00001100;
  assert.equal(pending & ~(1 << 2), 0b00001000);
  assert.equal(pending & ~pending, 0);
  assert.ok(registers.concepts[1].includes('| 0000 1000, read then AND with the flipped mask | 0000 1000: only bit 2 cleared | 0000 0100:'));
  assert.equal((0x5A & ~(0b111 << 1) | (1 << 7)) & 0xFF, 0xD0);

  const gpio = text('emb-gpio-adc-dac');
  assert.deepEqual(gpio.titles.slice(0, 3), [
    'Follow the current for each switch state', 'Establish an electrical default', 'Walk one voltage to a code',
  ]);
  close(3.3 / 10e3, 0.33e-3);
  assert.equal(quantize(1.65, 12).code, 2047);
  assert.equal(Math.floor(1.0 / 3.3 * 4095), 1240);
  assert.ok(gpio.titles.indexOf('Watch two tones give the same samples') < gpio.titles.indexOf('Preserve band and reconstruct output'));
  for (let n = 0; n <= 5; n++) {
    close(Math.cos(2 * Math.PI * 40 * n * 0.02), Math.cos(2 * Math.PI * 10 * n * 0.02));
  }
  for (const url of ['current-resistance-power', 'capacitors-inductors', 'sampling-and-aliasing']) {
    const link = [...gpio.concepts.join('\n').matchAll(/#course\/([a-z-]+)\/([a-z-]+)/g)].find(match => match[2] === url);
    assert.ok(link && catalog.coursesById.get(link[1])?.lessonsById.has(url), url);
  }

  const wcet = text('emb-wcet-schedulability');
  assert.ok(wcet.concepts[0].indexOf('Worst-case execution time (WCET)') > wcet.concepts[0].indexOf('160 µs'));
  assert.equal(wcet.lesson.examples.length, 2);
  const released = (window, period) => Math.ceil(window / period);
  let window = 8;
  const iterates = [window];
  for (;;) {
    const next = 8 + released(window, 5) * 2 + released(window, 10) * 1;
    if (next === window) break;
    window = next;
    iterates.push(window);
  }
  assert.deepEqual(iterates, [8, 13, 16, 18]);
  for (const row of ['| 8 |', '| 13 |', '| 16 |', '| 18 |']) assert.ok(wcet.lesson.examples[0].text.includes(row), row);
  assert.ok(wcet.lesson.examples[0].text.includes('4 releases x 2 ms = 8 ms'));
  assert.ok(emb.overview.prerequisites.some(item => item.label.includes('applied timing analysis')));
});

test('the register lab clears one flag only with the write that suits the register', () => {
  const flags = 0b1100;
  const after = (write, clearsOnOne) => writeRegister({ flags, written: clearingWrites[write](flags, 0b0100), clearsOnOne });
  assert.deepEqual(['mask', 'and', 'or'].map(write => after(write, true)), [0b1000, 0b0100, 0b0000]);
  assert.deepEqual(['mask', 'and', 'or'].map(write => after(write, false)), [0b0100, 0b1000, 0b1100]);
});

test('the DMA lab matches the lesson and counts samples replaced before the CPU finishes', () => {
  const run = halfBuffers({ samples: 256, delay: 0, horizon: 12 });
  close(run.fill, 2.56);
  close(run.work, 2.1);
  close(run.spare, 0.46);
  assert.equal(run.overwritten, 0);
  const late = halfBuffers({ samples: 256, delay: 0.6, horizon: 12 });
  close(late.spare, -0.14);
  assert.equal(late.overwritten, 14);
  close(late.reads[0].to - late.reads[0].reuse, 0.14);
  assert.equal(halfBuffers({ samples: 512, delay: 0.6, horizon: 12 }).overwritten, 0);
  assert.equal(halfBuffers({ samples: 128, delay: 2, horizon: 12 }).overwritten, 128);
});

test('CAN arbitration stops the sender of the first recessive bit that is overruled', () => {
  const { bits, decidedAt, winner } = arbitrate([0x120, 0x160]);
  assert.equal(decidedAt, 6);
  assert.equal(winner, 0);
  assert.equal(parseInt(bits.map(({ bus }) => bus).join(''), 2), 0x120);
  assert.deepEqual(bits.slice(5).map(({ sent }) => sent[1]), Array(6).fill(null));
  assert.equal(arbitrate([0x7F0, 0x010]).winner, 1);
  assert.deepEqual([arbitrate([0x100, 0x100]).winner, arbitrate([0x100, 0x100]).decidedAt], [null, null]);
});

test('priority inheritance takes the filter out of the sampler’s wait', () => {
  assert.equal(lockTrace({ filterMs: 4, holdMs: 3, inheritance: false }).wait, 7);
  assert.equal(lockTrace({ filterMs: 4, holdMs: 3, inheritance: true }).wait, 3);
  assert.equal(lockTrace({ filterMs: 10, holdMs: 3, inheritance: true }).wait, 3);
  const { spans, end } = lockTrace({ filterMs: 4, holdMs: 3, inheritance: true });
  assert.deepEqual(spans.map(({ task, from, to }) => [task, from, to]), [['Logger', 0, 1], ['Logger', 1, 4], ['Sampler', 4, 5], ['Filter', 5, 9]]);
  assert.equal(end, 9);
});

test('the watchdog notices a fault only when the refresh depends on progress', () => {
  assert.deepEqual(watchdogRun({}), { refreshes: [90, 180, 270, 360], reset: null });
  assert.equal(watchdogRun({ fault: 'valve' }).reset, null);
  assert.deepEqual(watchdogRun({ fault: 'valve', refresher: 'supervisor' }).reset, { at: 120, reason: 'late' });
  assert.deepEqual(watchdogRun({ fault: 'runaway' }).reset, { at: 20, reason: 'early' });
  assert.equal(watchdogRun({ fault: 'runaway', windowed: false }).reset, null);
  assert.equal(watchdogRun({ every: 70 }).reset, null);
  assert.equal(watchdogRun({ every: 120 }).reset, null);
  assert.deepEqual(watchdogRun({ every: 130 }).reset, { at: 120, reason: 'late' });
});

test('the energy lab reproduces the five-year budget in the lesson', () => {
  const budget = energyBudget({ sleepMicroamps: 10, interval: 60, radioSeconds: 0.2, batteryAh: 12 });
  close(budget.average, 229.95);
  assert.equal(budget.needAh.toFixed(2), '10.08');
  assert.ok(budget.years > 5);
  assert.ok(energyBudget({ sleepMicroamps: 200, interval: 60, radioSeconds: 0.2, batteryAh: 12 }).years < 5);
});
