import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/graph-theory-network-science-course-plan.md?raw';
import python from './examples/service-mesh.py?url&no-inline';
import javascript from './examples/graph-basics.mjs?url&no-inline';
import './labs/graph-labs.css';

export default function Sources() {
  return <>
    <SourceDocuments heading="Course sources" description="Find the references, coverage map, notation and model assumptions."
      documents={[[ 'Course plan and source inventory', plan ]]} richMarkdown />
    <section className="markdown graph-downloads" aria-label="Runnable examples">
      <h2>Runnable examples</h2>
      <p><a href={python} download="service-mesh.py">Download the Python and NetworkX service-mesh study</a></p>
      <p>Use Python 3.11 or later. In your Python environment, run <code>python -m pip install networkx numpy scipy</code>,
        then <code>python service-mesh.py</code>. The script checks structural witnesses and reports the capstone’s seeded comparisons.</p>
      <p><a href={javascript} download="graph-basics.mjs">Download the JavaScript graph examples</a></p>
      <p>Run <code>node graph-basics.mjs</code> with Node.js 24 or later. It needs no packages and prints
        the mesh degree check, directed reachability and the first PageRank step on a two-page graph.</p>
    </section>
  </>;
}
