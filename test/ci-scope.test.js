import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { previewSpecs, specFilters } from '../scripts/ci-browser.mjs';
import { classify } from '../scripts/ci-scope.mjs';

const none = { code: false, browser: 'skip', platform: false, browserSpecs: [], previewCourses: [] };
const full = { ...none, code: true, browser: 'full', platform: true };
const server = { ...none, code: true, platform: true };

test('Developer documentation skips browser and platform suites', () => {
  assert.deepEqual(classify([]), none);
  assert.deepEqual(classify(['docs/development.md', 'docs/course-roadmap.md', 'README.md', '.agents/notes.md', '.github/pull_request_template.md']), none);
});

test('Published course content still runs the full browser suite and can also preview course coverage', () => {
  assert.deepEqual(
    classify(['src/courses/engineering-economics/content/foundations.js', 'docs/development.md',
      'src/courses/orbital-mechanics-space-systems/content/orekit-workflow.md']),
    { ...full, previewCourses: ['engineering-economics', 'orbital-mechanics-space-systems'] },
  );
});

test('Markdown imported from docs into the app runs browser and platform validation', () => {
  for (const file of readdirSync('src', { recursive: true })) {
    if (!/\.[cm]?[jt]sx?$/.test(file)) continue;
    const content = readFileSync(join('src', file), 'utf8');
    for (const match of content.matchAll(/(?:from\s+|import\(\s*)['"](?:\.\.\/)+(?<file>docs\/[^'"?]+\.md)(?:\?raw)?['"]/g)) {
      assert.deepEqual(classify([match.groups.file]), full, match.groups.file);
    }
  }
  assert.deepEqual(classify(['docs/source-audit.md', 'docs/engineering-economics-course-plan.md']), full);
});

test('Server and database changes skip the Vite browser suite', () => {
  assert.deepEqual(classify(['server/routes/paths.ts', 'data/learning-paths/applied-machine-learning.json']), server);
  assert.deepEqual(classify(['test/catalog.test.js']), server);
});

test('Scope unit tests run in checks and skip browser and platform jobs', () => {
  assert.deepEqual(classify(['test/ci-scope.test.js']), { ...none, code: true });
});

test('Existing browser spec entry points use only their selected files', () => {
  assert.deepEqual(
    classify(['browser/navigation.spec.js', 'browser/landing.spec.js', 'browser/navigation.spec.js', 'docs/development.md']),
    { ...none, code: true, browser: 'specs', browserSpecs: ['browser/landing.spec.js', 'browser/navigation.spec.js'] },
  );
});

test('Shared browser fixtures, config, removed specs and app changes require the full browser suite', () => {
  for (const path of ['browser/fixtures/main.jsx', 'playwright.config.js', 'browser/no-longer-exists.spec.js']) {
    assert.deepEqual(classify([path, 'browser/landing.spec.js']), { ...full, platform: false }, path);
  }
  assert.deepEqual(classify(['src/app/App.jsx', 'browser/landing.spec.js']), full);
  assert.deepEqual(classify(['src/courses/engineering-economics/content/foundations.js', 'browser/landing.spec.js']), full);
});

test('Shared code, dependencies, unknown paths and validation logic run every suite', () => {
  for (const path of ['src/app/App.jsx', 'shared/learning/paths.ts', 'package-lock.json', 'tsconfig.json',
    'index.html', 'new-root-file.md', '.github/workflows/validate.yml', 'scripts/ci-scope.mjs', 'scripts/ci-browser.mjs']) {
    assert.deepEqual(classify([path]), full, path);
  }
});

test('The command reads NUL-delimited paths and prints workflow outputs', () => {
  const result = spawnSync(process.execPath, ['scripts/ci-scope.mjs'], {
    input: 'docs/a.md\0browser/landing.spec.js\0',
    encoding: 'utf8',
    env: { ...process.env, GITHUB_OUTPUT: '' },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, 'code=true\nbrowser=specs\nbrowser_specs=["browser/landing.spec.js"]\npreview_courses=[]\nplatform=false\n');

  const mixed = classify(['browser/landing.spec.js\nserver/x.js']);
  assert.equal(mixed.browser, 'full');
  assert.deepEqual(mixed.browserSpecs, []);
});

test('Course preview includes dedicated and grouped spec files plus shared learner checks', () => {
  const suites = [
    { file: 'engineering-economics.spec.js', title: 'engineering-economics.spec.js', specs: [] },
    { file: 'batch-10-courses.spec.js', title: 'batch-10-courses.spec.js', suites: [{ title: 'environmental-modeling' }] },
    { file: 'other.spec.js', title: 'other.spec.js', specs: [{ title: 'environmental-modeling-extension preview' }] },
    { file: 'phase-2-courses.spec.js', title: 'phase-2-courses.spec.js', specs: [
      { title: 'the five courses are reachable', tags: ['@course:modeling-simulation'] },
    ] },
  ];
  assert.deepEqual(previewSpecs(suites, ['engineering-economics', 'environmental-modeling', 'modeling-simulation']), [
    'browser/batch-10-courses.spec.js',
    'browser/engineering-economics.spec.js',
    'browser/learning-experience.spec.js',
    'browser/multiple-courses.spec.js',
    'browser/navigation.spec.js',
    'browser/phase-2-courses.spec.js',
  ]);
  assert.deepEqual(previewSpecs(suites, ['engineering-economics', 'unmapped-course']), []);
  assert.throws(() => previewSpecs(suites, ['.*']), /Invalid course ID/);
});

test('Spec filters match exact browser files and reject empty or unsafe scopes', () => {
  const [filter] = specFilters(['browser/navigation.spec.js']).map(pattern => new RegExp(pattern));
  assert.ok(filter.test('/repo/browser/navigation.spec.js'));
  assert.ok(filter.test(String.raw`C:\repo\browser\navigation.spec.js`));
  assert.ok(!filter.test('/repo/browser/old-navigation.spec.js'));
  assert.ok(!filter.test('/repo/not-browser/navigation.spec.js'));
  assert.ok(!filter.test('/repo/browser/navigation-spec-js'));
  assert.throws(() => specFilters([]), /Expected one or more browser spec paths/);
  assert.throws(() => specFilters(['../../browser/*.spec.js']), /Expected one or more browser spec paths/);
});
