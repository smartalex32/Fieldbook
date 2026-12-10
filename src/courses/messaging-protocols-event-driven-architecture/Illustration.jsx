import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import './messaging.css';

function Label({ x, y, children, strong = false, align = 'middle' }) {
  return <text x={x} y={y} textAnchor={align} className={strong ? 'messaging-diagram-title' : 'messaging-diagram-label'}>{children}</text>;
}

function Node({ x, y, width = 108, lines }) {
  const height = 52;
  return <g>
    <rect x={x} y={y} width={width} height={height} rx="7" className="messaging-diagram-node" />
    {lines.map((line, index) =>
      <Label key={line} x={x + width / 2} y={y + (lines.length === 1 ? 32 : 21 + index * 20)}>{line}</Label>)}
  </g>;
}

function Arrow({ x1, y1, x2, y2, kind = 'route' }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const tip = [x2, y2];
  const wings = [-0.56, 0.56].map(offset => [
    x2 - 8 * Math.cos(angle + offset), y2 - 8 * Math.sin(angle + offset),
  ].join(','));
  return <g className={`messaging-arrow messaging-arrow-${kind}`}>
    <line x1={x1} y1={y1} x2={x2} y2={y2} />
    <polyline points={[wings[0], tip.join(','), wings[1]].join(' ')} />
  </g>;
}

function Panels({ items }) {
  return items.map(([title, ...lines], index) => {
    const x = 14 + (index % 2) * 274;
    const y = 14 + Math.floor(index / 2) * 118;
    return <g key={title}>
      <rect x={x} y={y} width="258" height="104" rx="8" className="messaging-diagram-node" />
      <Label x={x + 12} y={y + 25} align="start" strong>{title}</Label>
      {lines.map((line, row) => <Label key={line} x={x + 12} y={y + 49 + row * 20} align="start">{line}</Label>)}
    </g>;
  });
}

function Topology() {
  return <>
    <Node x={12} y={44} lines={['120 coastal', 'stations']} />
    <Node x={154} y={44} lines={['Field gateway', 'with spool']} />
    <Node x={302} y={44} width={116} lines={['On-premises', 'centre']} />
    <Node x={442} y={44} lines={['Operator', 'dashboard']} />
    <Node x={442} y={116} lines={['Public and', 'partner views']} />
    <Arrow x1={120} y1={70} x2={154} y2={70} />
    <Arrow x1={262} y1={59} x2={302} y2={59} />
    <Arrow x1={262} y1={82} x2={302} y2={82} kind="link" />
    <Arrow x1={418} y1={70} x2={442} y2={70} />
    <Arrow x1={418} y1={84} x2={442} y2={132} />
    <Label x={280} y={30} strong>Saltmarsh Bay Coastal Observatory</Label>
    <Label x={26} y={132} align="start">Solid · application route</Label>
    <Label x={26} y={155} align="start">Dashed · cellular connection</Label>
    <Label x={26} y={183} align="start">Centre · ingest → quality check → forecast → alerts</Label>
  </>;
}

function Fanout() {
  return <>
    <Node x={14} y={85} lines={['Producer']} /><Node x={157} y={85} width={112} lines={['Reading', 'topic']} />
    <Node x={312} y={12} width={102} lines={['Forecast']} />
    <Node x={312} y={85} width={102} lines={['Archive']} />
    <Node x={312} y={158} width={102} lines={['Alert queue']} />
    <Node x={446} y={158} width={102} lines={['Worker A', 'or worker B']} />
    <Arrow x1={122} y1={111} x2={157} y2={111} />
    {[38, 111, 184].map(y => <Arrow key={y} x1={269} y1={111} x2={312} y2={y} />)}
    <Arrow x1={414} y1={184} x2={446} y2={184} kind="link" />
    <Label x={226} y={164}>Three copies</Label>
  </>;
}

function Handshakes() {
  return <>
    <Label x={18} y={28} align="start" strong>Application effect is a separate milestone</Label>
    <Label x={125} y={56}>Sender (S)</Label><Label x={423} y={56}>Receiver (R)</Label>
    <line x1={125} y1={61} x2={125} y2={258} className="messaging-lifeline" />
    <line x1={423} y1={61} x2={423} y2={258} className="messaging-lifeline" />
    {[
      ['QoS 0 · PUBLISH', false, 85],
      ['QoS 1 · PUBLISH', false, 118],
      ['PUBACK lost · repeat on session resume', true, 142, 'link'],
      ['QoS 2 · PUBLISH', false, 178],
      ['PUBREC', true, 202],
      ['PUBREL', false, 226],
      ['PUBCOMP', true, 250],
    ].map(([label, reverse, y, kind]) => <g key={label}>
      <Arrow x1={reverse ? 423 : 125} y1={y} x2={reverse ? 125 : 423} y2={y} kind={kind} />
      <Label x={274} y={y - 5}>{label}</Label>
    </g>)}
    <Label x={18} y={286} align="start">Effect store · commit business result and event ID together.</Label>
  </>;
}

function PartitionFigure() {
  return <>
    <Label x={16} y={26} align="start" strong>Station key → partition</Label>
    {[0, 1, 2].map(partition => {
      const y = 43 + 39 * partition;
      return <g key={partition}>
        <Label x={27} y={y + 22}>P{partition}</Label>
        {[0, 1, 2, 3, 4].map(offset => <g key={offset}>
          <rect x={49 + offset * 33} y={y} width="30" height="30" rx="4" className="messaging-diagram-node" />
          <Label x={64 + offset * 33} y={y + 22}>{offset}</Label>
        </g>)}
      </g>;
    })}
    <Arrow x1={215} y1={70} x2={255} y2={70} />
    <Arrow x1={215} y1={132} x2={255} y2={132} kind="link" />
    <Label x={270} y={54} align="start" strong>Group A · P0 next offset 4</Label>
    <Label x={270} y={76} align="start">C1 reads P0, P1. C2 reads P2.</Label>
    <Label x={270} y={120} align="start" strong>Group B · P0 next offset 2</Label>
    <Label x={270} y={142} align="start">C3 reads P0, P1 and P2.</Label>
    <Label x={20} y={185} align="start">Offsets compare records within the same partition.</Label>
  </>;
}

function Outbox() {
  return <>
    <rect x={12} y={34} width="164" height="92" rx="8" className="messaging-diagram-node" />
    <Label x={94} y={57} strong>Local transaction</Label>
    <Label x={94} y={84}>Update reading</Label><Label x={94} y={106}>Insert outbox row</Label>
    <Node x={204} y={55} width={80} lines={['Relay']} />
    <Node x={312} y={55} width={83} lines={['Broker']} />
    <Node x={423} y={55} width={122} lines={['Consumer', 'inbox + effect']} />
    <Arrow x1={176} y1={81} x2={204} y2={81} /><Arrow x1={284} y1={81} x2={312} y2={81} />
    <Arrow x1={395} y1={81} x2={423} y2={81} />
    <Arrow x1={353} y1={131} x2={244} y2={131} kind="link" />
    <Label x={299} y={153}>Broker confirmation</Label>
    <Label x={273} y={182}>A relay retry keeps the same event identity.</Label>
  </>;
}

function Projections() {
  return <>
    <Node x={12} y={54} width={118} lines={['Command', 'write model']} />
    <Node x={170} y={54} width={118} lines={['Versioned', 'event store']} />
    <Node x={327} y={16} width={100} lines={['Current', 'calibration']} />
    <Node x={327} y={93} width={100} lines={['Audit', 'history']} />
    <Node x={455} y={54} width={93} lines={['Query', 'clients']} />
    <Arrow x1={130} y1={80} x2={170} y2={80} />
    <Arrow x1={288} y1={80} x2={327} y2={42} /><Arrow x1={288} y1={80} x2={327} y2={119} />
    <Arrow x1={427} y1={42} x2={455} y2={72} kind="link" /><Arrow x1={427} y1={119} x2={455} y2={91} kind="link" />
    <Label x={280} y={170}>Read views may trail the write model.</Label>
  </>;
}

const figures = {
  'messaging-orientation': {
    title: 'Two layers at the cellular crossing', height: 202, Diagram: Topology,
    caption: 'Application routes take observations from stations through the gateway to centre processing and displays. The dashed cellular connection carries bytes between the gateway and centre. Loss of that link does not make the on-premises forecast or display unavailable.',
  },
  'messages-and-envelopes': {
    title: 'Where the event fields travel', height: 244,
    caption: 'The illustrative transport frame carries protocol bytes. The messaging protocol routes its payload. The application envelope gives the observation a producer context, identity and meaning.',
    panels: [
      ['Transport frame', 'Endpoints and bytes', 'Connectivity between endpoints'],
      ['Messaging protocol', 'Route and transfer state', 'Used by messaging endpoints'],
      ['Application metadata', 'Source, event ID and type', 'Content type and causation'],
      ['Observation body', 'Station 07 · water level 1.6 m', 'Measurement clock and units'],
    ],
  },
  'queues-and-topics': {
    title: 'One publication, three independent purposes', height: 222, Diagram: Fanout,
    caption: 'Forecast, archive and alerting each receive a logical copy on a normal attempt. The alert queue gives its copy to one competing worker. The lines describe application delivery.',
  },
  'brokers-and-brokerless': {
    title: 'Four application message topologies', height: 244,
    caption: 'A work queue shares one job, a topic fans out, a partitioned log gives each group a cursor, and brokerless peers exchange messages directly. These are application paths. TCP, UDP or other transport connectivity sits underneath them.',
    panels: [
      ['Work queue', 'Producer → queue → one worker', 'Acknowledgement releases work'],
      ['Topic publish–subscribe', 'Producer → topic → A and B', 'Independent subscriptions'],
      ['Partitioned log', 'P0: 0 · 1 · 2 · 3 · 4', 'Group A @2 · group B @4'],
      ['Brokerless peers', 'Instrument A ↔ instrument B', 'Peers discover and exchange'],
    ],
  },
  'acknowledgement-scope': {
    title: 'Protocol acknowledgement and application commit', height: 305, Diagram: Handshakes,
    caption: 'Message Queuing Telemetry Transport (MQTT) quality of service (QoS) 0 sends once, QoS 1 acknowledges with PUBACK, and QoS 2 exchanges PUBLISH, PUBREC, PUBREL and PUBCOMP on one hop. A resumed persistent session can resend an outstanding packet. A separate application store can protect a business effect by committing it with a stable identity.',
  },
  'partitions-and-groups': {
    title: 'Keyed partitions and independent readers', height: 202, Diagram: PartitionFigure,
    caption: 'A station key selects P0, P1 or P2. Group A shares partitions between C1 and C2 and has committed P0 next offset 4. Group B has one worker, C3, and has committed P0 next offset 2. Each partition has its own ordered positions.',
  },
  backpressure: {
    title: 'Four places to measure a limit', height: 244,
    caption: 'The limits apply to different objects. MQTT counts outstanding publications, AMQP 1.0 grants transfers on a link, Kafka fetches batches, and ZeroMQ limits local socket queues.',
    panels: [
      ['MQTT Receive Maximum', 'QoS 1 and QoS 2 in flight', 'Receiver sets a direction limit'],
      ['AMQP 1.0 link credit', 'Receiver → grants transfers', 'Sender spends one per delivery'],
      ['Kafka pull fetch', 'Consumer → asks for a batch', 'Log holds data in retention'],
      ['ZeroMQ high-water mark', 'Local queue reaches its cap', 'PUSH can wait · PUB can drop'],
    ],
  },
  'outbox-and-inbox': {
    title: 'Publish from a committed outbox', height: 202, Diagram: Outbox,
    caption: 'The local producer transaction writes the correction and outbox row. The relay publishes and waits for a broker confirmation. The consumer inbox and effect commit together separately.',
  },
  'event-sourcing-and-cqrs': {
    title: 'Write history and read derived views', height: 190, Diagram: Projections,
    caption: 'Commands go to the write model and accepted changes append to the event store. Projections maintain a current calibration view and an audit view for queries. Their progress can differ from the write model.',
  },
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  const { title, height, caption, Diagram, panels } = figure;
  return <StaticFigure title={title} caption={caption} viewBox={`0 0 560 ${height}`}>
    {Diagram ? <Diagram /> : <Panels items={panels} />}
  </StaticFigure>;
}
