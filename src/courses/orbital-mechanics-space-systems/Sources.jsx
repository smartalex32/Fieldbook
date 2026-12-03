import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/orbital-mechanics-space-systems-course-plan.md?raw';
import workflow from './content/orekit-workflow.md?raw';

const sourceMap = plan.slice(plan.indexOf('## Source inventory'), plan.indexOf('## Media and evidence')).trim();

export default function Sources() {
  return <SourceDocuments heading="Sources for Orbital Mechanics & Space Systems"
    description="Public civil and scientific references, with a coverage map and a Java benchmark using a synthetic orbit."
    documents={[
      ['References, coverage and curriculum outline', sourceMap],
      ['Orekit Java workflow', workflow],
    ]} />;
}
