import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { dhcpScenarios, tcpScenarios } from './models.js';
import './network-labs.css';

const protocols = {
  tcp: {
    scenarios: tcpScenarios,
    initialScenario: 'handshake',
    labels: ['Client state', 'Collector state'],
    note: 'Model of one Transmission Control Protocol connection with small synthetic sequence numbers. Observations are per endpoint. Options, timers and simultaneous close are omitted.',
  },
  dhcp: {
    scenarios: dhcpScenarios,
    initialScenario: 'acquire',
    labels: ['Client state', 'Usable lease'],
    note: 'Model of one Dynamic Host Configuration Protocol client and one IPv4 server. Acquisition assumes address checks succeed. Timers, relays, rebinding and competing offers are omitted.',
  },
};

export default function ProtocolLab({ protocol }) {
  const { scenarios, initialScenario, labels, note } = protocols[protocol];
  const [scenario, setScenario] = useState(initialScenario);
  const [index, setIndex] = useState(0);
  const { steps } = scenarios[scenario];
  const [event, first, second] = steps[index];

  function changeScenario(next) {
    setScenario(next);
    setIndex(0);
  }

  return (
    <div className="extra-lab">
      <label className="lab-control network-select">
        <span>Exchange</span>
        <select value={scenario} onChange={event => changeScenario(event.target.value)}>
          {Object.entries(scenarios).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <div className="network-buttons">
        <button type="button" className="button" onClick={() => setIndex(index - 1)} disabled={index === 0}>Previous step</button>
        <button type="button" className="button" onClick={() => setIndex(index + 1)} disabled={index === steps.length - 1}>Next step</button>
      </div>
      <div aria-live="polite">
        <p><strong>{index + 1} of {steps.length}.</strong> {event}</p>
        <Metrics items={[[labels[0], first], [labels[1], second]]} />
      </div>
      <p className="lab-caption">{note}</p>
    </div>
  );
}
