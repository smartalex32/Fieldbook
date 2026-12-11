import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { chooseProvider, recoverWrite } from './models.js';

export default function RecoveryLab() {
  const [lostAcknowledgement, setLost] = useState(true);
  const [stableKey, setKey] = useState(true);
  const [retryAllowed, setRetry] = useState(true);
  const [primaryAvailable, setPrimary] = useState(true);
  const [localOnly, setLocal] = useState(false);
  const result = recoverWrite({ lostAcknowledgement, stableKey, retryAllowed });
  const provider = chooseProvider([
    { name: 'Local runner', available: primaryAvailable, tools: true, local: true, cents: 2 },
    { name: 'Compatible hosted runner', available: true, tools: true, local: false, cents: 4 },
    { name: 'Drafting-only runner', available: true, tools: false, local: true, cents: 1 },
  ], { needsTools: true, localOnly, remainingCents: 5 });

  return <>
    <div className="lab-controls">
      <label><input type="checkbox" checked={lostAcknowledgement} onChange={event => setLost(event.target.checked)} /> Lose acknowledgement after commit</label>
      <label><input type="checkbox" checked={stableKey} onChange={event => setKey(event.target.checked)} /> Reuse the operation key</label>
      <label><input type="checkbox" checked={retryAllowed} onChange={event => setRetry(event.target.checked)} /> Allow one retry</label>
    </div>
    <Metrics items={[[ 'Write attempts', result.attempts], ['Destination records', result.effects], ['Outcome', result.outcome]]} />
    <ol>{result.events.map(event => <li key={event}>{event}</li>)}</ol>
    <div className="lab-controls">
      <label><input type="checkbox" checked={primaryAvailable} onChange={event => setPrimary(event.target.checked)} /> Local runner available</label>
      <label><input type="checkbox" checked={localOnly} onChange={event => setLocal(event.target.checked)} /> Local processing required</label>
    </div>
    <Metrics items={[[ 'Next request', provider?.name ?? 'Hold for a compatible runner']]} />
    <p>The fixture destination remembers operation keys. The separate routing example requires a certain tool contract and a five-cent budget. Its runner records are synthetic. A real deployment must handle races, timeouts and the destination’s key retention.</p>
  </>;
}
