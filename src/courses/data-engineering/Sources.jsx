import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/data-engineering-course-plan.md?raw';

export default function Sources() {
  return <SourceDocuments
    heading="Data Engineering sources"
    description="Trace Data Engineering lessons to the Berkeley outcomes, the Reis–Housley textbook outline, the CMU database lectures and the technical specifications."
    documents={[['Curriculum, source inventory and verification', plan.replace(/^# [^\n]*\n\n/, '')]]}
    richMarkdown
  />;
}
