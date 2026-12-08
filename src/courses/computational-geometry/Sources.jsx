import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/computational-geometry-course-plan.md?raw';

export default function Sources() {
  return <SourceDocuments
    heading="Course sources"
    description="Find the inspected curriculum and implementation references, lesson map and model checks."
    documents={[['Course plan and source inventory', plan]]}
  />;
}
