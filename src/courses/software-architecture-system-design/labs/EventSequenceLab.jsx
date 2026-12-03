import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import ArchitectureDiagram from '../ArchitectureDiagram.jsx';
import { eventProjection, eventSequences } from './models.js';

export default function EventSequenceLab() {
  const [sequence, setSequence] = useState('ordered');
  const [delivered, setDelivered] = useState(0);
  const { version, status, steps } = eventProjection(sequence, delivered);
  const last = steps.at(-1);
  const message = last ? last.event.id + ' · v' + last.event.version + ' ' + last.event.status : 'Awaiting delivery';

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <label className="lab-control extra-control">
          <span>Delivery sequence</span>
          <select value={sequence} onChange={event => {
            setSequence(event.target.value);
            setDelivered(0);
          }}>
            <option value="ordered">Ordered delivery</option>
            <option value="replay">Repeat first</option>
            <option value="reversed">Latest first</option>
          </select>
        </label>
        <Slider name="Messages delivered" value={delivered} min={0} max={eventSequences[sequence].length}
          format={value => value + ' messages'} onChange={setDelivered} />
      </div>
      <ArchitectureDiagram title="A committed snapshot reaches reporting"
        caption="The producer has committed both versions. The diagram follows the latest delivery from the broker and shows the state that reporting actually keeps."
        nodes={[
          { x: 170, y: 30, title: 'Booking outbox', detail: 'E1 and E2 committed' },
          { x: 170, y: 106, width: 176, title: 'Message broker', detail: message },
          { x: 170, y: 190, width: 176, title: 'Reporting view', detail: version ? 'v' + version + ' · ' + status : 'No applied snapshot', secondary: true },
        ]}
        edges={[
          { path: 'M170 51V85', arrow: 'M165 78L170 85L175 78', deferred: true },
          { path: 'M170 127V169', arrow: 'M165 162L170 169L175 162', label: last?.result ?? 'No delivery', x: 238, y: 152 },
        ]} />
      <div aria-live="polite">
        <Metrics items={[
          ['Last delivery', message],
          ['Last action', last?.result ?? 'Waiting'],
          ['Projection', version ? 'v' + version + ' · ' + status : 'Unknown'],
        ]} />
      </div>
      <p className="lab-caption">The model processes one booking and complete snapshots in sequence. Consumer writes and seen IDs are durable. It does not model broker latency, gaps in delta updates or delivery throughput.</p>
    </div>
  );
}
