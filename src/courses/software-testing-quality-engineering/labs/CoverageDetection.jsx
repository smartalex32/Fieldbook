import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { CasePicker, ResultList } from './LabParts.jsx';
import { correctionCases, correctionResults } from './models.js';

export default function CoverageDetection() {
  const [selected, setSelected] = useState([999, 1001]);
  const [oracle, setOracle] = useState('integer');
  const { coverage, results, killed } = correctionResults(selected, oracle === 'exact');
  return <div className="quality-lab">
    <div className="lab-controls">
      <CasePicker label="Depth samples" cases={correctionCases} selected={selected} onChange={setSelected} />
      <label className="lab-control quality-select">
        Assertion
        <select value={oracle} onChange={event => setOracle(event.target.value)}>
          <option value="integer">Result is an integer</option>
          <option value="exact">Result equals the expected depth</option>
        </select>
      </label>
    </div>
    <p>The reference adds 10 mm to depths above 1000 mm. The exact expectations at 999, 1000 and 1001 mm are 999, 1000 and 1011 mm respectively.</p>
    <div aria-live="polite" aria-atomic="true">
      <Metrics items={[
        ['Branch coverage', (coverage * 50) + '%'],
        ['Mutants detected', killed + ' / ' + results.length],
      ]} />
    </div>
    <ResultList label="Mutation results">
      {results.map(({ label, detectedBy }) => (
        <li key={label}>
          <strong>{label}</strong>
          <span>{detectedBy.length ? 'Detected at ' + detectedBy.join(', ') + ' mm' : 'Survives'}</span>
        </li>
      ))}
    </ResultList>
  </div>;
}
