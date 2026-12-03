import React, { useState } from 'react';
import { color } from '../../../components/lab/PlotKit.jsx';
import { topologyFaults, topologyTrace } from './models.js';
import './network-labs.css';

function Topology({ client, destination, stages }) {
  const from = client === 'sensor' ? 34 : 94;
  const to = destination === 'collector' ? 34 : 94;
  const stopped = stages.findIndex(({ status }) => status === 'Stopped');
  const atFirewall = stopped === -1 || stopped >= 2;
  const pastFirewall = stopped === -1 || stopped >= 3;
  const entry = `M95 ${from}H117L148 64`;
  const exit = `M192 64L223 ${to}H245`;

  return (
    <svg className="network-path" viewBox="0 0 340 128" role="img"
      aria-label={'Selected path from ' + (client === 'sensor' ? 'field sensor' : 'operations client')
        + ' to ' + destination + ' through the routed firewall'}>
      <g fill="none" stroke={color.muted} strokeDasharray="3 4">
        <path d="M95 34H117L148 64M95 94H117L148 64" />
        <path d="M192 64L223 34H245M192 64L223 94H245" />
      </g>
      <path d={entry} fill="none" stroke={atFirewall ? color.lime : color.muted} strokeWidth="2.5" />
      <path d={exit} fill="none" stroke={pastFirewall ? color.teal : color.muted} strokeWidth="2.5" />
      <rect x="148" y="48" width="44" height="32" rx="4" fill="var(--plot)" stroke={color.muted} />
      <g fill="var(--text)" textAnchor="middle" fontSize="12">
        <text x="55" y="38">Field sensor</text>
        <text x="55" y="98">Operations</text>
        <text x="170" y="68" fontSize="10">Firewall</text>
        <text x="284" y="38">Collector</text>
        <text x="284" y="98">Dashboard</text>
      </g>
    </svg>
  );
}

export default function TopologyLab({ initialFault = 'healthy', initialOperatorEvidence = true }) {
  const [client, setClient] = useState('sensor');
  const [destination, setDestination] = useState('collector');
  const [fault, setFault] = useState(initialFault);
  const [operatorEvidence, setOperatorEvidence] = useState(initialOperatorEvidence);
  const stages = topologyTrace(client, destination, fault, operatorEvidence);

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <label className="lab-control network-select">
          <span>Client segment</span>
          <select value={client} onChange={event => setClient(event.target.value)}>
            <option value="sensor">Field sensor</option>
            <option value="operations">Operations client</option>
          </select>
        </label>
        <label>
          <input type="checkbox" checked={operatorEvidence} onChange={event => setOperatorEvidence(event.target.checked)} />
          Show operator evidence
        </label>
        <label className="lab-control network-select">
          <span>Destination service</span>
          <select value={destination} onChange={event => setDestination(event.target.value)}>
            <option value="collector">Collector</option>
            <option value="dashboard">Dashboard</option>
          </select>
        </label>
        <label className="lab-control network-select">
          <span>Scenario</span>
          <select value={fault} onChange={event => setFault(event.target.value)}>
            {Object.entries(topologyFaults).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
      </div>
      <Topology client={client} destination={destination} stages={stages} />
      <ol className="network-stages" aria-label="Observed transaction stages" aria-live="polite">
        {stages.map(({ label, status, evidence }) => (
          <li key={label} data-status={status}>
            <strong>{label} · {status}</strong>
            <span>{evidence}</span>
          </li>
        ))}
      </ol>
      <p className="lab-caption">One synthetic request to one selected service. Client addressing and the route to the resolver are assumed. Status labels describe where the model reaches. The client view shows which observations are visible without access to network or service logs. The loopback fault affects only the collector.</p>
    </div>
  );
}
