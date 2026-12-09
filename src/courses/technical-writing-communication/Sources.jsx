import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/technical-writing-communication-course-plan.md?raw';

const [, inventory, coverage] = plan.split(/^## (?:Sources|Coverage map|Outline)$/m);

export default function Sources() {
  return <SourceDocuments
    heading="Course sources"
    description="Read the public references and see where their topics appear. The Parkline documents, figures and run data were created for this course."
    documents={[
      ['Verified source inventory', inventory],
      ['Curriculum coverage map', '## Coverage map\n' + coverage],
    ]}
  />;
}
