import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import coursePlan from '../../../docs/rf-electromagnetic-engineering-course-plan.md?raw';

const documents = [['Course plan and coverage map', coursePlan]];

export default function Sources() {
  return <SourceDocuments heading="Course sources"
    description="Find the references, curriculum coverage map, model assumptions and review status."
    documents={documents} richMarkdown />;
}
