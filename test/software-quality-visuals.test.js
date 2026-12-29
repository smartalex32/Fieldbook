import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import katex from 'katex';
import { courses } from '../src/courses.js';
import * as modern from '../src/courses/software-modernization/labs/models.js';
import * as quality from '../src/courses/software-testing-quality-engineering/labs/models.js';
import * as ux from '../src/courses/human-computer-interaction/labs/models.js';

const rebuilt = ['human-computer-interaction', 'software-modernization', 'software-testing-quality-engineering'];

for (const id of rebuilt) {
  test(`${id} places every captioned drawing once beside an existing concept`, async () => {
    const { diagrams } = await import(`../src/courses/${id}/content/diagrams.js`);
    const course = courses.find(candidate => candidate.id === id);
    const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
    const folder = new URL(`../src/courses/${id}/figures/`, import.meta.url);
    const source = readdirSync(folder).map(file => readFileSync(new URL(file, folder), 'utf8')).join('\n');
    const placed = [];
    for (const lesson of lessons) {
      const titles = lesson.concepts.map(concept => concept.title);
      if (lesson.figureAfter) {
        assert.ok(titles.includes(lesson.figureAfter), `${lesson.id} places its main drawing after a missing concept`);
        placed.push(lesson.id);
      }
      for (const [title, figures] of Object.entries(lesson.conceptFigures ?? {})) {
        assert.ok(titles.includes(title), `${lesson.id} has no concept called ${title}`);
        assert.ok(![figures].flat().includes(lesson.id), `${lesson.id} shows its main drawing twice`);
        placed.push(...[figures].flat());
      }
      assert.ok(lesson.figureAfter || lesson.conceptFigures || lesson.lab, `${lesson.id} has no drawing or lab`);
      assert.ok(lesson.intuition, `${lesson.id} has no everyday opening`);
    }
    assert.deepEqual([...placed].sort(), Object.keys(diagrams).sort());
    for (const figure of placed) {
      assert.ok(new RegExp(`(^|[\\s{,])'?${figure}'?: \\[`, 'm').test(source), `${figure} is not drawn`);
      const [title, caption] = diagrams[figure];
      assert.ok(title && caption, `${figure} needs a title and a caption`);
    }
  });
}

for (const id of rebuilt) {
  test(`${id} formulas render and every explained symbol has a meaning`, () => {
    const course = courses.find(candidate => candidate.id === id);
    const lessons = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons));
    const formulas = lesson => [...lesson.concepts, ...lesson.examples ?? []].map(({ text = '' }) => text)
      .concat((lesson.questions ?? []).map(question => question.answer))
      .flatMap(text => [...text.matchAll(/\$([^$\n]+)\$|\\\((.+?)\\\)/g)].map(match => match[1] ?? match[2]));
    for (const lesson of lessons) for (const formula of formulas(lesson)) {
      assert.doesNotThrow(() => katex.renderToString(formula, { throwOnError: true }), `${lesson.id}: ${formula}`);
    }
    for (const [lessonId, symbols] of Object.entries(course.equationNotation ?? {})) {
      assert.ok(lessons.some(lesson => lesson.id === lessonId), lessonId);
      for (const [symbol, meaning] of Object.entries(symbols)) assert.ok(symbol && meaning, `${lessonId} ${symbol}`);
    }
  });
}

const near = (value, expected, tolerance = 1e-6) => assert.ok(Math.abs(value - expected) <= tolerance, `${value} is not ${expected}`);

test('the UX refresh and stream labs count age from the observation and never from the screen', () => {
  const press = (view, ...presses) => presses.reduce(ux.refresh, view);
  assert.deepEqual(press(ux.firstView, false, false, false), { now: 4, observed: -2 });
  assert.deepEqual(press(ux.firstView, false, true), { now: 3, observed: 3 });
  assert.deepEqual(press(ux.firstView, true, false, false), { now: 4, observed: 2 }, 'a silent station keeps the last reading that a refresh fetched');
  assert.deepEqual(ux.streamView(8, 3, null), { now: 8, observed: 3, age: 300, status: 'Stale', trendEnd: 3, waiting: 0 });
  assert.deepEqual(ux.streamView(8, 12, 5), { now: 8, observed: 8, age: 0, status: 'Current', trendEnd: 5, waiting: 3 });
  assert.equal(ux.streamView(5, 3, null).status, 'Current');
});

test('the UX discovery and search models match hand calculations', () => {
  near(ux.discoveryChance(0.31, 5), 0.8436, 1e-4);
  near(ux.discoveryChance(0.05, 5), 0.2262, 1e-4);
  assert.deepEqual([ux.discoveryChance(0.31, 15), 0.9962, 0.995, 0.994, 0.5, 0.004, 0, 1].map(ux.chanceText),
    ['over 99%', 'over 99%', 'over 99%', '99%', '50%', 'under 1%', '0%', '100%']);
  for (const kind of ['shape', 'both']) for (const count of [8, 32]) for (let trial = 0; trial < 12; trial += 1) {
    const marks = ux.searchDisplay(kind, count, trial);
    assert.equal(marks.length, count);
    assert.equal(marks.filter(mark => mark.triangle && mark.filled).length, marks.some(mark => mark.target) ? 1 : 0);
  }
});

test('the UX pointer starts at rest, arrives at its predicted time and stays there', () => {
  assert.equal(ux.pointerAt(-10, 240, 400), 0);
  assert.equal(ux.pointerAt(200, 240, 400), 120);
  assert.equal(ux.pointerAt(400, 240, 400), 240);
  assert.equal(ux.pointerAt(900, 240, 400), 240);
});

test('each UX theme role is readable on its surface and the copied colour fails in the dark', () => {
  for (const { text, surface } of Object.values(ux.themeTokens)) assert.ok(ux.contrastRatio(text, surface) >= 4.5);
  assert.ok(ux.contrastRatio(ux.paints['amber-700'], ux.themeTokens.dark.surface) < 3);
});

test('24 px circles may touch, so 20 px buttons with a 4 px gap pass by spacing', () => {
  assert.deepEqual([16, 19, 20, 23, 24].map(size => ux.targetSize(size, 4)), ['close', 'close', 'spacing', 'spacing', 'size']);
  assert.equal(ux.targetSize(20, 3), 'close');
});

test('the UX prototype loses an empty note only without an error path', () => {
  assert.equal(ux.prototypeStep('form', 'submit', false, false), 'saved');
  assert.equal(ux.prototypeStep('form', 'submit', false, true), 'error');
  assert.equal(ux.prototypeStep('error', 'submit', true, true), 'saved');
  assert.deepEqual([ux.cutOff(280, 400, false), ux.cutOff(400, 400, false), ux.cutOff(280, 400, true)], [120, 0, 0]);
});

test('viridis lightness never turns, the rainbow does and grey keeps the lightness', () => {
  assert.equal(ux.reversals(ux.colourRamps.sequential), 0);
  assert.ok(ux.reversals(ux.colourRamps.rainbow) > 0);
  near(ux.lightness('#ffffff'), 100, 1e-6);
  near(ux.lightness('#777777'), 50.03, 0.02);
  for (const colour of ux.colourRamps.rainbow) near(ux.lightness(ux.greyOf(colour)), ux.lightness(colour), 0.4);
  assert.equal(ux.windField.flat().filter(value => value === null).length, 3);
});

test('a UX rollup hides the gust in its mean and keeps it in its range', () => {
  const blocks = ux.windowMeans(ux.gust, 5);
  assert.ok(blocks.every(block => block.mean < 15));
  assert.equal(blocks[1].high, 18);
});

test('a deadband raises the hovering alarm once where a single limit raises it five times', () => {
  const values = ux.chatter.map(([, value]) => value);
  assert.equal(ux.onsets(values, 15, 0).count, 5);
  assert.equal(ux.onsets(values, 15, 1.5).count, 1);
  assert.equal(ux.onsets(values, 15, 1.5).states.at(-1), false);
});

test('the UX freeze probe changes its answers when the reading becomes stale', () => {
  assert.deepEqual(ux.probeAnswers(0), { seen: 'a', meaning: 'yes', soon: 'yes' });
  assert.deepEqual(ux.probeAnswers(30), { seen: 'b', meaning: 'yes', soon: 'no' });
  assert.deepEqual(ux.probeAnswers(50), { seen: 'c', meaning: 'no', soon: 'no' });
});

test('a sticky panel hides the lower controls until space is reserved for it', () => {
  const visible = (panel, padding) => ux.pageControls.map((_, index) => ux.focusView(index, 200, panel, padding).visible);
  assert.deepEqual(visible(80, false), [36, 36, 0, 0, 0]);
  assert.deepEqual(visible(20, false), [36, 36, 36, 24, 24]);
  for (const panel of [0, 60, 120]) assert.deepEqual(visible(panel, true), [36, 36, 36, 36, 36]);
});

test('UX tables sort by age with unknown ages last, and the paired pilot saves three seconds on average', () => {
  assert.deepEqual(ux.sortByAge(ux.stationRows, 'descending').map(row => row.age), [180, 120, 40, null]);
  assert.deepEqual(ux.sortByAge(ux.stationRows, 'ascending').map(row => row.age), [40, 120, 180, null]);
  assert.equal(ux.stationRows.filter(ux.stationFilters.windy.test).length, 0);
  assert.equal(ux.paired.reduce((sum, { a, b }) => sum + a - b, 0) / ux.paired.length, 3);
  assert.equal(ux.ratioError(1.5, [10, 15]), 0);
  for (const [first, second] of ux.guessPairs) near(second / first * 10, Math.round(second / first * 10));
  near(ux.ratioError(1, [4, 12]), 66.6667, 1e-3);
});

test('the workshop map finds a part only when a source shows every link on the way', () => {
  assert.deepEqual(modern.reached('calculator', ['code']).sort(), ['booking', 'ledger']);
  assert.deepEqual(modern.reached('calculator', ['schedule']), []);
  assert.deepEqual(modern.reached('calculator', ['code', 'trace', 'schedule']).sort(), ['booking', 'console', 'ledger', 'report']);
  assert.deepEqual([modern.breakEven(30, 4), modern.breakEven(24, 4), modern.breakEven(30, 2.5)], [8, 6, 12]);
});

test('no set of fewer than four saved cases catches all four planted faults', () => {
  assert.deepEqual(modern.faultsCaught(['neighbour', 'missing']), []);
  assert.deepEqual(modern.faultsCaught(['tie', 'zero', 'text', 'retry']), Object.keys(modern.plantedFaults));
  const ids = Object.keys(modern.savedCases);
  for (let mask = 0; mask < 1 << ids.length; mask += 1) {
    const chosen = ids.filter((_, index) => mask >> index & 1);
    if (chosen.length < 4) assert.ok(modern.faultsCaught(chosen).length < 4);
  }
});

test('moving the saves while a job bypasses the router leaves two writers', () => {
  assert.equal(modern.writersOf(modern.routeTraffic('all', false)), 1);
  assert.equal(modern.writersOf(modern.routeTraffic('none', true)), 2);
  assert.equal(modern.routeTraffic('training', false).filter(row => row.next).length, 1);
});

test('only a service-first rollout without an adapter meets a pair that fails', () => {
  const fails = (first, adapter) => [0, 1, 2, 3, 4].filter(step => {
    const { client, service } = modern.rolloutStep(first, step);
    return client.some(from => service.some(to => !modern.pairWorks(from, to, adapter)));
  });
  assert.deepEqual(fails('service', false), [1, 2, 3]);
  assert.deepEqual(fails('service', true), []);
  assert.deepEqual(fails('client', false), []);
});

test('the fee lab rounds ties by rule and loses the tie in a binary number', () => {
  const cents = (fee, rule, reading) => modern.roundFee(fee, rule, reading).text;
  assert.deepEqual([12344, 12345, 12346, 12355, 12365].map(fee => cents(fee, 'up')), ['12.34', '12.35', '12.35', '12.36', '12.37']);
  assert.deepEqual([12344, 12345, 12346, 12355, 12365].map(fee => cents(fee, 'even')), ['12.34', '12.34', '12.35', '12.36', '12.36']);
  for (let fee = 12330; fee <= 12370; fee += 1) assert.equal(cents(fee, 'up', 'binary'), cents(fee, 'even', 'binary'));
  // The lab says that these four stored values lie above the middle and 1.005 below it.
  for (const tie of [12335, 12345, 12355, 12365]) assert.equal(cents(tie, 'even', 'binary'), ((tie + 5) / 1000).toFixed(2));
  assert.deepEqual([cents(1005, 'up'), cents(1005, 'up', 'binary')], ['1.01', '1.00']);
});

test('the default lab agrees with the policy only with ?? and the arrival check', () => {
  const wrong = (operator, checked) => Object.entries(modern.noticePayloads)
    .filter(([, { value, agreed }]) => modern.noticeAnswer(value, operator, checked) !== agreed).map(([id]) => id);
  assert.deepEqual(wrong('??', true), []);
  assert.deepEqual(wrong('||', true), ['zero']);
  assert.deepEqual(wrong('??', false), ['high', 'text']);
});

test('the package lab follows the Node.js loading rules', () => {
  const doors = settings => ['require', 'import', 'rules'].map(caller => modern.openDoor(caller, settings).ok);
  assert.deepEqual(doors({ files: 'both', map: 'none', node: '18' }), [true, true, true]);
  assert.deepEqual(doors({ files: 'both', map: 'main', node: '18' }), [true, true, false]);
  assert.deepEqual(doors({ files: 'mjs', map: 'rules', node: '18' }), [false, true, true]);
  assert.deepEqual(doors({ files: 'mjs', map: 'rules', node: '24' }), [true, true, true]);
});

test('recovery ends with each loan once only under its own number', () => {
  const run = (restored, k43Saved, action) => modern.finalLedger({ restored, k43Saved, actions: { K41: action, K42: action, K43: action } });
  assert.deepEqual(run(true, false, 'leave').map(row => row.copies), [0, 0, 0]);
  assert.ok(modern.ledgerOk(run(true, false, 'same')));
  assert.ok(modern.ledgerOk(run(false, true, 'same')));
  assert.deepEqual(run(false, true, 'new').map(row => row.copies), [2, 2, 2]);
  assert.ok(!modern.ledgerOk(run(true, false, 'new')));
});

test('nine quiet days show nobody and twenty-one days from day 10 show both users', () => {
  assert.equal(modern.usersSeen(10, 9).length, 0);
  assert.equal(modern.usersSeen(10, 20).length, 1);
  assert.equal(modern.usersSeen(10, 21).length, 2);
});

test('two tester days hold both severe risks, but not the load test as well', () => {
  assert.deepEqual(quality.planResult(['layout', 'export']).severe, 2);
  assert.equal(quality.planResult(['stale', 'reply', 'keyboard', 'layout']).left, 0);
  assert.equal(quality.planResult(['stale', 'reply', 'load']).left, -1);
  assert.deepEqual([[], ['layout'], ['layout', 'export'], ['keyboard'], ['layout', 'load']].map(chosen => quality.planResult(chosen).quickOnly), [false, true, true, false, false]);
  assert.deepEqual(['layout', 'export'].map(kept => quality.planResult(['stale', 'reply', 'keyboard', kept]).left), [0, 0]);
});

test('three states can be visited without the arrow that reveals a second record', () => {
  const run = (events, faulty) => events.reduce((reading, event) => quality.stationStep(reading, event, faulty), { state: 'Pending', records: 0, used: [] });
  assert.equal(run(['commit', 'confirm'], true).records, 1);
  assert.deepEqual([run(['commit', 'confirm', 'confirm'], true).records, run(['commit', 'confirm', 'confirm'], false).records], [2, 1]);
  assert.equal(run(['confirm'], false).state, 'Pending');
  assert.equal(run(['confirm', 'commit', 'fail', 'confirm', 'confirm'], false).used.length, quality.stationArrows.length);
});

test('each parser fault shows only with its own kind of input and shrinks to a label that still fails', () => {
  const kinds = Object.keys(quality.inputKinds);
  const failing = parser => kinds.filter(kind => quality.generatedRun(kind, parser).some(result => result.fails));
  assert.deepEqual(['right', 'plus', 'zero', 'small'].map(failing), [[], ['plus', 'random'], ['zero', 'random'], ['small', 'random']]);
  for (const parser of ['plus', 'zero', 'small']) {
    const hits = kind => quality.generatedRun(kind, parser).filter(result => result.fails).length;
    assert.equal(hits(parser), 40);
    assert.ok(hits('random') > 0 && hits('random') < 10, parser);
  }
  for (const [parser, last] of [['plus', 'LEVEL:+0'], ['zero', 'LEVEL:00'], ['small', 'level:0']]) {
    const chain = quality.shrinkLabel(quality.generatedRun(parser, parser).find(result => result.fails).text, parser);
    assert.equal(chain.at(-1), last);
    for (const label of chain) assert.ok(quality.parseLabel(label, parser) !== null && quality.parseLabel(label, 'right') === null, label);
  }
});

test('a clock correction makes an old reading look fresh and an elapsed timer does not', () => {
  const at = (now, rest) => quality.freshness({ now, setBack: false, source: 'clock', inclusive: false, ...rest });
  assert.deepEqual([at(1060).stale, at(1061).stale, at(1060, { inclusive: true }).stale], [false, true, true]);
  assert.equal(at(1080, { setBack: true }).stale, false);
  assert.equal(at(1080, { setBack: true, source: 'timer' }).stale, true);
});

test('only the last version of the label rule passes all three agreed examples', () => {
  const all = quality.labelTests.map(({ id }) => id);
  const passing = Object.keys(quality.labelRules).filter(rule => quality.labelResults(rule, all).every(result => result.ok));
  assert.deepEqual(passing, ['missing']);
  assert.deepEqual(Object.keys(quality.labelRules).filter(rule => quality.labelResults(rule, ['late'])[0].ok), ['stale', 'from', 'above', 'missing']);
});

test('the known depth stops metres and lets an added field through', () => {
  const result = (change, check) => quality.contractResult(change, [check]).stopped;
  assert.deepEqual(['same', 'metres', 'renamed', 'added'].map(change => result(change, 'shape')), [false, false, true, false]);
  assert.deepEqual(['same', 'metres', 'renamed', 'added'].map(change => result(change, 'known')), [false, true, true, false]);
  assert.equal(result('added', 'exact'), true);
});

test('waiting for the row agrees with the page at every arrival time', () => {
  for (const arrival of [0.5, 3, 5, 8, 8.5, null]) {
    assert.equal(quality.waitResult('row', arrival).passed, arrival !== null && arrival <= 8);
    assert.equal(quality.waitResult('pause', arrival).passed, arrival !== null && arrival <= 3);
  }
});

test('the load lab repeats the worked table and only an open loop builds a queue', () => {
  const rows = loop => quality.loadRun(loop, 1, 2).slice(0, 3).map(({ offer, start, finish }) => [offer, start, finish]);
  assert.deepEqual(rows('open'), [[0, 0, 2], [1, 2, 4], [2, 4, 6]]);
  assert.deepEqual(rows('closed'), [[0, 0, 2], [2, 2, 4], [4, 4, 6]]);
  const { offered, done, waiting } = quality.loadAt(quality.loadRun('open', 1, 2).slice(0, 3), 3);
  assert.deepEqual([offered, done, waiting], [3, 1, 1]);
  for (let time = 0; time <= 18; time += 0.5) {
    assert.equal(quality.loadAt(quality.loadRun('closed', 1, 3), time).waiting, 0);
    assert.equal(quality.loadAt(quality.loadRun('open', 2, 2), time).waiting, 0);
  }
});

test('the closeness lab repeats the worked comparisons', () => {
  const close = (expected, difference, floor = 0.5) => quality.closeness({ expected, difference, floor, relative: 0.001 });
  assert.deepEqual([close(0, 0.4).passes, close(0, 0.6).passes, close(2, 1).passes, close(0, 0.4, 0).passes], [true, false, true, false]);
  near(close(2, 1).share, 2.001);
  assert.deepEqual([close(2, 2).passes, close(2, 2.1).passes], [true, false]);
});

test('own storage removes the order effect and leaves the product fault', () => {
  const failed = (isolated, faulty) => quality.testOrders.map(order => quality.runTests(order, isolated, faulty).filter(row => !row.passed).map(({ id }) => id));
  assert.ok(failed(true, false).every(ids => ids.length === 0));
  assert.ok(failed(true, true).every(ids => ids.join() === 'twice'));
  assert.deepEqual(failed(false, false).map(ids => ids.join()), ['empty', '', 'empty', 'empty', '', 'empty']);
});

test('running the affected tests again clears every outdated result', () => {
  for (const change of Object.keys(quality.buildChanges)) {
    const affected = quality.tracedTests.filter(({ parts }) => parts.includes(change)).map(({ id }) => id);
    assert.equal(quality.traceResult(change, []).outdated, affected.length);
    const { outdated, extra } = quality.traceResult(change, affected);
    assert.deepEqual([outdated, extra], [0, 0]);
  }
});

test('the detection fraction falls with time and rises with less use', () => {
  near(quality.detection(4, false).fraction, 0.8);
  near(quality.detection(4, true).fraction, 24 / 27);
  near(quality.detection(40, true).fraction, 24 / 34);
});

test('no error limit extends the model evidence to fast rising water', () => {
  assert.equal(quality.envelopeResult('exercise', 1, 16).supported, true);
  assert.equal(quality.envelopeResult('exercise', 1, 15).supported, false);
  assert.equal(quality.envelopeResult('exercise', 3.5, 20).measured, false);
  for (let limit = 5; limit <= 30; limit += 1) assert.equal(quality.envelopeResult('warning', 1, limit).supported, false);
});
