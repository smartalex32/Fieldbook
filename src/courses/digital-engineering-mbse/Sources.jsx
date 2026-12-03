import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import coursePlan from '../../../docs/digital-engineering-mbse-course-plan.md?raw';

const documents = [['Sources and curriculum map', coursePlan.slice(coursePlan.indexOf('## Sources'), coursePlan.indexOf('## Outline')).trim()]];

export default function Sources() {
  return (
    <SourceDocuments
      heading="Course sources"
      description="Find the standards, guidance and independent curriculum outlines used in the course."
      documents={documents}
      richMarkdown
    />
  );
}
