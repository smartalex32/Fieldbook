import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import {
  capacityHistory, clockHistory, compareVectors, electionHistory, exchangeHistory, replicaHistory,
} from './models.js';
import './systems-lab.css';

const scenarios = {
  exchange: {
    initial: 'healthy',
    label: 'Exchange scenario',
    choices: [['healthy', 'Delivered exchange'], ['request', 'Lost request'], ['reply', 'Lost reply'], ['slow', 'Late reply']],
    note: 'One request, fixed processing time and no retransmission. The diagram animates message direction; its duration is independent of the model’s millisecond clock.',
  },
  clocks: {
    note: 'Three fixed process identities and a scripted causal history. C’s displayed wall clock has an adjustable offset. The offset changes neither message order nor logical clock values.',
  },
  replicas: {
    initial: 'healthy',
    label: 'Replica links',
    choices: [['healthy', 'All reachable'], ['partition', 'C isolated']],
    note: 'One writer, three fixed copies and a two-copy write threshold. Reachable followers update in one step. The repair stage models a completed transfer without a concurrent write or leader change.',
  },
  election: {
    initial: 'healthy',
    label: 'Voter reachability',
    choices: [['healthy', 'All reachable'], ['partition', 'Old leader isolated'], ['unavailable', 'A isolated; C down']],
    note: 'A scripted Raft case with three fixed voters, empty starting logs, durable protocol state and no Byzantine faults. The model counts votes and copies and omits election races, reconciliation and reconfiguration.',
  },
  failure: {
    initial: 'healthy',
    label: 'Worker availability',
    choices: [['healthy', 'Two workers'], ['fault', 'One worker down for 3 s']],
    note: 'Six one-second windows with 50 requests/s per worker and room for 30 queued requests. Backpressure defers work outside the model. The queue does not estimate individual latencies.',
  },
};

function Topology({ labels, states, transfer, cutAfter, active, step }) {
  const positions = labels.length === 2 ? [72, 268] : [50, 170, 290];
  const [source, target, lost] = transfer ?? [];
  const arrival = lost ? (positions[source] + positions[target]) / 2 : positions[target];
  return (
    <svg className="ds-topology" viewBox="0 0 340 90" role="img" aria-label={
      labels.map((label, index) => label + ', ' + states[index]).join('; ') +
      (cutAfter === undefined ? '' : '; network partition between groups') + (lost ? '; message lost in transit' : '')
    }>
      {positions.slice(1).map((x, index) => (
        <g key={x}>
          <line x1={positions[index]} x2={x} y1="42" y2="42" stroke={color.muted}
            strokeWidth="1.5" strokeDasharray={index === cutAfter ? '4 5' : undefined} />
          {index === cutAfter && <text x={(positions[index] + x) / 2} y="26" textAnchor="middle" fill={color.amber} fontSize="11">Partition</text>}
        </g>
      ))}
      {labels.map((label, index) => (
        <g key={label}>
          <circle cx={positions[index]} cy="42" r="11" fill="var(--plot)"
            stroke={index === active ? color.lime : color.teal} strokeWidth={index === active ? 3 : 2} />
          <text x={positions[index]} y="18" textAnchor="middle" fill="var(--text)" fontSize="13">{label}</text>
          <text x={positions[index]} y="74" textAnchor="middle" fill="var(--text)" fontSize="11">{states[index]}</text>
        </g>
      ))}
      {transfer && (
        <g key={step} className="ds-message" style={{ '--ds-travel': (positions[source] - arrival) + 'px' }}>
          {lost ? (
            <text x={arrival} y="47" textAnchor="middle" fill={color.amber} fontSize="17">×</text>
          ) : (
            <circle cx={arrival} cy="42" r="5" fill={source < target ? color.lime : color.teal} />
          )}
        </g>
      )}
    </svg>
  );
}

function ExchangeView({ frame, step }) {
  return <>
    <Topology labels={['Kiosk', 'Hold service']} states={[frame.caller, frame.holds ? 'Hold committed' : 'No hold']}
      transfer={frame.transfer} active={0} step={step} />
    <Metrics items={[['Elapsed', frame.atMs + ' ms'], ['Caller result', frame.caller], ['Durable holds', frame.holds]]} />
  </>;
}

function ClockView({ frame, frames, step }) {
  const lastSeen = [0, 1, 2].map(process => frames.slice(0, step + 1).findLast(event => event.process === process));
  const send = frames[2];
  const independent = frames[3];
  return <>
    <Topology labels={['Process A', 'Process B', 'Process C']} states={frame.vectors.map(vector => '[' + vector.join(', ') + ']')}
      transfer={frame.transfer} active={frame.process} step={step} />
    <Metrics items={lastSeen.map((event, id) => [
      'ABC'[id] + ' · last event',
      event ? event.wallMs + ' ms · L=' + event.scalar : 'No event',
    ])} />
    {step >= 3 && <p>A’s send compared with C’s count: <strong>{compareVectors(send.vector, independent.vector).toLowerCase()}</strong>.
      {step === 4 && <> A’s send compared with B’s receive: <strong>{compareVectors(send.vector, frame.vector).toLowerCase()}</strong>.</>}</p>}
  </>;
}

function ReplicaView({ frame, step }) {
  const reading = frame.readVersion === null ? 'Unavailable' : frame.readVersion ?? 'Pending';
  return <>
    <Topology labels={['Writer A', 'Replica B', 'Replica C']} states={frame.copies.map(version => 'Version ' + version)}
      transfer={frame.transfer} cutAfter={frame.partitioned ? 1 : undefined} active={0} step={step} />
    <Metrics items={[['Write copies', frame.writeCopies], ['Write acknowledged', frame.writeCopies >= 2 ? 'Yes' : 'Pending'], ['Read version on C', reading]]} />
  </>;
}

function ElectionView({ frame, step }) {
  return <>
    <Topology labels={['Voter A', 'Voter B', 'Voter C']} states={frame.roles} transfer={frame.transfer}
      cutAfter={frame.isolated ? 0 : undefined} active={frame.isolated && frame.term > 1 ? 1 : 0} step={step} />
    <Metrics items={[
      ['Term in focus', frame.term],
      ['Votes', frame.votes],
      [frame.term ? 'Copies of term ' + frame.term + ', index 1' : 'Entry copies', frame.copies],
      ['Committed', frame.committed ? 'Yes' : 'No'],
    ]} />
    {frame.isolated && frame.term === 2 && <p>A still holds its uncommitted term 1 entry at index 1.</p>}
  </>;
}

function CapacityView({ frames, frame, step }) {
  const recorded = frames.slice(0, step + 1);
  const series = [['Queued', 'queued', color.lime], ['Rejected per window', 'rejected', color.amber], ['Deferred per window', 'deferred', color.teal]];
  return <>
    <Axes label="Queued, rejected and deferred request counts by window" xLabel="Elapsed time (s)" yLabel="Requests"
      xTicks={[0, 1, 2, 3, 4, 5, 6]} yTicks={[0, 50, 100, 150]} xDomain={[0, 6]} yDomain={[0, 150]} square>
      {(x, y) => series.map(([label, key, tone]) => (
        <g key={key}>
          <polyline fill="none" stroke={tone} strokeWidth="2"
            strokeDasharray={key === 'rejected' ? '5 3' : undefined}
            points={recorded.map(row => x(row.second) + ',' + y(row[key])).join(' ')} />
          <circle cx={x(frame.second)} cy={y(frame[key])} r="3" fill={tone}><title>{label + ': ' + frame[key]}</title></circle>
        </g>
      ))}
    </Axes>
    <Legend items={series.map(([label, , tone]) => [label, tone])} />
    <Metrics items={[
      ['Capacity', frame.capacity + ' requests/s'], ['Offered', frame.offered], ['Served', frame.served],
      ['Queued', frame.queued], ['Rejected', frame.rejected], ['Deferred', frame.deferred],
    ]} />
  </>;
}

const views = {
  exchange: ExchangeView,
  clocks: ClockView,
  replicas: ReplicaView,
  election: ElectionView,
  failure: CapacityView,
};

export default function SystemsLab({ mode }) {
  const config = scenarios[mode];
  const [scenario, setScenario] = useState(config.initial);
  const [step, setStep] = useState(0);
  const [setting, setSetting] = useState({ exchange: 100, clocks: 0, failure: 90 }[mode]);
  const [option, setOption] = useState(false);
  const models = {
    exchange: () => exchangeHistory(scenario, setting),
    clocks: () => clockHistory(setting),
    replicas: () => replicaHistory(scenario === 'partition', option),
    election: () => electionHistory(scenario),
    failure: () => capacityHistory({ offersPerSecond: setting, workerFault: scenario === 'fault', backpressure: option }),
  };
  const frames = models[mode]();
  const frame = frames[step];
  const View = views[mode];
  const status = frame.label ?? (step === 0 ? 'Queue starts empty.' : 'Window ending at ' + frame.second + ' s.');

  return (
    <div className="ds-lab">
      <div className="ds-controls">
        {config.choices && (
          <label className="lab-control ds-select">
            <span>{config.label}</span>
            <select value={scenario} onChange={event => { setScenario(event.target.value); setStep(0); }}>
              {config.choices.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
        )}
        {mode === 'exchange' && <Slider name="Caller deadline" value={setting} min={60} max={160} step={10}
          format={value => value + ' ms'} onChange={value => { setSetting(value); setStep(0); }} />}
        {mode === 'clocks' && <Slider name="C’s wall-clock offset" value={setting} min={-50} max={50} step={5}
          format={value => value + ' ms'} onChange={setSetting} />}
        {mode === 'failure' && <Slider name="Offered traffic" value={setting} min={0} max={150} step={10}
          format={value => value + ' requests/s'} onChange={setSetting} />}
        {(mode === 'failure' || mode === 'replicas') && (
          <label className="ds-option">
            <input type="checkbox" checked={option} onChange={event => setOption(event.target.checked)} />
            {mode === 'failure' ? 'Apply backpressure' : 'Require two replicas for reads'}
          </label>
        )}
      </div>
      <View frame={frame} frames={frames} step={step} />
      <p className="ds-status" role="status"><strong>Step {step + 1} of {frames.length}.</strong> {status}</p>
      <div className="ds-actions">
        <button type="button" className="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Previous step</button>
        <button type="button" className="button" disabled={step === frames.length - 1} onClick={() => setStep(step + 1)}>Next step</button>
      </div>
      <p className="lab-caption">{config.note}</p>
    </div>
  );
}
