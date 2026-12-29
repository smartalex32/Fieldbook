import React, { useRef, useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { ChipToggle, ControlGroup, LabInstrument, PlaybackBar, usePlayback } from '../../../components/lab/LabBench.jsx';
import { NetworkStage, ReconciliationStage, RecoveryStage, RolloutStage, SchedulingStage } from './Stages.jsx';
import { cedarReleases, cedarRequest } from '../cedar.js';
import { advanceRecovery, startRecovery } from './recovery.js';
import { placePod, traceRequest } from './topology.js';
import { advanceRollout, appendStep, reconcile, rolloutDesired, rolloutSurge, startReconciliation, startRollout } from './steps.js';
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

// One event per beat for reading the trace. The model itself has no wall clock.
function TracePlayback({ step, initial, transition }) {
  const [playing, setPlaying] = useState(false);
  const elapsed = useRef(0);
  const next = transition(step.state);
  const move = () => {
    step.advance(transition);
    // Stop after the last distinct event, including a stall or a completed rollout.
    if (transition(next).event === next.event) setPlaying(false);
  };
  usePlayback({ playing, onTick: dt => {
    elapsed.current += dt;
    if (elapsed.current >= 1.5) {
      elapsed.current = 0;
      move();
    }
  } });
  return <PlaybackBar playing={playing} disabled={next.event === step.state.event} stepLabel="Advance one step" readout={'Step ' + step.state.index}
    onStep={() => { setPlaying(false); move(); }}
    onReset={() => { setPlaying(false); step.restart(initial); }}
    onTogglePlay={() => { elapsed.current = 0; setPlaying(!playing); }} />;
}

function useSteps(initial) {
  const [trace, setTrace] = useState([{ ...initial, index: 0 }]);
  const state = trace.at(-1);
  return {
    trace,
    state,
    restart: next => setTrace([{ ...next, index: 0 }]),
    advance: transition => setTrace(previous => appendStep(previous, transition)),
  };
}

const unavailableCount = state => Math.max(0, state.desired - state.available);

function StepReadout({ trace, state, extra, evidence }) {
  return <>
    <Metrics items={[
      ['Simulated step', state.index],
      ['Desired replicas', state.desired],
      ['Available replicas', state.available],
      ['Unavailable replicas', unavailableCount(state)],
      ...extra,
    ]} />
    <p role="status" className="cedar-status"><strong>Last event.</strong> {state.event}</p>
    <Ledger label="Observed event trace" headers={['Step', 'Desired', 'Available', 'Unavailable', ...(evidence?.headers ?? []), 'Event']}
      rows={trace.map(step => [step.index, step.desired, step.available, unavailableCount(step), ...(evidence?.cells(step) ?? []), step.event])} />
  </>;
}

export function ReconciliationLab() {
  const [desired, setDesired] = useState(3);
  const [apiReachable, setApiReachable] = useState(true);
  const step = useSteps(startReconciliation());
  return <LabInstrument className="cedar-lab">
    <p><strong>Cedar replica request.</strong> Two Cedar Pods are available at step 0. The default desired count is three.</p>
    <ReconciliationStage state={step.state} apiReachable={apiReachable} />
    <TracePlayback key={desired + '-' + apiReachable} step={step} initial={startReconciliation(desired)}
      transition={state => reconcile(state, apiReachable)} />
    <ControlGroup title="Replica target">
      <label className="lab-control">Desired replicas{' '}
        <select value={desired} onChange={event => {
          const count = Number(event.target.value);
          setDesired(count);
          step.restart(startReconciliation(count));
        }}>
          <option value="2">2 replicas</option>
          <option value="3">3 replicas</option>
        </select>
      </label>
      <ChipToggle label="API reachable" checked={apiReachable} onChange={setApiReachable} />
    </ControlGroup>
    <StepReadout {...step} extra={[
      ['API access', apiReachable ? 'Reachable' : 'Unavailable'],
      ['New Pod stage', step.state.stage === 'missing' ? 'No new Pod' : step.state.stage],
    ]} />
    <p className="lab-model-note">One action and immediate observation per step. The trace retains the last 16 entries. Timeouts, stale observations and loss of running copies during the API outage are outside this model. Changing desired replicas starts a fresh trace.</p>
  </LabInstrument>;
}

export function SchedulingLab() {
  const [cpu, setCpu] = useState(500);
  const [memory, setMemory] = useState(512);
  const [location, setLocation] = useState('any');
  const placement = placePod({ cpu, memory, location });
  return <LabInstrument className="cedar-lab">
    <p><strong>Cedar workers.</strong> Place one additional Pod requesting 500 mCPU and 512 MiB by default. East and West each have resident Pods.</p>
    <SchedulingStage placement={placement} cpu={cpu} memory={memory} location={location} />
    <ControlGroup title="New Pod requirements">
      <Slider name="CPU request" value={cpu} onChange={setCpu} min={250} max={1500} step={250}
        format={value => value + ' mCPU'} />
      <Slider name="Memory request" value={memory} onChange={setMemory} min={256} max={1536} step={256}
        format={value => value + ' MiB'} />
      <label className="lab-control">Required location{' '}
        <select value={location} onChange={event => setLocation(event.target.value)}>
          <option value="any">Any location</option>
          <option value="East">East only</option>
          <option value="West">West only</option>
        </select>
      </label>
    </ControlGroup>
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
  </LabInstrument>;
}

export function NetworkLab() {
  const [caseId, setCaseId] = useState('healthy');
  const route = traceRequest({ selectorMatches: caseId !== 'selector', podsReady: caseId !== 'unready' });
  return <LabInstrument className="cedar-lab">
    <p><strong>Cedar request routing.</strong> Start with two ready Pods behind one ordinary internal Service. Change the selected case and find the first failed check.</p>
    <NetworkStage key={caseId} route={route} />
    <ControlGroup title="Forwarding checks">
      <label className="lab-control">Request case{' '}
        <select value={caseId} onChange={event => setCaseId(event.target.value)}>
          <option value="healthy">Healthy request</option>
          <option value="selector">Wrong Service selector</option>
          <option value="unready">All matched Pods unready</option>
        </select>
      </label>
    </ControlGroup>
    <Metrics items={[
      ['Matched Pods', route.matched],
      ['Ready backends', route.ready],
    ]} />
    <p className="cedar-status" role="status">{route.firstFailedCheck
      ? `First failed check: ${route.firstFailedCheck}.` : 'Request succeeds through a ready Pod.'}</p>
    <ol className="cedar-route" aria-label="Observed request path">
      {route.path.map(([hop, observation]) => <li key={hop}>
        <strong>{hop}.</strong> {observation}
      </li>)}
    </ol>
    <Ledger label="Backend configuration evidence" headers={['Check', 'Observation']} rows={route.configuration} />
    <p className="lab-model-note">The Service selector matches Pods for EndpointSlice publication. The forwarding implementation watches Service and EndpointSlice state. Both faults leave DNS and ClusterIP stable and cause the same forwarding failure. This two-Pod example assumes ready-only forwarding.</p>
  </LabInstrument>;
}

export function RolloutLab() {
  const [options, setOptions] = useState({ spare: 1, unavailable: 0, passesReadiness: true });
  const step = useSteps(startRollout());
  const { candidate, old, updated } = step.state;
  const changeCase = change => {
    setOptions(current => ({ ...current, ...change }));
    step.restart(startRollout());
  };
  return <LabInstrument className="cedar-lab">
    <p><strong>Cedar v1 to v2.</strong> Three available v1 replicas, one allowed surge replica and {options.spare} physical spare {options.spare === 1 ? 'slot' : 'slots'} at step 0. Changing a setting starts a new trace.</p>
    <RolloutStage state={step.state} options={options} />
    <TracePlayback key={JSON.stringify(options)} step={step} initial={startRollout()}
      transition={state => advanceRollout(state, options)} />
    <ControlGroup title="Update policy">
      <Slider name="Physical spare slots" value={options.spare} min={0} max={2}
        format={value => value + (value === 1 ? ' Pod slot' : ' Pod slots')} onChange={spare => changeCase({ spare })} />
      <Slider name="Allowed unavailable" value={options.unavailable} min={0} max={1}
        format={value => value + (value === 1 ? ' replica' : ' replicas')} onChange={unavailable => changeCase({ unavailable })} />
      <ChipToggle label="Replacement passes readiness" checked={options.passesReadiness} onChange={passesReadiness => changeCase({ passesReadiness })} />
    </ControlGroup>
    <p className="lab-model-note">This serial model gives the candidate a free slot first and retains old copies while that assigned candidate awaits readiness. Without a free slot it can retire an old copy within the selected availability budget.</p>
    {options.spare > 0 && options.unavailable === 1 && !options.passesReadiness &&
      <p><strong>Kubernetes v1.37 contrast.</strong> With a floor of two and one unready new replica, the controller may retire one healthy old replica. Four targeted − two required available − one unavailable new = one permitted retirement. This trace retains all three old copies.</p>}
    <StepReadout {...step} extra={[
      ['Availability floor', rolloutDesired - options.unavailable],
      ['Surge budget', rolloutSurge],
      ['Occupied slots', `${old + updated + Number(candidate === 'Assigned' || candidate === 'Unready')} / ${rolloutDesired + options.spare}`],
      ['Old / new available', `${old} / ${updated}`],
      ['Candidate', candidate ?? 'None awaiting readiness'],
    ]} />
    <p><strong>Baseline {cedarReleases.baseline.revision}.</strong> <code>{cedarReleases.baseline.image}</code></p>
    <p><strong>Target {cedarReleases.release.revision}.</strong> <code>{cedarReleases.release.image}</code></p>
    <p className="lab-model-note">One candidate progresses at a time. A ready copy is immediately available. Pod termination is instantaneous here. Unavailable counts the shortfall from the target. An unready surge Pod can exist while that shortfall is zero. The trace retains the last 16 entries.</p>
  </LabInstrument>;
}

const responseLabel = response => response ? `HTTP ${response.status} · ${response.record} · ${response.index} via ${response.backend}` : 'Untested';
const endpointLabel = endpoint => `${endpoint.pod} ${endpoint.address} (${endpoint.ready ? 'ready' : 'unready'})`;
const recoveryTraceEvidence = {
  headers: ['Revision', 'EndpointSlice snapshot', 'Edge response'],
  cells: step => [step.release.revision, step.endpoints.map(endpointLabel).join(', '), responseLabel(step.response)],
};

export function RecoveryLab() {
  const [fault, setFault] = useState('release');
  const [repair, setRepair] = useState('revert');
  const [responseCase, setResponseCase] = useState('approved');
  const step = useSteps(startRecovery(fault));
  const restart = next => {
    setFault(next);
    setRepair('revert');
    setResponseCase('approved');
    step.restart(startRecovery(next));
  };
  const { diagnosed, repaired, response, release, endpoints } = step.state;
  const request = response ? (response.passed ? 'Passed' : 'Failed') : 'Untested';
  const action = !diagnosed ? 'Inspect evidence' : repaired ? 'Verify request' : 'Apply selected repair';
  return <LabInstrument className="cedar-lab">
    <p><strong>Cedar recovery rehearsal.</strong> Three replicas desired, two available. Gather evidence before applying the selected repair. Changing the fault starts a new trace.</p>
    <RecoveryStage state={step.state} />
    <ControlGroup title="Response plan">
      <label className="lab-control">Simulated fault{' '}
        <select value={fault} onChange={event => restart(event.target.value)}>
          <option value="release">Rejected readiness after release</option>
          <option value="worker">Lost worker</option>
        </select>
      </label>
      <label className="lab-control">Selected repair{' '}
        <select value={repair} disabled={!diagnosed || repaired} onChange={event => setRepair(event.target.value)}>
          <option value="revert">Review and revert template</option>
          <option value="capacity">Restore eligible capacity</option>
        </select>
      </label>
      {repaired && <label className="lab-control">Simulated index response{' '}
        <select value={responseCase} disabled={Boolean(response)} onChange={event => setResponseCase(event.target.value)}>
          <option value="approved">Approved index</option>
          <option value="stale">Stale index</option>
        </select>
      </label>}
      <button type="button" className="button" aria-disabled={Boolean(response)} onClick={() => {
        if (!response) step.advance(state => advanceRecovery(state, repair, responseCase));
      }}>{action}</button>
      <button type="button" className="button" onClick={() => restart(fault)}>Replay this fault</button>
    </ControlGroup>
    <StepReadout {...step} evidence={recoveryTraceEvidence} extra={[
      ['Decision', !diagnosed ? 'Observe' : !repaired ? 'Repair' : response ? (response.passed ? 'Verified' : 'Withhold') : 'Verify'],
      ['Representative request', request],
    ]} />
    <p><strong>Observed revision {release.revision} ({release.version}).</strong> <code>{release.image}</code></p>
    <ul aria-label="Current EndpointSlice snapshot">{endpoints.map(endpoint => <li key={endpoint.pod}>{endpointLabel(endpoint)}</li>)}</ul>
    <p><strong>Representative request.</strong> <code>{cedarRequest.target}</code> {cedarRequest.route}</p>
    <p><strong>Expected.</strong> HTTP {cedarRequest.status}, record {cedarRequest.record}, index {cedarRequest.index}.</p>
    <p><strong>Observed response.</strong> {responseLabel(response)}</p>
    <p className="lab-model-note">The selected repair jumps to the next settled snapshot. The synthetic storage, worker and request observations belong to this rehearsal. The trace retains the last 16 entries.</p>
  </LabInstrument>;
}
