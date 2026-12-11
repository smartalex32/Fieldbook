import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/edge-computing-iot-architecture-course-plan.md?raw';

const curriculumReferences = plan.slice(plan.indexOf('## Sources\n'), plan.indexOf('## Outline\n')).trim();

export default function Sources() {
  return <SourceDocuments
    heading="Sources and learning references"
    description="Standards, papers and practitioner references for the Alder Basin lessons. Workload timings, costs and field readings in the course are synthetic."
    documents={[['Course bibliography and coverage', curriculumReferences]]}
  />;
}
