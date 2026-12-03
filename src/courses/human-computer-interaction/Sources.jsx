import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/human-computer-interaction-course-plan.md?raw';

const material = plan.slice(plan.indexOf('## Sources'), plan.indexOf('## Delivery evidence'));

export default function Sources() {
  return <SourceDocuments heading="Course sources"
    description="Find the references for the course, see where each is used and follow the OpenSky capstone example."
    documents={ [['References, curriculum coverage and capstone example', material]] } richMarkdown />;
}
