import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/software-modernization-course-plan.md?raw';
import fee from './cases/FeeQuote.java?raw';
import earlier from './cases/notice-baseline.cjs?raw';
import candidate from './cases/notice-candidate.ts?raw';
import check from './cases/notice-check.mjs?raw';

const code = (name, language, contents) => '### ' + name + '\n\n```' + language + '\n' + contents.trimEnd() + '\n```';
const cases = [
  'Copy the files as named and run the commands from that directory. Use JDK 21 or later for the Java case, and Node.js 24 or later for the notice case. In each case `matching` passes and `divergent` reports a mismatch and exits with status 1. Run each command separately.',
  '### Java fee check\n\n```sh\njava FeeQuote.java matching\njava FeeQuote.java divergent\n```',
  '### TypeScript notice check\n\nKeep all three notice files together.\n\n```sh\nnode notice-check.mjs matching\nnode notice-check.mjs divergent\n```',
  code('FeeQuote.java', 'java', fee),
  code('notice-baseline.cjs', 'js', earlier),
  code('notice-candidate.ts', 'ts', candidate),
  code('notice-check.mjs', 'js', check),
].join('\n\n');

// Repository links in the plan point to files beside the checkout. Use published routes here.
const coursePlan = plan
  .replace('[Software Architecture · Modules and dependencies](../src/courses/software-architecture-system-design/content/foundations.js)',
    '[Decompose by responsibility and change](#course/software-architecture-system-design/modules-and-dependencies)')
  .split('\n## Rehearsal evidence')[0];

export default function Sources() {
  return <SourceDocuments heading="Software Modernization sources"
    description="Read the source inventory and sequence, or copy the complete runnable workshop examples."
    documents={[
      ['Course plan and references', coursePlan],
      ['Harbour Workshop source files', cases],
    ]} />;
}
