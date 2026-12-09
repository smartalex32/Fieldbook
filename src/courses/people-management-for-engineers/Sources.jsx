import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/people-management-for-engineers-course-plan.md?raw';

const [, inventory, coverage] = plan.split(/^## (?:Sources|Coverage map|Outline)$/m);

export default function Sources() {
  return <SourceDocuments
    heading="Course sources"
    description="Public reading for people management, evidence and team work. The Alder cases, records and planning hours are fictional."
    documents={[
      ['Source inventory', inventory],
      ['Curriculum coverage map', '## Coverage map\n' + coverage],
    ]}
  />;
}
