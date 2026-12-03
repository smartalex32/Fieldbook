import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/software-design-patterns-course-plan.md?raw';
import javaExample from './examples/PatternExamples.java?raw';
import freshnessExample from './examples/freshness.ts?raw';
import telemetryExample from './examples/telemetry.ts?raw';

const documents = [
  ['Course plan and coverage', plan.slice(plan.indexOf('\n') + 1)],
  ['Java example · Clock injection and sealed variants', 'Run with JDK 21 or later using `java PatternExamples.java`. The executable main checks the freshness boundary, future times and both variants.\n\n```java\n' + javaExample + '\n```'],
  ['TypeScript examples · Freshness and decoder assembly', 'The course plan gives the compiler and Node test commands. The first listing contains the four refactoring stages used in the lab. The second assembles the three-format decoder.\n\n```ts\n' + freshnessExample + '\n```\n\n```ts\n' + telemetryExample + '\n```'],
];

export default function Sources() {
  return <SourceDocuments heading="Design patterns sources and examples" description="Trace the lessons to their sources and inspect the runnable Java and TypeScript examples." documents={documents} />;
}
