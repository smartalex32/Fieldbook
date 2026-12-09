import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/technical-project-management-course-plan.md?raw';

const [, inventory, coverage] = plan.split(/^## (?:Sources|Coverage map|Outline)$/m);

export default function Sources() {
  return <SourceDocuments
    heading="Course sources"
    description="Public sources for project planning and control. The Birch project, working calendar, prices and records are fictional."
    documents={[
      ['Source inventory', inventory],
      ['Curriculum coverage map', '## Coverage map\n' + coverage],
    ]}
  />;
}
