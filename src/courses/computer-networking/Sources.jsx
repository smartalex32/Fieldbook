import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import loopback from './labs/loopback.mjs?raw';
import plan from '../../../docs/computer-networking-course-plan.md?raw';

const documents = [
  ['Loopback exercise source', '```js\n' + loopback + '```'],
  ['Curriculum coverage and source ledger', plan],
];

export default function Sources() {
  return (
    <SourceDocuments
      heading="Course sources"
      description="Find the official protocol references, curriculum cross-check and assumptions behind the Northbank exercises."
      documents={documents}
    />
  );
}
