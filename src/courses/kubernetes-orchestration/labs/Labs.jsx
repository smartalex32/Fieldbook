import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { placePod, traceRequest } from './topology.js';
import { advanceRecovery, advanceRollout, reconcile, rolloutDesired, rolloutSurge,
  startReconciliation, startRecovery, startRollout } from './steps.js';
import './labs.css';

function Ledger({ label, headers, rows }) {
  return <details className="cedar-ledger">
    <summary>{label}</summary>
    <div role="region" aria-label={label} tabIndex={0}>
      <table>
        <thead><tr>{headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
        <tbody>{rows.map(([key, ...cells]) => <tr key={key}>
          <th scope="row">{key}</th>
          {cells.map((cell, index) => <td key={headers[index + 1]}>{cell}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </details>;
}

function useSteps(initial) {
  const [trace, setTrace] = useState([{ ...initial, index: 0 }]);
  const state = trace.at(-1);
  return {
    trace,
    state,
    restart: next => setTrace([{ ...next, index: 0 }]),
    advance: transition => setTrace(previous => {
      const latest = previous.at(-1);
      return [...previous.slice(-15), { ...transition(latest), index: latest.index + 1 }];
    }),
  };
}

const unavailableCount = state => Math.max(0, state.desired - state.available);

function StepReadout({ trace, state, extra, eventLabel = 'Last event' }) {
  return <>
    <Metrics items={[
      ['Simulated step', state.index],
      ['Desired replicas', state.desired],
      ['Available replicas', state.available],
      ['Unavailable replicas', unavailableCount(state)],
      ...extra,
    ]} />
    <p role="status" className="cedar-status"><strong>{eventLabel}.</strong> {state.event}</p>
    <Ledger label="Observed event trace" headers={['Step', 'Desired', 'Available', 'Unavailable', 'Event']}
      rows={trace.map(step => [step.index, step.desired, step.available, unavailableCount(step), step.event])} />
  </>;
}

export function ReconciliationLab() {
  const [desired, setDesired] = useState(3);
  const [apiReachable, setApiReachable] = useState(true);
  const step = useSteps(startReconciliation());
  return <div className="cedar-lab">
    <p><strong>Cedar replica request.</strong> Two Cedar Pods are available at step 0. The default desired count is three.</p>
    <div className="cedar-controls">
      <label>Desired replicas{' '}
        <select value={desired} onChange={event => {
          const count = Number(event.target.value);
          setDesired(count);
          step.restart(startReconciliation(count));
        }}>
          <option value="2">2 replicas</option>
          <option value="3">3 replicas</option>
        </select>
      </label>
      <label><input type="checkbox" checked={apiReachable}
        onChange={event => setApiReachable(event.target.checked)} /> API reachable</label>
      <button type="button" className="button" onClick={() => step.advance(state => reconcile(state, apiReachable))}>Advance one step</button>
    </div>
    <StepReadout {...step} extra={[
      ['API access', apiReachable ? 'Reachable' : 'Unavailable'],
      ['New Pod stage', step.state.stage === 'missing' ? 'No new Pod' : step.state.stage],
    ]} />
    <p className="lab-model-note">One action and immediate observation per step. The trace retains the last 16 entries. Timeouts, stale observations and loss of running copies during the API outage are outside this model. Changing desired replicas starts a fresh trace.</p>
  </div>;
}

export function SchedulingLab() {
  const [cpu, setCpu] = useState(500);
  const [memory, setMemory] = useState(512);
  const [location, setLocation] = useState('any');
  const placement = placePod({ cpu, memory, location });
  return <div className="cedar-lab">
    <p><strong>Cedar workers.</strong> Place one additional Pod requesting 500 mCPU and 512 MiB by default. East and West each have resident Pods.</p>
    <div className="cedar-controls">
      <Slider name="CPU request" value={cpu} onChange={setCpu} min={250} max={1500} step={250}
        format={value => value + ' mCPU'} />
      <Slider name="Memory request" value={memory} onChange={setMemory} min={256} max={1536} step={256}
        format={value => value + ' MiB'} />
      <label>Required location{' '}
        <select value={location} onChange={event => setLocation(event.target.value)}>
          <option value="any">Any location</option>
          <option value="East">East only</option>
          <option value="West">West only</option>
        </select>
      </label>
    </div>
    <Metrics items={[
      ['Candidate request', `${cpu} mCPU / ${memory} MiB`],
      ['Aggregate spare CPU', `${placement.totalSpareCpu} mCPU`],
    ]} />
    <p className="cedar-status" role="status">{placement.selected
      ? `Selected node in this model: ${placement.selected}.`
      : 'Pending. No single node satisfies the filters.'}</p>
    <ul aria-label="Worker topology" className="cedar-topology">
      {placement.nodes.map(node => <li key={node.name}>
        <h3>{node.name} worker</h3>
        <p>Allocatable {node.cpu} mCPU / {node.memory} MiB</p>
        <p>Headroom {node.spareCpu} mCPU / {node.spareMemory} MiB</p>
        <ul aria-label={node.name + ' resident Pod requests'}>
          {node.residents.map(pod => <li key={pod.name}>{pod.name} requests {pod.cpu} mCPU / {pod.memory} MiB.</li>)}
        </ul>
        <p><strong>{node.exclusions.length ? 'Excluded.' : 'Eligible.'}</strong> {node.exclusions.join(' ')}</p>
      </li>)}
    </ul>
    <Ledger label="Node capacity ledger" headers={['Node and item', 'CPU (mCPU)', 'Memory (MiB)']}
      rows={placement.nodes.flatMap(node => [
        [node.name + ' allocatable', node.cpu, node.memory],
        ...node.residents.map(pod => [node.name + ' request · ' + pod.name, pod.cpu, pod.memory]),
        [node.name + ' headroom', node.spareCpu, node.spareMemory],
      ])} />
    <p className="lab-model-note">This static snapshot compares requests. It uses the first eligible node as a tie-break. It omits measured usage, other scheduler filters, preemption and changing node state.</p>
  </div>;
}

export function NetworkLab() {
  const [caseId, setCaseId] = useState('healthy');
  const route = traceRequest({ selectorMatches: caseId !== 'selector', podsReady: caseId !== 'unready' });
  return <div className="cedar-lab">
    <p><strong>Cedar request routing.</strong> Start with two ready Pods behind one ordinary internal Service. Change the selected case and find the first failed hop.</p>
    <div className="cedar-controls">
      <label>Request case{' '}
        <select value={caseId} onChange={event => setCaseId(event.target.value)}>
          <option value="healthy">Healthy request</option>
          <option value="selector">Wrong Service selector</option>
          <option value="unready">All matched Pods unready</option>
        </select>
      </label>
    </div>
    <Metrics items={[
      ['Matched Pods', route.matched],
      ['Ready backends', route.ready],
    ]} />
    <p className="cedar-status" role="status">{route.firstStoppedHop
      ? `First stopped hop: ${route.firstStoppedHop}.` : 'Request succeeds through a ready Pod.'}</p>
    <ol className="cedar-route" aria-label="Observed request path">
      {route.hops.map(([hop, observation]) => <li key={hop}>
        <strong>{hop}.</strong> {observation}
      </li>)}
    </ol>
    <Ledger label="Request observation ledger" headers={['Hop', 'Observation']} rows={route.hops} />
    <p className="lab-model-note">The cluster DNS view and ClusterIP are stable in all cases. The model uses ready-only forwarding and omits external traffic policies and special endpoint settings.</p>
  </div>;
}

export function RolloutLab() {
  const [options, setOptions] = useState({ spare: 1, unavailable: 0, passesReadiness: true });
  const step = useSteps(startRollout());
  const { candidate, old, updated } = step.state;
  const changeCase = change => {
    setOptions(current => ({ ...current, ...change }));
    step.restart(startRollout());
  };
  return <div className="cedar-lab">
    <p><strong>Cedar v1 to v2.</strong> Three available v1 replicas, one allowed surge replica and one physical spare slot at step 0. Changing a setting starts a new trace.</p>
    <div className="cedar-controls">
      <Slider name="Physical spare slots" value={options.spare} min={0} max={2}
        format={value => value + (value === 1 ? ' Pod slot' : ' Pod slots')} onChange={spare => changeCase({ spare })} />
      <Slider name="Allowed unavailable" value={options.unavailable} min={0} max={1}
        format={value => value + (value === 1 ? ' replica' : ' replicas')} onChange={unavailable => changeCase({ unavailable })} />
      <label><input type="checkbox" checked={options.passesReadiness}
        onChange={event => changeCase({ passesReadiness: event.target.checked })} /> Replacement passes readiness</label>
      <button type="button" className="button" onClick={() => step.advance(state => advanceRollout(state, options))}>Advance one step</button>
    </div>
    <StepReadout {...step} extra={[
      ['Availability floor', rolloutDesired - options.unavailable],
      ['Surge budget', rolloutSurge],
      ['Occupied slots', `${old + updated + Number(candidate === 'Assigned' || candidate === 'Unready')} / ${rolloutDesired + options.spare}`],
      ['Old / new available', `${old} / ${updated}`],
      ['Candidate', candidate ?? 'None awaiting readiness'],
    ]} />
    <p className="lab-model-note">One candidate progresses at a time. A ready copy is immediately available. Pod termination is instantaneous here. Unavailable counts the shortfall from the target. An unready surge Pod can exist while that shortfall is zero. The trace retains the last 16 entries.</p>
  </div>;
}

export function RecoveryLab() {
  const [fault, setFault] = useState('release');
  const [repair, setRepair] = useState('revert');
  const step = useSteps(startRecovery(fault));
  const { diagnosed, repaired, request } = step.state;
  const action = !diagnosed ? 'Inspect evidence' : repaired ? 'Verify request' : 'Apply selected repair';
  return <div className="cedar-lab">
    <p><strong>Cedar recovery rehearsal.</strong> Three replicas desired, two available. Gather evidence before applying the selected repair. Changing the fault starts a new trace.</p>
    <div className="cedar-controls">
      <label>Simulated fault{' '}
        <select value={fault} onChange={event => {
          const next = event.target.value;
          setFault(next);
          setRepair('revert');
          step.restart(startRecovery(next));
        }}>
          <option value="release">Rejected readiness after release</option>
          <option value="worker">Lost worker</option>
        </select>
      </label>
      <label>Selected repair{' '}
        <select value={repair} disabled={!diagnosed || repaired} onChange={event => setRepair(event.target.value)}>
          <option value="revert">Review and revert template</option>
          <option value="capacity">Restore eligible capacity</option>
        </select>
      </label>
      <button type="button" className="button" aria-disabled={request === 'Passed'} onClick={() => {
        if (request !== 'Passed') step.advance(state => advanceRecovery(state, repair));
      }}>{action}</button>
    </div>
    <StepReadout {...step} extra={[
      ['Decision', !diagnosed ? 'Observe' : !repaired ? 'Repair' : request === 'Passed' ? 'Verified' : 'Verify'],
      ['Representative request', request],
    ]} />
    <p className="lab-model-note">One cause is active. The class of fault is known for the exercise. Real incidents may have several causes and stale evidence. A corrected replica count keeps the request untested until you verify it. The trace retains the last 16 entries.</p>
  </div>;
}
