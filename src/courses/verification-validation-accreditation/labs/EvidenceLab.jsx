import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { agreement, evidenceRecommendation, numericalEvidence } from './models.js';

export default function EvidenceLab() {
  const [use, setUse] = useState('bench');
  const [numerical, setNumerical] = useState(numericalEvidence.supported);
  const [comparison, setComparison] = useState(agreement.supported);
  const { status, reasons } = evidenceRecommendation({ inScope: use === 'bench', numerical, comparison });

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <label className="lab-control extra-control">
          <span>Requested use</span>
          <select value={use} onChange={event => setUse(event.target.value)}>
            <option value="bench">Bench screening</option>
            <option value="production">Production control</option>
          </select>
        </label>
        <label className="lab-control extra-control">
          <span>Numerical evidence</span>
          <select value={numerical} onChange={event => setNumerical(event.target.value)}>
            {Object.values(numericalEvidence).map(value => <option key={value}>{value}</option>)}
          </select>
        </label>
        <label className="lab-control extra-control">
          <span>Observed mean agreement</span>
          <select value={comparison} onChange={event => setComparison(event.target.value)}>
            {Object.values(agreement).map(value => <option key={value}>{value}</option>)}
          </select>
        </label>
      </div>
      <div aria-live="polite">
        <Metrics items={[[ 'Recommendation', status ]]} />
        <ul className="lab-caption">{reasons.map(reason => <li key={reason}>{reason}</li>)}</ul>
      </div>
      <p className="lab-caption">The fictional package holds provenance, conceptual fit, coverage and ranking
        evidence fixed for bench screening. This exercise evaluates three variable gates. An actual decision
        depends on the full package and the designated authority.</p>
    </div>
  );
}
