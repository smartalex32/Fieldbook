import React, { useState } from 'react';
import { Axes, Legend, Metrics, color } from '../../../components/lab/PlotKit.jsx';
import { advanceCutover, compareCutover, initialCutover, initialEvidence, phases, rollBackCutover } from './cutover.js';
import ScrollableTable from './ScrollableTable.jsx';
import '../modernization.css';

function RoutePlot({ phase }) {
  const current = phases[phase];
  return <div className="modern-route-plot">
    <Axes responsive label={'Live routes by phase. Current phase ' + current.label + ', candidate share ' + current.share + ' percent.'}
      xLabel="Phase number" yLabel="Candidate share (%)" xTicks={[1, 2, 3, 4, 5]} yTicks={[0, 10, 50, 100]}
      xDomain={[0.7, 5.3]} yDomain={[-10, 110]}>
      {(x, y) => {
        const planned = phases.map(({ share }, index) => x(index + 1) + ',' + y(share)).join(' ');
        return <>
          <polyline points={planned} fill="none" stroke={color.teal} strokeWidth="3" strokeDasharray="6 5" />
          <circle cx={x(phase + 1)} cy={y(current.share)} r="6" fill={color.lime} stroke="var(--plot)" strokeWidth="2" />
        </>;
      }}
    </Axes>
    <Legend items={[['Planned sequence (dashed)', color.teal], ['Current route (point)', color.lime]]} />
    <p className="modern-limits">1 Baseline · 2 Shadow · 3 Canary · 4 Cutover · 5 Retired</p>
  </div>;
}

export default function WorkshopCutover() {
  const [state, setState] = useState(initialCutover);
  const [evidence, setEvidence] = useState(initialEvidence);
  const set = (key, value) => setEvidence(previous => ({ ...previous, [key]: value }));
  const current = phases[state.phase];
  const next = phases[state.phase + 1];
  const compare = compareCutover(state.phase, evidence);

  return <div className="modern-lab">
    <p>Harbour Workshop starts with every request on the earlier path. Choose a case, start shadowing and see which evidence permits more live traffic.</p>
    <div className="modern-lab-controls">
      <label>
        Candidate case
        <select value={evidence.caseId} onChange={event => set('caseId', event.target.value)} disabled={state.phase > 0}>
          <option value="fee">Java fee quote</option>
          <option value="notice">TypeScript loan notice</option>
        </select>
      </label>
      <label>
        Comparison evidence
        <select value={evidence.observation} onChange={event => set('observation', event.target.value)} disabled={!next}>
          <option value="divergent">Divergent</option>
          <option value="missing">Missing</option>
          <option value="matching">Matching</option>
        </select>
      </label>
      <label className="modern-checkbox">
        <input type="checkbox" checked={evidence.overlap} onChange={event => set('overlap', event.target.checked)} disabled={!next} />
        One compatible writer during overlap
      </label>
      <label className="modern-checkbox">
        <input type="checkbox" checked={evidence.earlierReadable} onChange={event => set('earlierReadable', event.target.checked)} disabled={!next} />
        Earlier path can read and safely write current data
      </label>
      <label className="modern-checkbox">
        <input type="checkbox" checked={evidence.retirementReady} onChange={event => set('retirementReady', event.target.checked)} disabled={!next} />
        All consumers verified, window complete and new recovery rehearsed
      </label>
      <div className="modern-lab-actions">
        <button type="button" className="button" disabled={!next} onClick={() => setState(previous => advanceCutover(previous, evidence))}>{next ? {
          Shadow: 'Start shadow',
          Canary: 'Attempt canary',
          Cutover: 'Attempt cutover',
          Retired: 'Attempt retirement',
        }[next.label] : 'Retirement complete'}</button>
        <button type="button" className="button" disabled={state.phase < 2}
          onClick={() => setState(previous => rollBackCutover(previous, evidence))}>Request rollback</button>
      </div>
    </div>
    <Metrics items={[
      ['Current phase', current.label],
      ['Earlier live share', (100 - current.share) + '%'],
      ['Candidate live share', current.share + '%'],
    ]} />
    <p className="modern-decision" role="status"><strong>{state.decision}.</strong> {state.message}</p>
    <div className="modern-lab-results">
      <RoutePlot phase={state.phase} />
      <ScrollableTable label="Cutover comparison table">
        <table>
          <caption>Evidence at {current.label}</caption>
          <thead><tr><th scope="col">Check</th><th scope="col">Expected</th><th scope="col">Observed</th><th scope="col">Result</th></tr></thead>
          <tbody>{compare.map(row => <tr key={row.check}>
            <th scope="row">{row.check}</th>
            <td>{row.expected}</td>
            <td>{row.observed ?? 'Missing'}</td>
            <td>{row.status}</td>
          </tr>)}</tbody>
        </table>
      </ScrollableTable>
    </div>
    <p className="modern-limits">The graph shows a planned route and the current phase. The canary uses a fixed 10% of live requests. Inputs represent supplied observations for the current decision window. The model uses exact comparisons and a simplified writer and recovery drill. It does not estimate field exposure or exercise a production system.</p>
  </div>;
}
