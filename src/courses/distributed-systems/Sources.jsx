import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/distributed-systems-course-plan.md?raw';
import replay from './labs/replay.mjs?raw';

const replayDocument = [
  'From the Fieldbook repository root, run:',
  '    node src/courses/distributed-systems/labs/replay.mjs',
  'The fixtures use only in-memory synthetic data. The output is a starting point for the capstone evidence table.',
  ['\x60\x60\x60js', replay, '\x60\x60\x60'].join('\n'),
].join('\n\n');

export default function Sources() {
  return (
    <SourceDocuments
      heading="Course sources"
      description="Inspect the curriculum coverage, source references, reproducible fixtures and model assumptions."
      documents={[[ 'Curriculum and source ledger', plan ], ['Node replay exercise', replayDocument]]}
      richMarkdown
    />
  );
}
