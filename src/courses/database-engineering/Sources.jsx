import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/database-engineering-course-plan.md?raw';

const sources = plan.slice(plan.indexOf('## Sources'), plan.indexOf('## Outline')).trim();

export default function Sources() {
  return <SourceDocuments heading="Course sources"
    description="Trace each topic to its curriculum and engine references."
    documents={ [['Sources and coverage map', sources]] } richMarkdown />;
}
