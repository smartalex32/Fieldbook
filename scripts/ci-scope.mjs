// Classify a PR by the application and test surfaces its paths can affect.
import { existsSync } from 'node:fs';
import { appendFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const publishedDocuments = [
  /^docs\/[a-z0-9-]+-course-plan\.md$/,
  /^docs\/(ai-ml-course-review|curriculum-crosscheck|renewable-storage-source-notes|security-plus-coverage|source-audit)\.md$/,
];

// Course Sources pages also load Markdown from docs/, so check those paths first.
const documentation = [
  /^docs\//,
  /^\.agents\//,
  /^(AGENTS|GLOSSARY|README)\.md$/,
  /^\.impeccable$/,
  /^skills-lock\.json$/,
  /^\.gitignore$/,
  /^\.env\.example$/,
  /^\.github\/pull_request_template\.md$/,
  /^\.github\/dependabot\.yml$/,
];

// Server, database and deployment files that the Vite-served browser suite never loads.
const outsideBrowserSuite = [
  /^server\//,
  /^platform-test\//,
  /^test\//,
  /^data\//,
  /^deploy\//,
  /^Containerfile$/,
  /^compose\.yaml$/,
  /^\.containerignore$/,
  /^drizzle\.config\.ts$/,
  /^wrangler\.jsonc$/,
  /^\.github\/workflows\/(deploy-public|pr-evidence)\.yml$/,
  /^scripts\/check-pr-review\.mjs$/,
];

// These files cannot affect the application or tests run by the postgres job.
const outsidePlatformChecks = [
  /^browser\//,
  /^playwright\.config\.js$/,
  /^test\/ci-scope\.test\.js$/,
];

const browserSpec = /^browser\/[a-z0-9-]+\.spec\.js$/;
const coursePath = /^src\/courses\/([a-z0-9-]+)\//;
const matches = (patterns, path) => patterns.some(pattern => pattern.test(path));
const uniqueSorted = values => [...new Set(values)].sort();

export function classify(paths, specExists = existsSync) {
  const changed = paths.filter(path => matches(publishedDocuments, path) || !matches(documentation, path));
  const browserPaths = changed.filter(path => !matches(outsideBrowserSuite, path));
  const onlySpecs = browserPaths.length > 0 && browserPaths.every(path => browserSpec.test(path) && specExists(path));
  const courseIds = browserPaths.map(path => coursePath.exec(path)?.[1]);

  return {
    code: changed.length > 0,
    browser: onlySpecs ? 'specs' : browserPaths.length ? 'full' : 'skip',
    browserSpecs: onlySpecs ? uniqueSorted(browserPaths) : [],
    previewCourses: courseIds.every(Boolean) ? uniqueSorted(courseIds) : [],
    platform: changed.some(path => !matches(outsidePlatformChecks, path)),
  };
}

// Use NUL-delimited input from git diff so unusual names cannot split into paths.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let input = '';
  process.stdin.setEncoding('utf8');
  for await (const chunk of process.stdin) input += chunk;
  const { code, browser, browserSpecs, previewCourses, platform } = classify(input.split('\0').filter(Boolean));
  const lines = [
    `code=${code}`,
    `browser=${browser}`,
    `browser_specs=${JSON.stringify(browserSpecs)}`,
    `preview_courses=${JSON.stringify(previewCourses)}`,
    `platform=${platform}`,
  ].join('\n') + '\n';
  process.stdout.write(lines);
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, lines);
}
