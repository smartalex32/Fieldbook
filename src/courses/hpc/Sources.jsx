import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/scientific-high-performance-computing-course-plan.md?raw';

export default function Sources() {
  return <SourceDocuments
    heading="Course sources"
    description="Find the curriculum coverage, source editions, lab assumptions and example verification evidence."
    documents={[[ 'Curriculum and source ledger', plan.slice(plan.indexOf('\n') + 1) ]]}
    richMarkdown
  />;
}
