import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { classify } from '../scripts/ci-scope.mjs';

const none = { code: false, browser: false, platform: false };
const all = { code: true, browser: true, platform: true };

test('Documentation-only changes skip every build-dependent suite', () => {
  assert.deepEqual(classify([]), none);
  assert.deepEqual(classify(['docs/course-roadmap.md', 'README.md', '.agents/notes.md', '.github/pull_request_template.md']), none);
});

test('Course Markdown loaded by the app still runs every suite', () => {
  assert.deepEqual(classify(['src/courses/orbital-mechanics-space-systems/content/orekit-workflow.md']), all);
});

test('Server and database changes skip only the Chromium suite', () => {
  assert.deepEqual(classify(['server/routes/paths.ts', 'data/learning-paths/applied-machine-learning.json']), { code: true, browser: false, platform: true });
  assert.deepEqual(classify(['test/catalog.test.js']), { code: true, browser: false, platform: true });
});

test('Browser test changes skip only the platform checks', () => {
  assert.deepEqual(classify(['browser/course.spec.js', 'playwright.config.js']), { code: true, browser: true, platform: false });
});

test('App, dependency, unknown and validation workflow changes run every suite', () => {
  for (const path of ['src/app/App.jsx', 'shared/learning/paths.ts', 'package-lock.json', 'index.html', 'new-root-file.js', '.github/workflows/validate.yml']) {
    assert.deepEqual(classify([path]), all, path);
  }
});

test('The command reads changed paths and prints step outputs', () => {
  const result = spawnSync(process.execPath, ['scripts/ci-scope.mjs'], {
    input: 'docs/a.md\n\nbrowser/course.spec.js\n',
    encoding: 'utf8',
    env: { ...process.env, GITHUB_OUTPUT: '' },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, 'code=true\nbrowser=true\nplatform=false\n');
});
