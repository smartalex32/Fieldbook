import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/computer-architecture-course-plan.md?raw';

function sections(from, until) {
  return plan.slice(plan.indexOf('\n## ' + from), plan.indexOf('\n## ' + until));
}

export default function Sources() {
  return <SourceDocuments
    heading="Computer Architecture sources"
    description="Syllabi, ISA specifications, implementation references and assumptions behind the original teaching models."
    documents={[
      ['Sources and curriculum coverage', sections('Sources', 'Outline')],
      ['Teaching models and design adaptations', sections('Labs', 'Symbol list')],
    ]}
  />;
}
