import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/data-engineering-course-plan.md?raw';

export default function Sources() {
  return <SourceDocuments
    heading="Data Engineering sources"
    description="Trace course scope to curriculum anchors and the CMU lecture map, and check technical behaviour in the linked specifications and experiments."
    documents={[['Curriculum, source inventory and verification', plan.replace(/^# [^\n]*\n\n/, '')]]}
    richMarkdown
  />;
}
