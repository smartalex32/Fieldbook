import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/engineering-economics-course-plan.md?raw';

const from = heading => plan.indexOf('\n## ' + heading);

export default function Sources() {
  return <SourceDocuments heading="Engineering Economics sources"
    description="Reference curricula, the open lifecycle analysis handbook and the synthetic model witnesses."
    documents={[
      ['Sources and coverage', plan.slice(from('Verified sources'), from('Outline'))],
      ['Teaching model checks', plan.slice(from('Models and graphical explanations'), from('Design and review'))],
    ]} />;
}
