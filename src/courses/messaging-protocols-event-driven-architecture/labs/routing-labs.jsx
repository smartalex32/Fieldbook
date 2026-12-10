import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Check, integer, Ledger, Limits, Select } from './LabControls.jsx';
import { deliveryContracts, deliveryFailures, deliveryTrace, partitionScenario, routeMessage, routingMessages, routingModels } from './models.js';

const routingOptions = Object.fromEntries(Object.entries(routingModels).map(([id, model]) => [id, model.label]));

export function Routing() {
  const [model, setModel] = useState('mqtt');
  const [message, setMessage] = useState('tide');
  const result = routeMessage(model, message);
  return <>
    <div className="messaging-controls">
      <Select label="Routing model" value={model} options={routingOptions} onChange={setModel} />
      <Select label="Published message" value={message} options={Object.fromEntries(routingMessages.map(id => [id, routeMessage(model, id).topic]))} onChange={setMessage} />
    </div>
    <Metrics items={[[ 'Published route', result.topic ], ['Matched deliveries', result.deliveries], ['Delivery mode', result.mode]]} />
    <div className="messaging-status"><strong>Application path</strong><br />Publisher → {routingOptions[model]} → subscriptions</div>
    <ul className="messaging-cards" aria-label="Subscription routes">
      {result.rows.map(row => <li key={row.subscriber} data-status={row.status}>
        <strong>{row.subscriber}</strong><p><code>{row.pattern}</code></p><p>{row.status}</p>
      </li>)}
    </ul>
    <Ledger title="Inspect routing decisions" headings={['Subscription', 'Filter or binding', 'Group', 'Outcome']}
      rows={result.rows.map(row => [row.subscriber, row.pattern, row.group ?? 'Independent', row.status])} />
    <Limits>Four fixed publications and six subscription entries per model. A shared group uses one deterministic winner here. This lab applies valid filters only and leaves out permissions, queue state, and retained publications.</Limits>
  </>;
}

const partitionLabels = partitions => partitions.length ? partitions.map(index => 'P' + index).join(', ') : 'None';

export function Partitions() {
  const [partitions, setPartitions] = useState(6);
  const [consumers, setConsumers] = useState(4);
  const [keyStrategy, setKey] = useState('station');
  const [failFirst, setFail] = useState(false);
  const result = partitionScenario({ partitions, consumers, keyStrategy, failFirst });
  return <>
    <div className="messaging-controls">
      <Slider name="Partitions" value={partitions} min={1} max={8} onChange={setPartitions} />
      <Slider name="Consumers" value={consumers} min={1} max={8} onChange={setConsumers} />
      <Select label="Partition key strategy" value={keyStrategy}
        options={{ station: 'Stable station key', roundRobin: 'Round-robin without a station key' }} onChange={setKey} />
      <Check label="Fail consumer C1" checked={failFirst} onChange={setFail} />
    </div>
    <Metrics items={[
      ['Active owners', result.active], ['Idle consumers', result.idle],
      ['Stations kept on one partition', `${result.orderedStations} of 6`],
      ['Peak load vs. even share', result.active ? `${integer(result.skew)}×` : 'No active owner'],
    ]} />
    <ul className="messaging-cards" aria-label="Consumer assignments">
      {result.consumers.map(consumer => <li key={consumer.name}>
        <strong>{consumer.name} · {consumer.status}</strong>
        <p>{partitionLabels(consumer.partitions)} · {consumer.messages} records</p>
      </li>)}
    </ul>
    <Ledger title="Inspect partition owners" headings={['Partition', 'Records', 'Owner']}
      rows={result.perPartition.map((count, index) => [
        'P' + index, count, result.consumers.find(consumer => consumer.partitions.includes(index))?.name ?? 'Unassigned',
      ])} />
    <Ledger title="Inspect station placement" headings={['Station', 'Partitions']}
      rows={Object.entries(result.stationPartitions).map(([station, list]) => [station, partitionLabels(list)])} />
    <Limits>Six stations emit 44 fixed records. The range assignment balances partition counts. The teaching hash is deterministic and may differ from a real client. Rebalancing takes effect immediately. One partition gives a place to enforce station order, while parallel application effects can still finish out of order.</Limits>
  </>;
}

const lanes = ['Producer', 'Broker', 'Consumer', 'Store'];
const laneX = lane => 54 + lanes.indexOf(lane) * 106;

function ActiveRoute({ step }) {
  const from = laneX(step.from);
  const to = laneX(step.to);
  const arrowHead = from < to ? to - 7 : to + 7;
  return <div className="messaging-lifelines">
    <svg viewBox="0 0 425 80" role="img" aria-label={`Active step from ${step.from} to ${step.to}`}>
      {lanes.map(lane => <g key={lane}>
        <text x={laneX(lane)} y="22" textAnchor="middle" className="messaging-diagram-title">{lane}</text>
        <line x1={laneX(lane)} y1="29" x2={laneX(lane)} y2="73" className="messaging-lifeline" />
      </g>)}
      {from === to
        ? <circle cx={from} cy="50" r="6" fill="var(--chart-secondary)" />
        : <g className={`messaging-arrow ${step.tags.length ? 'messaging-arrow-link' : ''}`}>
          <line x1={from} y1="50" x2={to} y2="50" />
          <path d={`M${arrowHead} 44 L${to} 50 L${arrowHead} 56`} />
        </g>}
    </svg>
    <div aria-live="polite" aria-atomic="true">
      <strong>{step.from} → {step.to} · Event {step.id}</strong>
      <p>{step.event}{step.tags.length > 0 && ` · ${step.tags.join(', ')}`}</p>
    </div>
  </div>;
}

export function Delivery() {
  const [contract, setContract] = useState('qos1');
  const [failure, setFailure] = useState('none');
  const [position, setPosition] = useState(0);
  const { steps } = deliveryTrace(contract, failure);
  const step = steps[position];
  const { metrics } = step;
  return <>
    <div className="messaging-controls">
      <Select label="Delivery and effect contract" value={contract} options={deliveryContracts}
        onChange={value => { setContract(value); setPosition(0); }} />
      <Select label="Injected failure" value={failure} options={deliveryFailures}
        onChange={value => { setFailure(value); setPosition(0); }} />
      <Slider name="Trace step" value={position} min={0} max={steps.length - 1} onChange={setPosition}
        format={value => `${value + 1} of ${steps.length}`} />
    </div>
    <div className="messaging-steps">
      <button type="button" className="button" onClick={() => setPosition(Math.max(0, position - 1))}
        aria-disabled={position === 0}>Previous step</button>
      <button type="button" className="button" onClick={() => setPosition(Math.min(steps.length - 1, position + 1))}
        aria-disabled={position === steps.length - 1}>Next step</button>
    </div>
    <ActiveRoute step={step} />
    <Metrics items={[
      ['Published events', metrics.published], ['Application attempts', metrics.deliveryAttempts],
      ['Lost messages', metrics.lost], ['Effects committed', metrics.effects],
      ['Duplicate effects', metrics.duplicateEffects], ['Arrivals behind prior sequence', metrics.outOfOrder],
    ]} />
    <Ledger title="Inspect frame and effect ledger" headings={['Step', 'Event ID', 'From', 'To', 'Action', 'Status', 'Inbox keys', 'Effects']}
      activeRow={position} rows={steps.map((entry, index) => [
        index + 1, entry.id, entry.from, entry.to, entry.event, entry.tags.join(', ') || '—',
        entry.keys.join(', ') || '—', entry.metrics.effects,
      ])} />
    <Limits>Four event identities and one failure. The application acknowledgement represents generic broker redelivery. MQTT quality of service 2 models the subscriber hop. Frame loss resumes a persistent session; application crash can prompt a fresh publication of the same event. The inbox keeps every key for this trace.</Limits>
  </>;
}
