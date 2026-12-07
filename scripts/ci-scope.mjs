// Decide which validation jobs a pull request needs from the paths it changes.
// Each list names paths that cannot affect a suite. Any path not listed runs it,
// so a new file or folder is validated until it is added here.
import { appendFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

// Prose, agent notes and repository settings that only the checks job reads.
const documentation = [
  /^docs\//,
  /^\.agents\//,
  /^(?!src\/|shared\/|server\/|data\/|browser\/|platform-test\/).*\.md$/,
  /^\.impeccable$/,
  /^skills-lock\.json$/,
  /^\.gitignore$/,
  /^\.env\.example$/,
  /^\.github\/pull_request_template\.md$/,
  /^\.github\/dependabot\.yml$/,
];

// Server, database and deployment files that the Vite-served Chromium suite never loads.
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
  /^tsconfig\.json$/,
  /^\.github\/workflows\/(deploy-public|pr-evidence)\.yml$/,
  /^scripts\/(check-pr-review|ci-scope)\.mjs$/,
];

// Chromium suite files that the PostgreSQL, runtime and platform checks never load.
const outsidePlatformChecks = [
  /^browser\//,
  /^playwright\.config\.js$/,
];

const matches = (patterns, path) => patterns.some(pattern => pattern.test(path));

export function classify(paths) {
  const changed = paths.filter(path => !matches(documentation, path));
  return {
    code: changed.length > 0,
    browser: changed.some(path => !matches(outsideBrowserSuite, path)),
    platform: changed.some(path => !matches(outsidePlatformChecks, path)),
  };
}

// Read changed paths, one per line, and write the scope as step outputs.
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  let input = '';
  for await (const chunk of process.stdin) input += chunk;
  const scope = classify(input.split('\n').map(line => line.trim()).filter(Boolean));
  const lines = Object.entries(scope).map(([name, value]) => name + '=' + value).join('\n') + '\n';
  process.stdout.write(lines);
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, lines);
}
