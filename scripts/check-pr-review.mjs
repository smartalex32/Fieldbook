import { readFile } from 'node:fs/promises';

const { pull_request: pullRequest } = JSON.parse(await readFile(process.env.GITHUB_EVENT_PATH, 'utf8'));
const body = (pullRequest.body ?? '').replace(/<!--[\s\S]*?(?:-->|$)/g, '');
const sections = body.split(/^##[ \t]+(.+?)[ \t]*\r?$/m);
const evidence = new Map();
for (let index = 1; index < sections.length; index += 2) {
  const heading = sections[index];
  const content = sections[index + 1].trim();
  if (content) evidence.set(heading, content);
}

const required = [
  'Maintainability review',
  'Desktop acceptance',
  'Mobile acceptance',
  'Adversarial UI testing',
];
const missing = required.filter(heading => !evidence.has(heading));
if (missing.length > 0) {
  console.error('Add review evidence to these pull request sections: ' + missing.join(', '));
  console.error('Follow the completion checks in docs/development.md.');
  process.exitCode = 1;
}
