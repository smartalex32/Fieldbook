import React, { useLayoutEffect, useRef, useState } from 'react';
import { Axes, Legend, Metrics, color } from '../../../components/lab/PlotKit.jsx';
import { advanceCutover, changeCutoverEvidence, compareCutover, initialCutover, phases, recordCutoverWindow, rollBackCutover } from './cutover.js';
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
  const advanceButton = useRef(null);
  const rollbackButton = useRef(null);
  const { evidence, windows } = state;
  const set = (key, value) => setState(previous => changeCutoverEvidence(previous, key, value));
  const current = phases[state.phase];
  const next = phases[state.phase + 1];
  const compare = compareCutover(state);

  useLayoutEffect(() => {
    if (state.decision === 'Rolled back') advanceButton.current.focus();
    if (state.decision === 'Retirement approved') rollbackButton.current.focus();
  }, [state.decision]);

  return <div className="modern-lab">
    <p>Choose a case and start shadowing. Record observations for the shadow window before exposing the canary, then record a separate window for the live candidate cohort.</p>
    <div className="modern-lab-controls">
      <label>
        Candidate case
        <select value={evidence.caseId} onChange={event => set('caseId', event.target.value)} disabled={state.phase > 0}>
          <option value="fee">Java fee quote</option>
          <option value="notice">TypeScript loan notice</option>
        </select>
      </label>
      <label>
        Boundary observation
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
        <input type="checkbox" checked={evidence.earlierCompatible} onChange={event => set('earlierCompatible', event.target.checked)} disabled={!next} />
        Supplied drill result says the earlier path can read and safely write current data
      </label>
      <label className="modern-checkbox">
        <input type="checkbox" checked={evidence.retirementReady} onChange={event => set('retirementReady', event.target.checked)} disabled={next?.label !== 'Retired'} />
        All consumers verified, window complete and new recovery rehearsed
      </label>
      <div className="modern-lab-actions">
        {current.window && <button type="button" className="button" onClick={() => setState(recordCutoverWindow)}>
          Record {current.window.toLowerCase()}
        </button>}
        <button ref={advanceButton} type="button" className="button" disabled={!next} onClick={() => setState(advanceCutover)}>{next ? {
          Shadow: 'Start shadow',
          Canary: 'Attempt canary',
          Cutover: 'Attempt cutover',
          Retired: 'Attempt retirement',
        }[next.label] : 'Retirement complete'}</button>
        <button ref={rollbackButton} type="button" className="button" disabled={state.phase < 2}
          onClick={() => setState(rollBackCutover)}>Request rollback</button>
      </div>
    </div>
    <Metrics items={[
      ['Current phase', current.label],
      ['Earlier live share', (100 - current.share) + '%'],
      ['Candidate live share', current.share + '%'],
      ['Recorded windows', Object.keys(windows).filter(window => windows[window]).join(' · ') || 'None'],
    ]} />
    <p className="modern-decision" role="status"><strong>{state.decision}.</strong> {state.message}</p>
    <div className="modern-lab-results">
      <RoutePlot phase={state.phase} />
      <ScrollableTable label="Cutover comparison table">
        <table>
          <caption>{current.window
            ? current.window + (windows[current.window] ? ' recorded' : ' awaiting record')
            : 'Evidence at ' + current.label}</caption>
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
    <p className="modern-limits">The canary uses a fixed 10% of live requests. Window records capture supplied observations from the controls. The drill checkbox supplies the earlier path’s current compatibility result. To rehearse reconciliation of individual writes, use the operation ledger in the recovery lesson.</p>
  </div>;
}
