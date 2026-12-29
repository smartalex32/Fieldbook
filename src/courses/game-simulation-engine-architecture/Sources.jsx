import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/game-simulation-engine-architecture-course-plan.md?raw';
import benchmarkUrl from './examples/benchmark.js?url&no-inline';
import colonyUrl from './examples/colony.js?url&no-inline';
import demoUrl from './examples/headless-demo.js?url&no-inline';
import geometryUrl from './examples/hex-world.js?url&no-inline';
import './labs/labs.css';

const sourcesStart = plan.indexOf('## Sources');
const coverageStart = plan.indexOf('## Coverage map');
const outlineStart = plan.indexOf('## Outline');

export default function Sources() {
  return <>
    <SourceDocuments heading="Game & Simulation Engine Architecture sources"
      description="Inspect the versioned references and the curriculum topics they support."
      documents={[
        ['References and inspection dates', plan.slice(sourcesStart, coverageStart)],
        ['Curriculum coverage', plan.slice(coverageStart, outlineStart)],
      ]} />
    <section className="markdown engine-downloads">
      <h2>Reedbank headless fixture</h2>
      <p>Download the four files to one directory and run <code>node headless-demo.js</code> with Node 24 or later.
        The fixture compares two inputs, checks save and replay continuation and measures the fixed-tick workload without drawing.</p>
      <ul>
        <li><a href={demoUrl} download="headless-demo.js">Headless demonstration</a></li>
        <li><a href={colonyUrl} download="colony.js">Colony simulation</a></li>
        <li><a href={geometryUrl} download="hex-world.js">Terrain and hex routes</a></li>
        <li><a href={benchmarkUrl} download="benchmark.js">Headless benchmark</a></li>
      </ul>
    </section>
  </>;
}
