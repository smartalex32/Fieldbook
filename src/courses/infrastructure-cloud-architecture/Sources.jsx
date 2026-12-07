import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/infrastructure-cloud-architecture-course-plan.md?raw';

export default function Sources() {
  return <SourceDocuments
    heading="Infrastructure & Cloud Architecture sources"
    description="Read the source inventory, curriculum coverage, teaching model assumptions and verification plan."
    documents={[[ 'Course plan and source inventory', plan.slice(plan.indexOf('\n') + 1) ]]}
    richMarkdown
  />;
}
