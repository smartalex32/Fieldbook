import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/risk-management-decision-analysis-course-plan.md?raw';

const [, inventory, coverage] = plan.split(/^## (?:Sources|Coverage map|Outline)$/m);

export default function Sources() {
  return <SourceDocuments
    heading="Course sources"
    description="Public references and how their topics map to the course. Alder test-loop figures and values are synthetic."
    documents={[
      ['Verified source inventory', inventory],
      ['Curriculum coverage map', '## Coverage map\n' + coverage],
    ]}
  />;
}
