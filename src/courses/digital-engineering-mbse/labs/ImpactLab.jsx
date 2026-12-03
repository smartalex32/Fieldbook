import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { assessImpact, impactItems } from './models.js';

export default function ImpactLab() {
  const [start, setStart] = useState('R-17');
  const [includePowerLink, setIncludePowerLink] = useState(true);
  const affected = assessImpact(start, includePowerLink);

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <label className="lab-control extra-control">
          <span>Changed artifact</span>
          <select value={start} onChange={event => setStart(event.target.value)}>
            {['R-17', 'P-03', 'IF-02', 'VC-17'].map(id => (
              <option key={id} value={id}>{id} · {impactItems[id]}</option>
            ))}
          </select>
        </label>
        <label className="lab-control" style={{ display: 'flex', alignItems: 'center' }}>
          <input type="checkbox" checked={includePowerLink} onChange={event => setIncludePowerLink(event.target.checked)} />
          Include sampling-to-power dependency
        </label>
      </div>
      <div aria-live="polite">
        <Metrics items={affected.map(({ id, via, reason }) => [id + ' · ' + impactItems[id], reason + ' · via ' + via])} />
      </div>
      <p className="lab-caption">This limited graph follows directed change-review links and lists the first path found
        to each artifact. Its output lists what to review. Owners decide the order. Missing relationships can hide affected artifacts.</p>
    </div>
  );
}
