import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/power-systems-engineering-course-plan.md?raw';

const sections = new Map(plan.split(/(?=^## )/m).slice(1).map(section => [
  section.split('\n')[0].slice(3), section,
]));

export default function Sources() {
  return <SourceDocuments
    heading="Power Systems Engineering sources"
    description="Find the curriculum cross-checks, links to public technical references and independent calculation cases."
    documents={[
      ['Coverage map', sections.get('Coverage map')],
      ['Source inventory', sections.get('Sources')],
      ['Verification cases', sections.get('Verification register')],
    ]}
  />;
}
