import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { assessmentHref, courseHref, createCatalog } from '../src/catalog.js';
import { definitions } from '../src/courses.js';
import definition from '../src/courses/secure-software-engineering/course.js';
import { describeFlow, flowViews } from '../src/courses/secure-software-engineering/labs/flows.js';
import {
  acknowledge, actions, alerts, decideAccess, evidenceCases, pendingAlert, principals,
  releaseCandidate, reviewRelease, validateBatch,
} from '../src/courses/secure-software-engineering/labs/models.js';

test('secure software engineering indexes independently and resolves its curriculum and preparation routes', async () => {
  const local = createCatalog([definition]);
  const course = local.coursesById.get(definition.id);
  assert.equal(local.domainOf(course).id, 'cybersecurity');
  assert.equal(local.resolveRoute(courseHref(course)).lesson.id, 'protection-requirements-introduction');
  assert.equal(local.resolveRoute(courseHref(course) + '/sources').page, 'sources');
  assert.equal(local.resolveRoute(courseHref(course) + '/reference').page, 'reference');
  const units = course.curriculum.flatMap(group => group.units);
  assert.equal(course.curriculum.length, 3);
  assert.equal(units.length, 6);
  assert.equal(course.lessons.length, 24);
  assert.equal(course.assessments.size, 25);
  assert.equal([...course.assessments.values()].flatMap(item => item.questions).length, 34);
  assert.deepEqual(
    course.lessons.flatMap(item => item.lab ? [item.lab] : []).sort(),
    Object.keys(course.labs).sort(),
  );
  assert.equal(local.resolveRoute(assessmentHref(course, course.capstone)).assessment.id, 'cedar-watch-release');

  const plan = await readFile(new URL('../docs/secure-software-engineering-course-plan.md', import.meta.url), 'utf8');
  const existing = createCatalog(definitions);
  const crossLinks = new Set();
  for (const lesson of course.lessons) {
    assert.equal(local.resolveRoute(courseHref(course, lesson)).lesson.id, lesson.id);
    if (!lesson.intro) {
      assert.ok(lesson.knowledgeCheck);
      assert.ok(lesson.questions[0].answer);
      assert.ok(plan.includes('`' + lesson.id + '`'), lesson.id);
    }
    assert.ok(lesson.sources.every(source => source.url.startsWith('https://')));
    for (const [route, courseId] of (lesson.applications ?? '').matchAll(/#course\/([^/]+)\/[a-z0-9-]+/g)) {
      crossLinks.add(courseId);
      assert.equal(existing.resolveRoute(route).page, 'lesson', route);
    }
  }
  assert.deepEqual([...crossLinks].sort(), [
    'applied-cryptography', 'computer-networking', 'devsecops-ci-cd', 'security-plus',
    'software-architecture-system-design',
  ]);
});

test('directed diagram edges match the boundary ledger', () => {
  const ledger = {
    dashboard: [
      ['request', 'browser', 'api', true],
      ['response', 'api', 'browser', true],
      ['query', 'api', 'store', true],
    ],
    exports: [
      ['enqueue', 'api', 'queue', false],
      ['delivery', 'queue', 'worker', true],
      ['send', 'worker', 'archive', true],
    ],
  };
  for (const [viewId, entries] of Object.entries(ledger)) {
    assert.equal(flowViews[viewId].flows.length, entries.length);
    for (const [flowId, from, to, crossing] of entries) {
      const flow = describeFlow(viewId, flowId);
      assert.ok([flow.origin.id, flow.destination.id].includes(flow.checkAt), flowId);
      assert.deepEqual([flow.origin.id, flow.destination.id, flow.crossesBoundary], [from, to, crossing]);
      assert.ok(flow.check.length > 12);
    }
  }
  assert.equal(describeFlow('dashboard', 'send'), null);
  assert.equal(describeFlow('unknown', 'request'), null);
});

test('batch acceptance matches a repeated-addition reference over the bounded numeric domain', () => {
  const expectedSizes = new Map();
  let byteCount = 0;
  for (let count = 1; count <= 32; count += 1) {
    byteCount += 4;
    expectedSizes.set(count, byteCount);
  }
  for (const [sensor, enrolled] of [['North gauge', true], ['South gauge', true], ['Other gauge', false]]) {
    for (let count = -1; count <= 33; count += 1) {
      for (let size = -1; size <= 129; size += 1) {
        const expected = enrolled ? expectedSizes.get(count) : undefined;
        const decision = validateBatch(sensor, count, size);
        assert.equal(decision.accepted, expected === size, `${sensor}, ${count}, ${size}`);
        assert.equal(decision.expectedBytes, expected ?? null);
      }
    }
  }
  for (const invalid of [NaN, Infinity, 2.25, undefined, null, '4', Number.MAX_SAFE_INTEGER]) {
    assert.equal(validateBatch('North gauge', invalid, 16).accepted, false);
    assert.equal(validateBatch('North gauge', 4, invalid).accepted, false);
  }
});

test('acknowledgement advances exactly once across order, replay and version limits', () => {
  for (const [first, second] of [['Jules', 'Lee'], ['Lee', 'Jules']]) {
    const committed = { version: 5, acknowledgedBy: first };
    assert.deepEqual(acknowledge(pendingAlert, first, 4), { state: committed, result: 'Committed' });
    assert.deepEqual(acknowledge(committed, second, 4), { state: committed, result: 'Stale version' });
    assert.deepEqual(acknowledge(committed, first, 4), { state: committed, result: 'Stale version' });
    assert.deepEqual(acknowledge(committed, second, 5), { state: committed, result: 'Already acknowledged' });
  }
  const full = { version: Number.MAX_SAFE_INTEGER, acknowledgedBy: null };
  assert.deepEqual(acknowledge(full, 'Jules', full.version), { state: full, result: 'Version limit reached' });
  assert.deepEqual(acknowledge(pendingAlert, 'Unknown', 4), { state: pendingAlert, result: 'Unexpected actor' });
  assert.equal(acknowledge({ version: -1 }, 'Jules', -1).result, 'Invalid version');
  assert.equal(acknowledge(null, 'Lee', 4).result, 'Invalid version');
});

test('access decisions match an explicit allow ledger and deny incomplete authority', () => {
  const allowed = new Set([
    'aria/north-14/view',
    'jules/north-14/view', 'jules/north-14/acknowledge',
    'lee/north-14/view', 'lee/north-14/acknowledge',
    'morgan/north-14/view',
    'riley/north-14/view', 'riley/north-14/approve',
    'taylor/south-07/view', 'taylor/south-07/acknowledge',
  ]);
  for (const principal of [...principals, { id: 'unknown' }]) {
    for (const alert of [...alerts, { id: 'unknown' }]) {
      for (const action of [...actions, { id: 'update-membership' }]) {
        const row = [principal.id, alert.id, action.id].join('/');
        for (const membership of ['active', 'suspended', 'expired', 'missing', undefined]) {
          assert.equal(decideAccess(principal.id, action.id, alert.id, membership).allowed,
            membership === 'active' && allowed.has(row), `${row}, ${membership}`);
        }
      }
    }
  }
  assert.equal(decideAccess('morgan', 'approve', 'north-14', 'active').reason, 'Approval requires a different actor');
  assert.equal(decideAccess('morgan', 'view', 'south-07', 'active').reason, 'Tenant mismatch');
  assert.equal(decideAccess('morgan', 'view', 'south-07', 'suspended').reason, 'Membership unavailable or inactive');
  assert.equal(decideAccess('taylor', 'approve', 'south-07', 'active').reason, 'Action is outside the role grant');
});

test('release evidence gate rejects stale, future, missing, failed and incorrectly scoped claims', () => {
  const cases = {
    sealed: [true, undefined],
    stale: [false, 'Stale advisory snapshot'],
    absent: [false, 'Missing evidence'],
    mixed: [false, 'Artifact mismatch'],
  };
  for (const { id, records } of evidenceCases) {
    const outcome = reviewRelease(releaseCandidate, records);
    assert.deepEqual([
      outcome.eligible, outcome.scopes.find(scope => scope.issue)?.issue,
    ], cases[id], id);
  }
  const records = evidenceCases[0].records;
  const reviewWith = (name, extra, candidate = releaseCandidate) => reviewRelease(
    candidate, records.map(record => record.scope === name ? { ...record, ...extra } : record),
  );
  assert.equal(reviewWith('dependencies', { advisoryAgeSeconds: 86_400 }).eligible, true);
  for (const age of [-1, 86_401, 0.5, Infinity, undefined]) {
    assert.equal(reviewWith('dependencies', { advisoryAgeSeconds: age }).eligible, false);
  }
  assert.equal(reviewWith('runtime', { environment: 'staging' }).scopes.at(-1).issue, 'Environment mismatch');
  assert.equal(reviewWith('runtime', { result: 'fail' }).scopes.at(-1).issue, 'Check did not pass');
  assert.equal(reviewRelease(releaseCandidate, [...records, records[0]]).scopes[0].issue, 'Ambiguous evidence');
  assert.equal(reviewRelease(null, records).eligible, false);
  assert.equal(reviewRelease(releaseCandidate, []).eligible, false);
});
