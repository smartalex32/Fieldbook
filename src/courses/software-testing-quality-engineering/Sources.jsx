import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/software-testing-quality-engineering-course-plan.md?raw';

const bibliography = plan.slice(plan.indexOf('## Sources'), plan.indexOf('## Future candidates'));

export default function Sources() {
  return <SourceDocuments
    heading="Course sources"
    description="Find the primary references, coverage map, lesson sequence and lab assumptions."
    documents={[[ 'Bibliography, coverage and worked capstone', bibliography ]]}
    richMarkdown
  />;
}
