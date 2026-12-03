import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/systems-engineering-course-plan.md?raw';

export default function Sources() {
  return (
    <SourceDocuments
      heading="Course sources"
      description="Find the public references, topic coverage and assumptions behind the Alder case."
      documents={[['Course plan and references', plan]]}
      richMarkdown
    />
  );
}
