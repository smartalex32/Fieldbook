import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/data-engineering-course-plan.md?raw';

export default function Sources() {
  return <SourceDocuments
    heading="Coverage map"
    description="Trace Data Engineering lessons to the Berkeley outcomes, the independent textbook outline and the technical specifications."
    documents={[['Curriculum, source inventory and verification', plan.replace(/^# [^\n]*\n\n/, '')]]}
    richMarkdown
  />;
}
