import React, { useState } from 'react';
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
    <dl className="quality-comparison" aria-live="polite" aria-atomic="true">
      <div>
        <dt>Branch coverage</dt>
        <dd>{coverage * 50}%
          <span className="quality-bar" aria-hidden="true"><span style={{ width: coverage * 50 + '%' }} /></span>
        </dd>
      </div>
      <div>
        <dt>Mutants detected</dt>
        <dd>{killed} / {results.length}
          <span className="quality-bar quality-bar-detection" aria-hidden="true">
            <span style={{ width: killed * 100 / results.length + '%' }} />
          </span>
        </dd>
      </div>
    </dl>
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
