import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/requirements-engineering-course-plan.md?raw';

const bibliography = plan.slice(plan.indexOf('## Sources and coverage'), plan.indexOf('## Handoff decisions'));

export default function Sources() {
  return <SourceDocuments
    heading="Course sources"
    description="Primary references, their scope and a topic-to-lesson cross-check."
    documents={[[ 'Bibliography and coverage', bibliography ]]}
  />;
}
