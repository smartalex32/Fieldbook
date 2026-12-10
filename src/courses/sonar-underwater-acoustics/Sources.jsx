import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/sonar-underwater-acoustics-course-plan.md?raw';

function section(from, to) {
  return plan.slice(plan.indexOf(from) + from.length, plan.indexOf(to)).trim();
}

export default function Sources() {
  return <SourceDocuments
    heading="Sources for Sonar & Underwater Acoustics"
    description="Hydrography standards, ocean acoustics references and the curriculum map. Kestrel Bay and the lab records are synthetic."
    richMarkdown
    documents={[
      ['Bibliography', section('## Sources', '## Coverage map')],
      ['Curriculum coverage', '## Coverage map\n\n' + section('## Coverage map', '## Outline')],
      ['Technical verification', section('## Technical verification register', '## Misconceptions addressed').split('\n').filter(line => !line.startsWith('Each witness')).join('\n')],
      ['Further study', section('## Future candidates', '## Excluded topics')],
    ]}
  />;
}
