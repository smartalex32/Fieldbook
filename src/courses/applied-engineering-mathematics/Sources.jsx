import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/applied-engineering-mathematics-course-plan.md?raw';

const [, content] = plan.split('## Sources\n');
const [sources] = content.split('## Outline\n');

export default function Sources() {
  return <SourceDocuments
    heading="Applied Engineering Mathematics sources"
    description="Trace the lessons to the public mathematics and engineering references that informed them."
    documents={ [['Bibliography and coverage map', sources]] }
  />;
}
