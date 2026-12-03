import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import sourceAudit from '../../../docs/source-audit.md?raw';
import crosscheck from '../../../docs/curriculum-crosscheck.md?raw';

const documents = [
  ['Source inventory', sourceAudit],
  ['Curriculum cross-check', crosscheck],
];

export default function Sources() {
  return (
    <SourceDocuments
      heading="Course sources"
      description="Trace the lessons to the coursebooks, answer keys, and public radar references."
      documents={documents}
    />
  );
}
