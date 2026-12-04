import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/electrical-engineering-fundamentals-course-plan.md?raw';

const sections = new Map(plan.split(/(?=^## )/m).slice(1).map(section => [section.split('\n')[0].slice(3), section]));

export default function Sources() {
  return <SourceDocuments
    heading="Electrical Engineering Fundamentals sources"
    description="Trace the circuit, electronics and measurement lessons to the curriculum anchors and supporting references."
    documents={[
      ['Curriculum coverage', sections.get('Coverage map')],
      ['Source inventory', sections.get('Sources and retrieval')],
      ['Model checks', sections.get('Media, model limits and oracles')],
    ]}
  />;
}
