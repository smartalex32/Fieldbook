import { spawnSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const courseId = /^[a-z0-9-]+$/;
const specPath = /^browser\/[a-z0-9-]+\.spec\.js$/;
const sharedSmokeSpecs = ['browser/navigation.spec.js', 'browser/multiple-courses.spec.js', 'browser/learning-experience.spec.js'];

function mentionsCourse(suite, course) {
  return course.test(suite.title)
    || (suite.specs ?? []).some(spec => course.test(spec.title) || (spec.tags ?? []).some(tag => course.test(tag)))
    || (suite.suites ?? []).some(child => mentionsCourse(child, course));
}

// Use Playwright's collected suite titles and dedicated spec names as ownership signals.
// A preview runs whole matching files, including related checks without a course ID in their title.
export function previewSpecs(suites, ids) {
  const selected = new Set(sharedSmokeSpecs);
  for (const id of ids) {
    if (typeof id !== 'string' || !courseId.test(id)) throw new Error('Invalid course ID in browser scope');
    const token = new RegExp(`(^|[^a-z0-9-])${id}([^a-z0-9-]|$)`);
    const matching = suites.filter(suite =>
      suite.file === `${id}.spec.js` || suite.file.startsWith(`${id}-`) || mentionsCourse(suite, token));
    if (!matching.length) return [];
    for (const suite of matching) selected.add(`browser/${suite.file}`);
  }
  return [...selected].sort();
}

export function specFilters(paths) {
  if (!Array.isArray(paths) || paths.length === 0 || paths.some(path => typeof path !== 'string' || !specPath.test(path))) {
    throw new Error('Expected one or more browser spec paths');
  }
  const separator = String.raw`[/\\]`;
  return paths.map(path => `(?:^|${separator})${path.replaceAll('.', String.raw`\.`).replace('/', separator)}$`);
}

function run(mode, json, extraArgs) {
  const targets = JSON.parse(json);
  const playwright = fileURLToPath(import.meta.resolve('@playwright/test/cli'));
  let specs = targets;
  if (mode === 'preview') {
    if (!Array.isArray(targets) || targets.length === 0) throw new Error('Expected a non-empty course scope');
    const list = spawnSync(process.execPath, [playwright, 'test', '--list', '--reporter=json'], {
      encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
    });
    if (list.error) throw list.error;
    if (list.status !== 0) throw new Error(`Could not collect Playwright tests\n${list.stderr || list.stdout}`);
    specs = previewSpecs(JSON.parse(list.stdout).suites, targets);
    if (!specs.length) {
      const note = 'Course browser preview skipped because a changed course has no identifiable browser spec. The required full suite still runs.';
      console.log(note);
      if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, note + '\n');
      return 0;
    }
  } else if (mode !== 'specs') {
    throw new Error('Expected specs or preview browser mode');
  }
  const filters = specFilters(specs);
  const start = Date.now();
  console.log('Selected browser specs:', specs.join(', '));
  const result = spawnSync(process.execPath, [playwright, 'test', '--fully-parallel', '--workers=4', ...extraArgs, ...filters], {
    stdio: 'inherit',
  });
  if (result.error) throw result.error;
  if (process.env.GITHUB_STEP_SUMMARY) {
    const seconds = ((Date.now() - start) / 1000).toFixed(1);
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `Browser ${mode} ran ${specs.length} spec files in ${seconds} seconds.\n`);
  }
  return result.status ?? 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [mode, json, ...extraArgs] = process.argv.slice(2);
  process.exitCode = run(mode, json, extraArgs);
}
