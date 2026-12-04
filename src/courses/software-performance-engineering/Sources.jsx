import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/software-performance-engineering-course-plan.md?raw';
import workload from './capstone/station.py?url&no-inline';
import oracle from './capstone/station-v1.json?url&no-inline';

export default function Sources() {
  return <>
    <SourceDocuments
      heading="Software Performance Engineering sources"
      description="Find the curriculum sources, lab assumptions and runnable example verification."
      documents={[[ 'Curriculum and source ledger', plan.slice(plan.indexOf('\n') + 1) ]]}
      richMarkdown
    />
    <div className="markdown">
      <h2>Station lookup capstone files</h2>
      <p>Save both files in the same directory and run the commands in the capstone.</p>
      <ul>
        <li><a href={workload} download="station.py">Download the Python harness</a></li>
        <li><a href={oracle} download="station-v1.json">Download the versioned fixture and oracle</a></li>
      </ul>
    </div>
  </>;
}
