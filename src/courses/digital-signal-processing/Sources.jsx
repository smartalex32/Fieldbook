import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/digital-signal-processing-course-plan.md?raw';

const documents = [['Bibliography, coverage and course plan', plan]];

export default function Sources() {
  return <SourceDocuments heading="Course sources"
    description="Find the primary teaching references, topic coverage and lab assumptions."
    documents={documents} />;
}
