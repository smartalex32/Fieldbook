import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/guidance-navigation-control-course-plan.md?raw';

const documents = [['Bibliography and coverage map', plan.slice(plan.indexOf('## Sources'))]];

export default function Sources() {
  return <SourceDocuments heading="Course sources"
    description="Find the original references, curriculum coverage, lab assumptions and review record."
    documents={documents} />;
}
