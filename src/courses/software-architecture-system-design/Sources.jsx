import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/software-architecture-system-design-course-plan.md?raw';

export default function Sources() {
  return (
    <SourceDocuments
      heading="Course sources"
      description="Find the public references, syllabus coverage and assumptions behind the Brookfield case."
      documents={[['Course plan and references', plan]]}
      richMarkdown
    />
  );
}
