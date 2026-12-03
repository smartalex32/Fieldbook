import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/devsecops-ci-cd-course-plan.md?raw';

export default function Sources() {
  return <SourceDocuments heading="Course sources" description="Find the primary references, curriculum coverage and lab assumptions."
    richMarkdown documents={ [['References and course plan', plan]] } />;
}
