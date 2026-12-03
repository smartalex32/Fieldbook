import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/concurrency-parallel-programming-course-plan.md?raw';

export default function Sources() {
  return <SourceDocuments
    heading="Course sources"
    description="Review the lesson sequence, source coverage, model assumptions and reproducible example checks."
    documents={[[ 'Curriculum and source ledger', plan.slice(plan.indexOf('\n') + 1) ]]}
    richMarkdown
  />;
}
