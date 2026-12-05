import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Select, Toggle } from './controls.jsx';
import { simulateToolRun } from './models.js';

export default function ToolLab() {
  const [scenario, setScenario] = useState('timeout');
  const [limit, setLimit] = useState(1);
  const [approved, setApproved] = useState(false);
  const { status, attempts, events } = simulateToolRun(scenario, limit, approved);
  return <>
    <div className="lab-controls">
      <Select name="Scenario" value={scenario} onChange={setScenario} options={ [
        ['read', 'Authorised read'], ['timeout', 'First read times out'], ['denied', 'Record access denied'], ['approval', 'Read awaiting approval'],
      ]} />
      <Slider name="Attempt cap (calls)" min={0} max={3} value={limit} onChange={setLimit} />
      {scenario === 'approval' && <Toggle name="Approval matches proposal" checked={approved} onChange={setApproved} />}
    </div>
    <Metrics items={ [['Final state', status], ['Attempts charged', attempts]]} />
    <ol>{events.map(event => <li key={event}>{event}</li>)}</ol>
    <p>The decisions and timeout are fixed fixtures. The event list represents the state a deployed controller would persist.</p>
  </>;
}
