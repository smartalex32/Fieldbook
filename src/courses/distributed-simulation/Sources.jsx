import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import coursePlan from '../../../docs/distributed-simulation-course-plan.md?raw';
import tankModel from './examples/two-tanks.mjs?raw';
import tankRunner from './examples/run-two-tanks.mjs?raw';

const example = [
  'Save both files in the same directory. Use Node.js 22 or later. The scripts use built-in features and require no packages.',
  '',
  '```sh',
  'node run-two-tanks.mjs 1 > baseline.csv',
  'node run-two-tanks.mjs 1 > repeat.csv',
  'diff -u baseline.csv repeat.csv',
  'node run-two-tanks.mjs 0.5 > refined.csv',
  'node run-two-tanks.mjs 4 > marginal.csv',
  'node run-two-tanks.mjs 8 > unstable.csv',
  '```',
  '',
  'The CSV goes to standard output. Summary metrics go to standard error. Expect equal baseline and repeat CSV files, volume drift below 10⁻¹² m³ in the four cases, and the first negative depth at 8 s in the unstable case. The held-flow column is empty at the inclusive 24 s stop boundary.',
  '',
  '### two-tanks.mjs',
  '',
  '```js',
  tankModel.trimEnd(),
  '```',
  '',
  '### run-two-tanks.mjs',
  '',
  '```js',
  tankRunner.trimEnd(),
  '```',
].join('\n');

export default function Sources() {
  return (
    <SourceDocuments
      heading="Course sources"
      description="Find the standards, curriculum map and runnable two-tank example."
      documents={[
        ['Sources, coverage and outline', coursePlan.slice(coursePlan.indexOf('## Sources'), coursePlan.indexOf('## Labs')).trim()],
        ['Reproducible two-tank example', example],
      ]}
      richMarkdown
    />
  );
}
