import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/spacecraft-systems-engineering-course-plan.md?raw';

const sourceStart = plan.indexOf('## Sources');
const coverageStart = plan.indexOf('## Coverage map');
const outlineStart = plan.indexOf('## Outline');
const verificationStart = plan.indexOf('## Technical verification register');
const misconceptionsStart = plan.indexOf('## Misconceptions addressed');
const deferredStart = plan.indexOf('## Future candidates');
const reviewStart = plan.indexOf('## Review record');

export default function Sources() {
  return <SourceDocuments
    heading="Spacecraft Systems Engineering sources"
    description="Find the course bibliography, syllabus coverage, independent calculation witnesses and scope boundaries."
    documents={[
      ['Source inventory', plan.slice(sourceStart, coverageStart)],
      ['Curriculum coverage', plan.slice(coverageStart, outlineStart)],
      ['Technical verification register', plan.slice(verificationStart, misconceptionsStart)],
      ['Deferred and excluded topics', plan.slice(deferredStart, reviewStart)],
    ]}
  />;
}
