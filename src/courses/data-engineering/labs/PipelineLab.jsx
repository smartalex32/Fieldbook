import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Select, Toggle } from './controls.jsx';
import { sensorPipeline } from './models.js';

const stages = [
  ['received', 'Received observations'],
  ['validated', 'Validated observations'],
  ['joined', 'Candidate join'],
  ['release', 'Release decision'],
];

export default function PipelineLab({ initialStage = 'received' }) {
  const [stage, setStage] = useState(initialStage);
  const [duplicateStation, setDuplicateStation] = useState(false);
  const result = sensorPipeline(duplicateStation);
  const joined = stage === 'joined';
  const received = stage === 'received';

  return <div>
    <div className="sensor-controls">
      <Select name="Pipeline stage" value={stage} options={stages} onChange={setStage} />
      <Toggle name="Duplicate station A" checked={duplicateStation} onChange={setDuplicateStation} />
    </div>
    <div aria-live="polite">
      <Metrics items={[
        ['Received', result.records.length],
        ['Accepted', result.accepted.length],
        ['Replays', result.replayed],
        ['Quarantined', result.quarantined],
        ['Joined rows', result.joined.length],
      ]} />
      {stage === 'release' ? <p>
        <strong>{result.publishable ? 'Release allowed.' : 'Release blocked.'}</strong>{' '}
        {result.publishable
          ? `The ${result.accepted.length} accepted observations average ${result.meanKelvins} K.`
          : 'Station A is not unique in the dimension. Repair the dimension and validate a new join.'}
      </p> : <table className="sensor-lab-table">
        <caption>{stages.find(([id]) => id === stage)[1]}</caption>
        <thead>
          <tr><th scope="col">Key</th><th scope="col">Temperature</th><th scope="col">{joined ? 'Match' : 'Attempt'}</th></tr>
        </thead>
        <tbody>
          {(joined ? result.joined : result.records).map((row, index) => <tr key={index}>
            <th scope="row">{row.key ?? `No key (${row.station}, ${JSON.stringify(row.sequence) ?? 'missing'})`}</th>
            <td>{received ? (row.value === null ? 'Missing' : `${row.value} ${row.unit}`) :
              (row.kelvins === undefined ? '—' : `${row.kelvins} K`)}</td>
            <td>{joined ? row.match : (received ? row.attempt : `${row.attempt} · ${row.status} · ${row.reason}`)}</td>
          </tr>)}
        </tbody>
      </table>}
    </div>
    <p className="sensor-lab-note">The fixture keeps six input attempts in memory. Attempt 6 sends the text "2" as its sequence. Only positive safe integers can form a key. The release requires exactly one station match per accepted observation.</p>
  </div>;
}
