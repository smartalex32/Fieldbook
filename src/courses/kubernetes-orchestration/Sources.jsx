import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/kubernetes-orchestration-course-plan.md?raw';

const curriculumNotes = plan.split('## Validation and review')[0];

export default function Sources() {
  return <SourceDocuments heading="Course sources"
    description="See the curriculum cross-check, versioned references and assumptions behind the Cedar exercises."
    documents={ [['Curriculum, references and models', curriculumNotes]] } richMarkdown />;
}
