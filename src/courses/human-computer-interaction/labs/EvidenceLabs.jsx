import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Choice, Range } from './Controls.jsx';
import { alarmEvents, alarmQueue, pilot, studySummary } from './models.js';

const rationalised = alarmQueue(alarmEvents);

export function AlarmLab() {
  const [mode, setMode] = useState('raw');
  const [acknowledged, setAcknowledged] = useState(false);
  const rows = mode === 'raw' ? alarmEvents : rationalised;
  return <div className="ux-lab">
    <Choice label="One-minute replay view" value={mode} onChange={setMode}
      options={ [['raw', 'Raw messages'], ['queue', 'Rationalised queue']] } />
    <Metrics items={[
      ['Raw events in ledger', alarmEvents.length],
      ['Rows in current view', rows.length],
      ['Distinct actionable conditions', rationalised.length],
    ]} />
    <div className="ux-scroll ux-events" tabIndex={0} role="region" aria-label="Replay entries">
      <table>
        <caption>{mode === 'raw' ? 'Events by recorded time' : 'Active conditions by first occurrence'}</caption>
        <thead><tr><th scope="col">Second</th><th scope="col">Condition</th><th scope="col">Action and state</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.second}>
          <td>{row.second}</td><th scope="row">{row.title}{row.repeats > 1 && ' · ' + row.repeats + ' occurrences'}</th>
          <td>{row.action ?? 'Log only'}{row.priority && <><br />{row.priority} · {row.response}</>}
            {row.key === 'north-outage' && (acknowledged ? ' · Acknowledged, still active' : ' · Unacknowledged')}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <button type="button" className="button" aria-disabled={acknowledged}
      onClick={() => { if (!acknowledged) setAcknowledged(true); }}>Acknowledge North 07 outage</button>
    <p role="status">{acknowledged && 'North 07 outage acknowledged. The feed remains stale.'}</p>
  </div>;
}

export function EvaluationLab() {
  const [version, setVersion] = useState('a');
  const [cutoff, setCutoff] = useState(45);
  const attempts = pilot[version];
  const result = studySummary(attempts, cutoff);
  return <div className="ux-lab">
    <div className="ux-inline">
      <Choice label="Prototype" value={version} onChange={setVersion} options={ [['a', 'A · generic status'], ['b', 'B · explicit freshness']] } />
      <Range label="Exploratory time cutoff" unit="s" min={25} max={60} value={cutoff} onChange={setCutoff} />
    </div>
    <Metrics items={[
      ['Unassisted success', result.successes + ' / ' + result.attempts],
      ['Timely unassisted success', result.timely + ' / ' + result.attempts],
      ['Median time among successes', result.median + ' s'],
      ['Mean SUS score', result.meanSus.toFixed(1) + ' / 100'],
    ]} />
    <div className="ux-scroll">
      <table>
        <caption>Scripted sessions for prototype {version.toUpperCase()}</caption>
        <thead><tr><th scope="col">Session</th><th scope="col">Outcome</th><th scope="col">Elapsed (s)</th></tr></thead>
        <tbody>{attempts.map((attempt, index) => <tr key={index}>
          <th scope="row">{index + 1}</th><td>{attempt.result}</td><td>{attempt.time}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <p>OS-UX-02 predefines 45 s. Moving the lab cutoff explores sensitivity and does not change the criterion.</p>
  </div>;
}
