import React, { useState } from 'react';
import { LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, exchangeTone, Label, Ladder } from '../../../components/lab/SystemFigure.jsx';
import { dhcpMessages, dhcpScenarios, tcpMessages, tcpScenarios } from './models.js';
import './network-labs.css';

const protocols = {
  tcp: {
    scenarios: tcpScenarios, messages: tcpMessages, actors: ['Client', 'Collector'],
    initialScenario: 'handshake',
    labels: ['Client state', 'Collector state'],
    note: 'Model of one Transmission Control Protocol connection with small synthetic sequence numbers. Observations are per endpoint. Options, timers and simultaneous close are omitted.',
  },
  dhcp: {
    scenarios: dhcpScenarios, messages: dhcpMessages, actors: ['Client', 'DHCP server'],
    initialScenario: 'acquire',
    labels: ['Client state', 'Usable lease'],
    note: 'Model of one Dynamic Host Configuration Protocol client and one IPv4 server. Dashed messages are broadcast. Acquisition assumes address checks succeed. Timers, relays, rebinding and competing offers are omitted.',
  },
};

const stateTone = state => ({ ESTABLISHED: c.secondary, BOUND: c.secondary, CLOSED: c.axis, INIT: c.axis, None: c.axis, 'None yet': c.axis })[state]
  ?? (/^\d/.test(state) ? c.secondary : c.warning);

function StateBadge({ x, y, name, w }) {
  const tone = stateTone(name);
  return <g>
    <rect x={x - w / 2} y={y} width={w} height="28" rx="14" fill={tone} fillOpacity=".16" stroke={tone} strokeWidth="1.8" />
    <Label x={x} y={y + 19} size={13} mono halo="none">{name}</Label>
  </g>;
}

function Exchange({ actors, steps, messages, index, title }) {
  const all = messages.flat().filter(Boolean);
  const shown = messages.slice(0, index + 1).flat().filter(Boolean);
  const [, first, second] = steps[index];
  const active = messages[index] ? shown.length - 1 : undefined;
  return <Drawing maxWidth={560} height={112 + all.length * 44} label={`${title}, step ${index + 1} of ${steps.length}. ${steps[index][0]}.`}>
    {(width, height) => {
      const badge = Math.min(138, width / 2 - 8);
      const left = badge / 2 + 4;
      const lines = [{ x: left, label: actors[0] }, { x: width - left, label: actors[1] }];
      return <>
        <Ladder actors={lines} step={44} active={active} reached={shown.length} ghost bottomPad={0}
          messages={all.map(message => ({ ...message, dash: message.broadcast ? '6 4' : undefined, tone: message.from === 0 ? exchangeTone.request : exchangeTone.reply }))} />
        <StateBadge x={left} y={height - 38} w={badge} name={first} />
        <StateBadge x={width - left} y={height - 38} w={badge} name={second} />
      </>;
    }}
  </Drawing>;
}

export default function ProtocolLab({ protocol }) {
  const { scenarios, messages, actors, initialScenario, labels, note } = protocols[protocol];
  const [scenario, setScenario] = useState(initialScenario);
  const [index, setIndex] = useState(0);
  const { steps, label } = scenarios[scenario];
  const [event, first, second] = steps[index];

  function changeScenario(next) {
    setScenario(next);
    setIndex(0);
  }

  return (
    <LabInstrument className="network-lab">
      <Segmented label="Exchange" value={scenario} onChange={changeScenario}
        options={Object.entries(scenarios).map(([id, entry]) => [id, entry.label])} />
      <PlotStage formula="time runs downwards" status={`Step ${index + 1} of ${steps.length}`}
        captionLeft={protocol === 'tcp' ? 'Dotted lines are still to come. Badges show each side’s state' : 'Dotted lines are still to come. Badges: client state, usable address'}>
        <Exchange actors={actors} steps={steps} messages={messages[scenario]} index={index} title={label} />
        <div className="network-buttons">
          <button type="button" className="button" onClick={() => setIndex(index - 1)} disabled={index === 0}>Previous step</button>
          <button type="button" className="button" onClick={() => setIndex(index + 1)} disabled={index === steps.length - 1}>Next step</button>
        </div>
      </PlotStage>
      <div aria-live="polite">
        <p className="network-event">{event}.</p>
        <Metrics items={[[labels[0], first], [labels[1], second]]} />
      </div>
      <p className="lab-caption">{note}</p>
    </LabInstrument>
  );
}
