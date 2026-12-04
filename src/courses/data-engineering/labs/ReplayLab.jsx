import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Select, Toggle } from './controls.jsx';
import { deliveryTrace } from './models.js';

const strategies = [
  ['append', 'Append then save progress'],
  ['replace', 'Replace by key then save progress'],
  ['progress-first', 'Save progress before writing'],
  ['transaction', 'Commit both in Kafka'],
];

export default function ReplayLab() {
  const [strategy, setStrategy] = useState('append');
  const [crash, setCrash] = useState(true);
  const { rows, nextOffset, steps } = deliveryTrace(strategy, crash);
  return <div>
    <div className="sensor-controls">
      <Select name="Write strategy" value={strategy} options={strategies} onChange={setStrategy} />
      <Toggle name="Simulate crash at the indicated boundary" checked={crash} onChange={setCrash} />
    </div>
    <div aria-live="polite">
      <Metrics items={[['Visible output rows', rows], ['Committed next offset', nextOffset]]} />
      <table className="sensor-lab-table">
        <caption>Recovery from input offset 12</caption>
        <thead><tr><th scope="col">Action</th><th scope="col">Rows</th><th scope="col">Next offset</th></tr></thead>
        <tbody>{steps.map(step => <tr key={step.action}>
          <th scope="row">{step.action}</th><td>{step.rows}</td><td>{step.nextOffset}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <p className="sensor-lab-note">The trace models one partition, one input and committed visibility. Kafka mode commits output and progress within Kafka. External writes require a separate contract.</p>
  </div>;
}
