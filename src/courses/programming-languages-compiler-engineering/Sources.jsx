import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/programming-languages-compiler-engineering-course-plan.md?raw';

const section = (start, end) => plan.slice(plan.indexOf(start), plan.indexOf(end));

export default function Sources() {
  return <SourceDocuments
    heading="Programming Languages & Compiler Engineering sources"
    description="Find the curricula behind the course, the specifications used for Calx’s targets and the limits of the lab models."
    documents={[
      ['Sources and curriculum coverage', section('## Verified sources', '## Outline')],
      ['Calx lab models and limits', section('## Labs and model contracts', '## Local capstone setup')],
      ['Local capstone setup', section('## Local capstone setup', '## Design record')],
    ]}
  />;
}
