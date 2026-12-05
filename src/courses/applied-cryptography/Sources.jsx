import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/applied-cryptography-course-plan.md?raw';

export default function Sources() {
  return <SourceDocuments
    heading="Applied Cryptography sources"
    description="Trace lessons to two independent textbooks, check standards editions and find the assumptions behind worked reference values."
    documents={[['Coverage map and source verification', plan.replace(/^# [^\n]*\n\n/, '')]]}
    richMarkdown
  />;
}
