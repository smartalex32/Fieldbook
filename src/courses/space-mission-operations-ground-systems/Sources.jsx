import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/space-mission-operations-ground-systems-course-plan.md?raw';

const section = (from, to) => plan.split('## ' + from + '\n')[1].split('\n## ' + to + '\n')[0].trim();

export default function Sources() {
  return <SourceDocuments
    heading="Space Mission Operations & Ground Systems sources"
    description="Find the standards and agency references behind the lessons, along with the topic map and verification record. Larkspur and its operating records are synthetic."
    documents={[
      ['Source inventory', section('Sources', 'Coverage map')],
      ['Syllabus coverage', '## Coverage map\n\n' + section('Coverage map', 'Outline')],
      ['Technical verification', section('Verification register', 'Common misconceptions addressed')],
    ]}
    richMarkdown
  />;
}
