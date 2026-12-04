import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/robotics-autonomous-systems-course-plan.md?raw';

const sourcesStart = plan.indexOf('## Sources');
const coverageStart = plan.indexOf('## Coverage map');
const outlineStart = plan.indexOf('## Outline');
const documents = [
  ['Primary references and provenance', plan.slice(sourcesStart, coverageStart)],
  ['Curriculum coverage', plan.slice(coverageStart, outlineStart)],
];

export default function Sources() {
  return <SourceDocuments heading="Robotics & Autonomous Systems sources"
    description="Find the source curricula, versioned documentation and destinations for each topic."
    documents={documents} />;
}
