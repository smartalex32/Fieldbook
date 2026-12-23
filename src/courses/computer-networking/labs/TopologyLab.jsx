import React, { useState } from 'react';
import { ChipToggle, ControlGroup, LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { c, Cross, Device, Drawing, Label, Region, Tick } from '../../../components/lab/SystemFigure.jsx';
import { topologyFaults, topologyTrace } from './models.js';
import './network-labs.css';

// Where along the path each stage is decided: resolver, gateway, firewall, listener, then the service itself.
function Topology({ client, destination, stages }) {
  const stopped = stages.findIndex(({ status }) => status === 'Stopped');
  const reached = stopped === -1 ? stages.length : stopped;
  const sensor = client === 'sensor';
  const collector = destination === 'collector';
  const tone = stopped === -1 ? c.secondary : c.accent;
  return <Drawing height={250} label={'Selected path from ' + (sensor ? 'field sensor' : 'operations client')
    + ' to ' + destination + ' through the routed firewall'}>
    {width => {
      const left = 50;
      const right = width - 52;
      const mid = width / 2;
      const zone = Math.max(88, width * 0.29);
      const [top, bottom] = [74, 178];
      const from = sensor ? top : bottom;
      const to = collector ? top : bottom;
      const segment = (points, on) => <polyline points={points.map(point => point.join(',')).join(' ')} fill="none" stroke={on ? tone : c.axis}
        strokeWidth={on ? 3.4 : 1.8} strokeDasharray={on ? undefined : '4 5'} strokeLinejoin="round" />;
      const inPath = y => [[left + 24, y], [mid - 54, y], [mid - 22, 126]];
      const outPath = y => [[mid + 22, 126], [mid + 54, y], [right - 22, y]];
      const block = {
        0: [left + 28, 14], 1: [mid - 48, from + (from < 126 ? 18 : -18)], 2: [mid + 38, (126 + to) / 2], 3: [right - 30, to], 5: [right + 28, to],
      }[stopped];
      return <>
        <Region x={4} y={40} w={zone} h={82} label="Field" tone={c.primary} />
        <Region x={4} y={152} w={zone} h={74} label="Operations" tone={c.violet} />
        <Region x={width - 4 - zone} y={40} w={zone} h={186} label="Services" tone={c.secondary} />
        {segment(inPath(sensor ? bottom : top), false)}
        {segment(outPath(collector ? bottom : top), false)}
        {segment(inPath(from), reached >= 2)}
        {segment(outPath(to), reached >= 3)}
        <Label x={left + 44} y={18} anchor="start" size={13} tone={stopped === 0 ? c.danger : c.ink}>{stopped === 0 ? 'name lookup: no record' : 'name lookup: answered'}</Label>
        {stopped !== 0 && <Tick x={left + 28} y={13} />}
        <Device kind="sensor" x={left} y={top} label="Sensor" size={13} tone={sensor ? c.accent : c.axis} />
        <Device kind="laptop" x={left} y={bottom} label="Client" size={13} tone={sensor ? c.axis : c.accent} />
        <Device kind="firewall" x={mid} y={126} label="Firewall" size={13} tone={stopped === 2 ? c.danger : c.warning} />
        <Device kind="server" x={right} y={top} label="Collector" size={13} tone={collector ? c.secondary : c.axis} />
        <Device kind="server" x={right} y={bottom} label="Dashboard" size={13} tone={collector ? c.axis : c.secondary} />
        {block && <Cross x={block[0]} y={block[1]} size={9} />}
        <Label x={width / 2} y={244} size={13} tone={stopped === -1 ? c.secondary : c.danger}>
          {stopped === -1 ? 'The whole transaction completed' : 'Stops at: ' + ['name lookup', 'route to the service', 'firewall policy', 'service listener', 'response', 'service work'][stopped]}
        </Label>
      </>;
    }}
  </Drawing>;
}

export default function TopologyLab({ initialFault = 'healthy', initialOperatorEvidence = true }) {
  const [client, setClient] = useState('sensor');
  const [destination, setDestination] = useState('collector');
  const [fault, setFault] = useState(initialFault);
  const [operatorEvidence, setOperatorEvidence] = useState(initialOperatorEvidence);
  const stages = topologyTrace(client, destination, fault, operatorEvidence);
  const stopped = stages.find(({ status }) => status === 'Stopped');

  return (
    <LabInstrument className="network-lab">
      <PlotStage formula="one request, checked in order" status={stopped ? 'Stopped' : 'Completed'} tone={stopped ? 'danger' : 'success'}>
        <Topology client={client} destination={destination} stages={stages} />
      </PlotStage>
      <ControlGroup title="Choose the request">
        <Segmented label="Client segment" value={client} onChange={setClient} options={[['sensor', 'Field sensor'], ['operations', 'Operations client']]} />
        <Segmented label="Destination service" value={destination} onChange={setDestination} options={[['collector', 'Collector'], ['dashboard', 'Dashboard']]} />
      </ControlGroup>
      <ControlGroup title="Break something, then look for evidence">
        <label className="lab-control network-select">
          <span>Scenario</span>
          <select value={fault} onChange={event => setFault(event.target.value)}>
            {Object.entries(topologyFaults).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <ChipToggle label="Show operator evidence" checked={operatorEvidence} onChange={setOperatorEvidence} />
      </ControlGroup>
      <ol className="network-stages" aria-label="Observed transaction stages" aria-live="polite">
        {stages.map(({ label, status, evidence }) => (
          <li key={label} data-status={status}>
            <strong>{label} · {status}</strong>
            <span>{evidence}</span>
          </li>
        ))}
      </ol>
      <p className="lab-caption">One synthetic request to one selected service. Client addressing and the route to the resolver are assumed. Status labels describe where the model reaches. The client view shows which observations are visible without access to network or service logs. The loopback fault affects only the collector.</p>
    </LabInstrument>
  );
}
