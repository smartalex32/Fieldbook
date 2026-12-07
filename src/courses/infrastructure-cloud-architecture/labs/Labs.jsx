import React, { useState } from 'react';
import { Metrics, Slider, fixed } from '../../../components/lab/PlotKit.jsx';
import {
  estimateCapacity, estimateMonthlyCost, estimateRecovery, estimateStorage,
  recoveryObjectives, storageFixtures, traceRequest,
} from './models.js';
import './labs.css';

const quantity = (value, unit) => fixed(value, Number.isInteger(value) ? 0 : 2) + ' ' + unit;
const credit = value => fixed(value, 2) + ' cr';

const topologyControls = [
  ['dns', 'Portal DNS resolves'],
  ['route', 'Route to the private app network'],
  ['ingress', 'Service ingress is allowed'],
  ['archiveRead', 'Workload can read the archive'],
];

export function TopologyLab() {
  const [permissions, setPermissions] = useState({ dns: true, route: true, ingress: true, archiveRead: true });
  const hops = traceRequest(permissions);
  const block = hops.find(hop => hop.status === 'Blocked');

  return <div className="infra-lab">
    <fieldset className="infra-lab-controls">
      <legend>Request conditions</legend>
      {topologyControls.map(([id, label]) => <label className="infra-lab-option" key={id}>
        <input type="checkbox" checked={permissions[id]} onChange={event => {
          const checked = event.target.checked;
          setPermissions(previous => ({ ...previous, [id]: checked }));
        }} />
        {label}
      </label>)}
    </fieldset>
    <ol className="infra-request-path" aria-label="Archive request hops">
      {hops.map(hop => <li key={hop.label} data-status={hop.status}>
        <span>{hop.label}</span><strong>{hop.status}</strong>
      </li>)}
    </ol>
    <p role="status">{block ? 'First block · ' + block.label : 'The application reads the tile from the archive.'}</p>
    <p>The trace assumes a cache miss, a healthy load balancer and permitted front-end and return paths.</p>
  </div>;
}

export function StorageLab() {
  const [fixture, setFixture] = useState('block');
  const [requestKB, setRequestKB] = useState(4);
  const [inFlight, setInFlight] = useState(1);
  const { serviceMs, maxOpsPerSecond, maxMBPerSecond } = storageFixtures[fixture];
  const result = estimateStorage(fixture, requestKB, inFlight);
  return <div className="infra-lab">
    <fieldset className="infra-lab-controls">
      <legend>Storage workload</legend>
      <label className="infra-lab-option">
        Storage fixture
        <select value={fixture} onChange={event => setFixture(event.target.value)}>
          {Object.entries(storageFixtures).map(([id, item]) => <option key={id} value={id}>{item.label}</option>)}
        </select>
      </label>
      <Slider name="Request size (kB)" value={requestKB} min={1} max={256} onChange={setRequestKB} format={v => quantity(v, 'kB')} />
      <Slider name="Operations in flight" value={inFlight} min={1} max={32} onChange={setInFlight} />
    </fieldset>
    <p>Fixture limits · {serviceMs} ms service time, {maxOpsPerSecond} ops/s, {maxMBPerSecond} MB/s.</p>
    <div aria-live="polite"><Metrics items={[
      ['Estimated operation rate', quantity(result.opsPerSecond, 'ops/s')],
      ['Estimated byte rate', quantity(result.mbPerSecond, 'MB/s')],
      ['Limiting resources', result.limits.join(' and ')],
    ]} /></div>
    <p>These synthetic ceilings use equal-size requests and fixed mean service time. Queueing and overhead can reduce observed rates.</p>
  </div>;
}

export function CapacityLab() {
  const [demand, setDemand] = useState(140);
  const [startup, setStartup] = useState(30);
  const [ceiling, setCeiling] = useState(4);
  const result = estimateCapacity(demand, startup, ceiling);
  return <div className="infra-lab">
    <fieldset className="infra-lab-controls">
      <legend>Worker demand and supply</legend>
      <Slider name="Offered jobs (jobs/s)" value={demand} min={0} max={400} step={5} onChange={setDemand} format={v => quantity(v, 'jobs/s')} />
      <Slider name="Startup interval (s)" value={startup} min={0} max={120} step={5} onChange={setStartup} format={v => quantity(v, 's')} />
      <Slider name="Worker ceiling" value={ceiling} min={2} max={12} onChange={setCeiling} />
    </fieldset>
    <div aria-live="polite"><Metrics items={[
      ['Requested workers', result.requestedReplicas],
      ['Ready workers after interval', result.readyReplicas],
      ['Ready capacity', quantity(result.capacity, 'jobs/s')],
      ['Backlog after interval', quantity(result.backlog, 'jobs')],
      ['Time to clear after interval', result.drainSeconds === null ? 'Does not clear' : quantity(result.drainSeconds, 's')],
    ]} /></div>
    <p>The model starts with two workers and targets 35 jobs/s per worker for sizing. Ready workers serve up to 50 jobs/s each when draining the queue. Demand is constant and new workers become ready together.</p>
  </div>;
}

export function RecoveryLab() {
  const [scenario, setScenario] = useState('site-loss');
  const [pools, setPools] = useState(2);
  const [interval, setInterval] = useState(20);
  const [linkRate, setLinkRate] = useState(1.2);
  const result = estimateRecovery(scenario, pools, interval, linkRate);
  const siteLoss = scenario === 'site-loss';
  return <div className="infra-lab">
    <fieldset className="infra-lab-controls">
      <legend>Failure and recovery inputs</legend>
      <label className="infra-lab-option">
        Failure scenario
        <select value={scenario} onChange={event => setScenario(event.target.value)}>
          <option value="normal">Normal operation</option>
          <option value="pool-loss">One pool lost</option>
          <option value="site-loss">Primary site lost</option>
        </select>
      </label>
      {siteLoss ? <>
        <Slider name="Backup interval (min)" value={interval} min={5} max={60} step={5} onChange={setInterval} format={v => quantity(v, 'min')} />
        <Slider name="Sustained restore link (Gbit/s)" value={linkRate} min={0} max={2} step={0.1} onChange={setLinkRate} format={v => quantity(v, 'Gbit/s')} />
      </> : <Slider name="Deployed pools" value={pools} min={1} max={4} onChange={setPools} />}
    </fieldset>
    <div aria-live="polite"><Metrics items={siteLoss ? [
      ['Estimated restore time', result.restoreMinutes === null ? 'Unavailable · no restore link' : quantity(result.restoreMinutes, 'min')],
      [`Time objective · ${recoveryObjectives.timeMinutes} min`, result.meetsTime ? 'Meets' : result.restoreMinutes === null ? 'Unavailable' : 'Misses'],
      ['Worst-case data age', quantity(result.dataAgeMinutes, 'min')],
      [`Data objective · ${recoveryObjectives.pointMinutes} min`, result.meetsPoint ? 'Meets' : 'Misses'],
    ] : [
      ['Offered load', '90 requests/s'],
      ['Surviving capacity', quantity(result.survivingCapacity, 'requests/s')],
      ['Capacity shortfall', quantity(result.shortfall, 'requests/s')],
    ]} /></div>
    <p>Each pool can supply 60 requests/s. Site recovery assumes 120 GB to restore, 45 min for detection, setup and validation, and 5 min until a copy can be recovered.</p>
  </div>;
}

export function CostLab() {
  const [burstHours, setBurstHours] = useState(60);
  const [transferGB, setTransferGB] = useState(2000);
  const result = estimateMonthlyCost(burstHours, transferGB);
  return <div className="infra-lab">
    <fieldset className="infra-lab-controls">
      <legend>Monthly cost assumptions</legend>
      <Slider name="Extra eight-slot burst (h)" value={burstHours} min={0} max={720} step={10} onChange={setBurstHours} format={v => quantity(v, 'h')} />
      <Slider name="Billable cloud or hybrid transfer (GB)" value={transferGB} min={0} max={20000} step={100} onChange={setTransferGB} format={v => quantity(v, 'GB')} />
    </fieldset>
    <div aria-live="polite"><Metrics items={[
      ['Expanded owned', credit(result.owned)],
      ['Public cloud', credit(result.cloud)],
      ['Hybrid', credit(result.hybrid)],
      ['Billable transfer charge', credit(result.transfer)],
    ]} /></div>
    <p>The baseline uses {result.baselineSlotHours} slot-h in a 720 h window. Cloud-only rents {result.cloudBurstSlotHours} slot-h for the burst. Hybrid rents {result.hybridBurstSlotHours} slot-h and serves the other half with spare local slots. Both rented options use the same billed transfer assumption. Credits are fictional.</p>
  </div>;
}
