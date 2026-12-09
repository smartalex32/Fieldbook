import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/technical-leadership-course-plan.md?raw';
import './sources.css';

const [, inventory, coverage] = plan.split(/^## (?:Sources|Coverage map|Outline)$/m);
const coverageHelp = 'When the table scrolls sideways, swipe or focus it and use Left and Right.';

export default function Sources() {
  return (
    <div className="leadership-sources">
      <SourceDocuments
        heading="Course sources"
        description="Read the public references and trace their topics to lessons. The Alder Museum case, packets and estimates are fictional."
        documents={[
          ['Verified source inventory', inventory],
          ['Curriculum coverage map', '## Coverage map\n\n' + coverageHelp + '\n' + coverage],
        ]}
        richMarkdown
      />
    </div>
  );
}
