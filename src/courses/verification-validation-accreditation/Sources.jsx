import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/verification-validation-accreditation-course-plan.md?raw';

export default function Sources() {
  return (
    <SourceDocuments
      heading="Course sources"
      description="Find the public references, curriculum cross-checks and assumptions used in the greenhouse case."
      documents={[[ 'Course plan and references', plan ]]}
      richMarkdown
    />
  );
}
