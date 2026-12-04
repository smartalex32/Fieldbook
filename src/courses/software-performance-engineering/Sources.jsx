import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/software-performance-engineering-course-plan.md?raw';

export default function Sources() {
  return <SourceDocuments
    heading="Software Performance Engineering sources"
    description="Find the curriculum sources, lab assumptions and runnable example verification."
    documents={[[ 'Curriculum and source ledger', plan.slice(plan.indexOf('\n') + 1) ]]}
    richMarkdown
  />;
}
