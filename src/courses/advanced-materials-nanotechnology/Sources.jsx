import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/advanced-materials-nanotechnology-course-plan.md?raw';

const sources = plan.indexOf('## Sources');
const coverage = plan.indexOf('## Coverage map');
const outline = plan.indexOf('## Outline');
const witnesses = plan.indexOf('## Technical verification register');
const future = plan.indexOf('## Future candidates');
const review = plan.indexOf('## Review record');

export default function Sources() {
  return <SourceDocuments
    heading="Advanced Materials & Nanotechnology sources"
    description="Find the curriculum anchors, primary specimen measurements, model witnesses and scope boundaries."
    documents={[
      ['Source inventory', plan.slice(sources, coverage)],
      ['Curriculum coverage', plan.slice(coverage, outline)],
      ['Evidence and calculation witnesses', plan.slice(witnesses, future)],
      ['Deferred and excluded topics', plan.slice(future, review)],
    ]}
  />;
}
