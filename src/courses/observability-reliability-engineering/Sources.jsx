import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/observability-reliability-engineering-course-plan.md?raw';
import runner from './capstone/station-replay.mjs?url&no-inline';
import model from './capstone/station-model.mjs?url&no-inline';
import oracle from './capstone/station-oracle-v1.json?url&no-inline';

export default function Sources() {
  return <>
    <SourceDocuments
      heading="Observability & Reliability Engineering sources"
      description="Find the coverage map, reference evidence, model assumptions and course verification."
      documents={[[ 'Curriculum and source ledger', plan.slice(plan.indexOf('\n') + 1) ]]}
      richMarkdown
    />
    <section className="markdown">
      <h2>Station readings replay</h2>
      <p>Save the runner, model and expected results in the same directory.</p>
      <ul>
        <li><a href={runner} download="station-replay.mjs">Download the runner</a></li>
        <li><a href={model} download="station-model.mjs">Download the model</a></li>
        <li><a href={oracle} download="station-oracle-v1.json">Download the expected results</a></li>
      </ul>
    </section>
  </>;
}
