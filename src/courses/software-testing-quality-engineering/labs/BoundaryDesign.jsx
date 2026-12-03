import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { CasePicker, ResultList } from './LabParts.jsx';
import { boundaryResults, depthCases } from './models.js';

const decision = accepted => accepted ? 'Accept' : 'Reject';

export default function BoundaryDesign() {
  const [selected, setSelected] = useState([-20, 1500, 4000]);
  const { results, partitions, boundaries, mismatches } = boundaryResults(selected);
  return <div className="quality-lab">
    <CasePicker label="Depth samples" cases={depthCases} selected={selected} onChange={setSelected} />
    <div aria-live="polite" aria-atomic="true">
      <Metrics items={[
        ['Partitions sampled', partitions + ' / 3'],
        ['Boundary points sampled', boundaries + ' / 4'],
        ['Oracle mismatches', mismatches],
      ]} />
    </div>
    {results.length ? <ResultList label="Selected depth test results">
      {results.map(({ depth, partition, expected, actual }) => (
        <li key={depth}>
          <strong>{depth} mm · {partition}</strong>
          <span>Expected {decision(expected)} · Observed {decision(actual)}</span>
          {actual !== expected && <span className="quality-mismatch">Mismatch</span>}
        </li>
      ))}
    </ResultList> : <p>Select a sample to compare its expected and observed decisions.</p>}
  </div>;
}
