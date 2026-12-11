import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/edge-computing-iot-architecture-course-plan.md?raw';

const sourceInventory = plan.split('## Sources\n')[1].split('\n## Coverage map')[0];

export default function Sources() {
  return <SourceDocuments
    heading="Sources and learning references"
    description="Standards, papers and practitioner references for the Alder Basin lessons. Workload timings, costs and field readings in the course are synthetic."
    documents={[[ 'Course bibliography', sourceInventory.trim() ]]}
  />;
}
