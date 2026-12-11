import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { chooseProvider, recoverWrite } from './models.js';

export default function RecoveryLab() {
  const [lostAcknowledgement, setLost] = useState(true);
  const [stableKey, setKey] = useState(true);
  const [retryAllowed, setRetry] = useState(true);
  const [changedParameters, setChangedParameters] = useState(false);
  const [retryWaitSeconds, setRetryWait] = useState(1);
  const [primaryAvailable, setPrimary] = useState(true);
  const [localOnly, setLocal] = useState(false);
  const [eventNumber, setEventNumber] = useState(1);
  const result = recoverWrite({ lostAcknowledgement, stableKey, retryAllowed, changedParameters, retryWaitSeconds });
  const eventIndex = Math.min(eventNumber, result.events.length);
  const provider = chooseProvider([
    { name: 'Local runner', available: primaryAvailable, tools: true, local: true, cents: 2 },
    { name: 'Compatible hosted runner', available: true, tools: true, local: false, cents: 4 },
    { name: 'Drafting-only runner', available: true, tools: false, local: true, cents: 1 },
  ], { needsTools: true, localOnly, remainingCents: 5 });

  return <div className="extra-lab">
    <p className="lab-caption">Synthetic recovery events and routing policies</p>
    <div className="lab-controls">
      <label className="lab-toggle"><input type="checkbox" checked={lostAcknowledgement} onChange={event => setLost(event.target.checked)} /> Lose acknowledgement after commit</label>
      <label className="lab-toggle"><input type="checkbox" checked={stableKey} onChange={event => setKey(event.target.checked)} /> Reuse the operation key</label>
      <label className="lab-toggle"><input type="checkbox" checked={retryAllowed} onChange={event => setRetry(event.target.checked)} /> Allow one retry</label>
      <label className="lab-toggle"><input type="checkbox" checked={changedParameters} onChange={event => setChangedParameters(event.target.checked)} /> Change the fixture on retry</label>
      <Slider name="Delay before retry (s)" min={0} max={8} value={retryWaitSeconds} onChange={setRetryWait} />
    </div>
    <Metrics items={[[ 'Write attempts', result.attempts], ['Destination records', result.effects], ['Outcome', result.outcome]]} />
    <Slider name="Recovery event" min={1} max={result.events.length} value={eventIndex} onChange={setEventNumber} />
    <ol>{result.events.map((event, index) => <li key={event} aria-current={index + 1 === eventIndex ? 'step' : undefined}>
      {index + 1 === eventIndex ? <strong>{event}</strong> : event}
    </li>)}</ol>
    <div className="lab-controls">
      <label className="lab-toggle"><input type="checkbox" checked={primaryAvailable} onChange={event => setPrimary(event.target.checked)} /> Local runner available</label>
      <label className="lab-toggle"><input type="checkbox" checked={localOnly} onChange={event => setLocal(event.target.checked)} /> Local processing required</label>
    </div>
    <Metrics items={[[ 'Next request', provider?.name ?? 'Hold for a compatible runner']]} />
    <p>The fixture destination remembers keys and checks request parameters. The delay represents a scheduled wait, so the browser responds immediately. The separate routing example requires a tool contract and a five-cent budget. A real deployment must handle races, timeouts and key retention.</p>
  </div>;
}
