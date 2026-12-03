import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/numerical-methods-course-plan.md?raw';

const bibliography = plan.slice(plan.indexOf('## Sources'));
const documents = [['Bibliography, coverage and course plan', bibliography]];

export default function Sources() {
  return <SourceDocuments heading="Course sources"
    description="Find the numerical references, curriculum coverage, benchmarks and lab assumptions."
    documents={documents} />;
}
